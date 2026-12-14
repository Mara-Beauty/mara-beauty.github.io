/**
 * Sincronización entre la agenda online y Google Calendar.
 * - Reservas APROBADAS -> se crean como eventos en Google Calendar.
 * - Reservas rechazadas/canceladas -> se borra su evento.
 * - Eventos propios de Google Calendar -> bloquean esas horas en la agenda online,
 *   salvo los marcados como "Disponible" (ej: supermercado, cosas que se pueden mover).
 *
 * Instalación: ver INSTRUCCIONES.md en esta misma carpeta.
 */
const SUPABASE_URL = 'https://zbssvoovjcxipxsizjwl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_TYRz1DhmJuHXjFQJlv_Yog_JarxcqAI';
const CLAVE_SYNC   = 'PEGAR_AQUI_LA_CLAVE_DE_SINCRONIZACION';
const ZONA = 'America/Santiago';
const DIAS_A_BLOQUEAR = 120;   // cuántos días hacia adelante se revisa Google Calendar
const DURACION_MIN = 90;

const NOMBRES = {
  clase: 'Clase de automaquillaje',
  social: 'Maquillaje social',
  prueba: 'Prueba de novia',
  novia: 'Maquillaje de novia (matrimonio)',
  novia_extra: 'Maquillaje día de matrimonio'
};

function rpc_(fn, args) {
  const res = UrlFetchApp.fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: SUPABASE_KEY },
    payload: JSON.stringify(args),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) throw new Error(fn + ': ' + res.getContentText());
  const txt = res.getContentText();
  return txt ? JSON.parse(txt) : null;
}

function aFecha_(ts) {  // "2026-12-20T10:00:00" (hora Chile) -> Date
  return Utilities.parseDate(ts.replace(' ', 'T').slice(0, 19), ZONA, "yyyy-MM-dd'T'HH:mm:ss");
}
function aTexto_(d) {
  return Utilities.formatDate(d, ZONA, "yyyy-MM-dd'T'HH:mm:ss");
}

/** Se ejecuta cada 5 minutos. */
function sincronizar() {
  const cal = CalendarApp.getDefaultCalendar();

  // 1) Reservas -> Google Calendar
  const cambios = rpc_('sync_get', { p_key: CLAVE_SYNC }) || [];
  cambios.forEach(function (b) {
    if (b.status === 'aprobada' && !b.gcal_event_id) {
      const ini = aFecha_(b.starts_at);
      const fin = new Date(ini.getTime() + (b.duration_min || DURACION_MIN) * 60000);
      const desc = 'Clienta: ' + b.client_name + '\nWhatsApp: ' + b.phone +
                   (b.notes ? '\nComentarios: ' + b.notes : '') + '\n\n(Creado por la agenda online)';
      const nombre = (b.persons > 1 ? 'Maquillaje social grupal (' + b.persons + ' personas)' : (NOMBRES[b.service] || 'Maquillaje'));
      const opciones = { description: desc };
      const m = (b.notes || '').match(/^📍 (.+)$/m);
      if (m) opciones.location = m[1];
      const ev = cal.createEvent('💄 ' + nombre + ' · ' + b.client_name, ini, fin, opciones);
      ev.setTag('agenda_id', b.id);
      rpc_('sync_mark', { p_key: CLAVE_SYNC, p_id: b.id, p_gcal: ev.getId() });
    } else if (b.gcal_event_id && b.status !== 'aprobada') {
      try { const ev = cal.getEventById(b.gcal_event_id); if (ev) ev.deleteEvent(); } catch (e) {}
      rpc_('sync_mark', { p_key: CLAVE_SYNC, p_id: b.id, p_gcal: null });
    }
  });

  // 2) Google Calendar -> horas cerradas en la agenda
  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  const hasta = new Date(desde.getTime() + DIAS_A_BLOQUEAR * 86400000);
  const eventos = cal.getEvents(desde, hasta)
    .filter(function (ev) { return !ev.getTag('agenda_id'); })            // no bloquear nuestras propias reservas
    .filter(function (ev) {                                                // ignorar eventos que ella rechazó
      try { return ev.getMyStatus() !== CalendarApp.GuestStatus.NO; } catch (e) { return true; }
    })
    .filter(function (ev) {                                                // eventos marcados como "Disponible" no bloquean
      try { return ev.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT; } catch (e) { return true; }
    })
    .map(function (ev) {
      const ini = ev.isAllDayEvent() ? ev.getAllDayStartDate() : ev.getStartTime();
      const fin = ev.isAllDayEvent() ? ev.getAllDayEndDate() : ev.getEndTime();
      return { id: ev.getId(), start: aTexto_(ini), end: aTexto_(fin) };
    });
  rpc_('sync_blocks', { p_key: CLAVE_SYNC, p_from: aTexto_(desde), p_to: aTexto_(hasta), p_events: eventos });
}

/** Ejecutar UNA vez para que la sincronización corra sola cada 5 minutos. */
function activarSincronizacion() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sincronizar').timeBased().everyMinutes(5).create();
  sincronizar();
}
