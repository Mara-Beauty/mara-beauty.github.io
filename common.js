// Utilidades compartidas: conexión a Supabase, fechas, calendario y WhatsApp.
(function () {
  const C = window.AGENDA_CONFIG;
  const TZ = "America/Santiago";

  const MENSAJES = {
    ocupado: "Esa hora ya fue tomada. Por favor elige otra.",
    bloqueado: "Esa hora no está disponible. Por favor elige otra.",
    dia_boda: "Ese día está reservado para un matrimonio. Por favor elige otro día.",
    fuera_horario: "Esa hora está fuera del horario de atención.",
    pasado: "Esa hora ya pasó. Por favor elige otra.",
    muy_lejos: "Esa fecha está demasiado lejos para reservar.",
    prueba_antes: "La prueba debe ser antes del día del matrimonio.",
    datos: "Revisa tu nombre y teléfono.",
    no_autorizado: "Clave o link no válido.",
    solo_dia_boda: "Solo puedes agregar horas el día de tu matrimonio.",
    boda_cancelada: "Tu reserva de matrimonio no está activa. Escríbenos por WhatsApp."
  };

  async function rpc(fn, args) {
    const res = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: C.supabaseKey, "Content-Type": "application/json" },
      body: JSON.stringify(args || {})
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const code = (data && data.message) || "error";
      const err = new Error(MENSAJES[code] || "Ocurrió un error. Intenta de nuevo.");
      err.code = code;
      throw err;
    }
    return data;
  }

  // ---- Fechas: trabajamos con fechas "YYYY-MM-DD" y minutos desde medianoche, hora de Chile.
  const pad = (n) => String(n).padStart(2, "0");
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const fmtMin = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

  function nowCL() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
  }

  // Minutos absolutos (sin zona) para comparar rangos que cruzan días.
  function absMin(dateStr, min) {
    const [y, mo, d] = dateStr.split("-").map(Number);
    return Date.UTC(y, mo - 1, d) / 60000 + min;
  }
  function tsToAbs(ts) { // "2026-12-20T10:00:00" o "2026-12-20 10:00:00"
    const [d, t] = ts.replace(" ", "T").split("T");
    return absMin(d, toMin(t.slice(0, 5)));
  }
  function addDays(dateStr, n) {
    const [y, mo, d] = dateStr.split("-").map(Number);
    const x = new Date(Date.UTC(y, mo - 1, d + n));
    return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
  }
  const ts = (dateStr, min) => `${dateStr}T${fmtMin(min)}:00`;
  const dateOf = (t) => t.replace(" ", "T").split("T")[0];
  const minOf = (t) => toMin(t.replace(" ", "T").split("T")[1].slice(0, 5));

  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
    "septiembre", "octubre", "noviembre", "diciembre"];
  function fechaLarga(dateStr) {
    const [y, mo, d] = dateStr.split("-").map(Number);
    const dow = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
    return `${DIAS[dow]} ${d} de ${MESES[mo - 1]}`;
  }
  const fechaHora = (t) => `${fechaLarga(dateOf(t))}, ${fmtMin(minOf(t))} hrs`;

  // ---- Disponibilidad
  // busy: [{kind, starts_at, ends_at}] desde get_busy. allowWeddingDay: día de boda propio (novia).
  // Todas las horas del día (sin las ya pasadas), marcando si están libres o tomadas.
  function horasDelDia(dateStr, busy, opts) {
    opts = opts || {};
    const now = nowCL();
    const dur = opts.duracion || 90;
    const ini = toMin(C.horaInicio), fin = toMin(C.horaFin) - dur;
    const dayStart = absMin(dateStr, 0), dayEnd = dayStart + 1440;
    const ranges = busy
      .filter((b) => opts.ignorarBoda !== dateStr || b.kind !== "boda")
      .map((b) => [tsToAbs(b.starts_at), tsToAbs(b.ends_at)])
      .filter(([s, e]) => e > dayStart && s < dayEnd);
    const out = [];
    for (let m = ini; m <= fin; m += C.pasoMin) {
      if (dateStr < now.date || (dateStr === now.date && m <= now.min)) continue;
      const s = dayStart + m, e = s + dur;
      out.push({ m, libre: !ranges.some(([bs, be]) => bs < e && be > s) });
    }
    return out;
  }
  const slotsDelDia = (dateStr, busy, opts) => horasDelDia(dateStr, busy, opts).filter((h) => h.libre).map((h) => h.m);
  const esDiaBoda = (dateStr, busy) =>
    busy.some((b) => b.kind === "boda" && dateOf(b.starts_at) === dateStr);

  async function cargarOcupado(desde, hasta) {
    return rpc("get_busy", { p_from: desde, p_to: hasta });
  }

  // ---- Calendario mensual simple
  // opts: {cont, mes: "YYYY-MM", estadoDia(dateStr) -> "libre"|"lleno"|"no"|..., onDia(dateStr), onMes(mes), seleccionado, min, max}
  function renderCalendario(opts) {
    const cont = opts.cont;
    const [y, m] = opts.mes.split("-").map(Number);
    const first = `${opts.mes}-01`;
    const dias = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // lunes primero
    const prevMes = addDays(first, -1).slice(0, 7), nextMes = addDays(first, 32).slice(0, 7);
    let html = `<div class="cal-head">
      <button type="button" class="cal-nav" data-mes="${prevMes}" ${opts.min && prevMes < opts.min.slice(0, 7) ? "disabled" : ""}>‹</button>
      <div class="cal-title">${MESES[m - 1]} ${y}</div>
      <button type="button" class="cal-nav" data-mes="${nextMes}" ${opts.max && nextMes > opts.max.slice(0, 7) ? "disabled" : ""}>›</button>
    </div><div class="cal-grid">`;
    ["L", "M", "M", "J", "V", "S", "D"].forEach((d) => (html += `<div class="cal-dow">${d}</div>`));
    for (let i = 0; i < offset; i++) html += `<div></div>`;
    for (let d = 1; d <= dias; d++) {
      const ds = `${opts.mes}-${pad(d)}`;
      const estado = opts.estadoDia(ds);
      const sel = opts.seleccionado === ds ? " sel" : "";
      const dis = estado === "no" ? "disabled" : "";
      html += `<button type="button" class="cal-day ${estado}${sel}" data-dia="${ds}" ${dis}>${d}</button>`;
    }
    html += `</div>`;
    cont.innerHTML = html;
    cont.querySelectorAll(".cal-nav").forEach((b) => b.addEventListener("click", () => opts.onMes(b.dataset.mes)));
    cont.querySelectorAll(".cal-day:not([disabled])").forEach((b) => b.addEventListener("click", () => opts.onDia(b.dataset.dia)));
  }

  // ---- WhatsApp
  function telefonoWa(tel) {
    let d = String(tel || "").replace(/\D/g, "");
    if (d.length === 9 && d.startsWith("9")) d = "56" + d;   // celular chileno sin código
    if (d.length === 8) d = "569" + d;
    return d;
  }
  const linkWa = (numero, texto) => `https://wa.me/${telefonoWa(numero)}?text=${encodeURIComponent(texto)}`;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const pesos = (n) => "$" + Number(n).toLocaleString("es-CL");
  function nombreServicio(b) {
    if (b.service === "social" && (b.persons || 1) > 1) return `Maquillaje social grupal (${b.persons} personas)`;
    return SERVICIOS[b.service];
  }
  const SERVICIOS = { clase: "Clase de automaquillaje", social: "Maquillaje social", prueba: "Prueba de novia", novia: "Maquillaje de novia (matrimonio)", novia_extra: "Maquillaje adicional día del matrimonio" };

  window.Agenda = { C, rpc, nowCL, addDays, ts, dateOf, minOf, fmtMin, toMin, fechaLarga, fechaHora,
    slotsDelDia, horasDelDia, esDiaBoda, cargarOcupado, renderCalendario, linkWa, telefonoWa, esc, SERVICIOS, MESES, pesos, nombreServicio };
})();
