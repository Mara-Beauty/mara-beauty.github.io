// Fondo animado decorativo. Se elige con AGENDA_CONFIG.fondo (1, 2 o 3) o con ?fondo=N en el link (para probar).
(function () {
  const q = new URLSearchParams(location.search).get("fondo");
  const n = Number(q || (window.AGENDA_CONFIG && window.AGENDA_CONFIG.fondo) || 0);
  if (!n || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.id = "fondo"; el.className = "fondo-" + n; el.setAttribute("aria-hidden", "true");
  const W = 400, H = 900;
  if (n === 1) {
    // Pinceladas de brocha que se pintan y se desvanecen
    const colores = ["#e8b9ad", "#d9a3a0", "#f0cfc2", "#c98b8b", "#e6c2a8", "#dba79b"];
    const trazos = [];
    const N = 11;
    for (let i = 0; i < N; i++) {
      const y = 40 + i * (H - 60) / N + (Math.random() * 30 - 15);
      const inclina = 25 + Math.random() * 45;
      const curva = Math.random() * 16 - 8;
      const x0 = -40 + Math.random() * 60, x1 = 360 + Math.random() * 80;
      trazos.push({
        d: `M${x0} ${y + inclina / 2} Q 200 ${y + curva}, ${x1} ${y - inclina / 2}`,
        c: colores[i % colores.length],
        w: [8, 14, 22, 30, 42, 54][Math.floor(Math.random() * 6)],
        t: (i * 0.55 + Math.random() * 0.4).toFixed(2),
        dur: (5 + Math.random() * 2).toFixed(2)
      });
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>
      <filter id="cerdas"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.9" numOctaves="1" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="r" scale="4"/></filter></defs>
      ${trazos.map((t) => `<path d="${t.d}" stroke="${t.c}" stroke-width="${t.w}" stroke-linecap="round" fill="none" filter="url(#cerdas)" pathLength="1" style="animation-delay:${t.t}s;animation-duration:${t.dur}s"/>`).join("")}
    </svg>`;
  } else if (n === 2) {
    // Polvo iluminador / brillos que flotan
    let s = "";
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * 100, size = 3 + Math.random() * 7, dur = 9 + Math.random() * 10, del = -Math.random() * dur;
      const dorado = Math.random() < .45;
      s += `<i style="left:${x}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${del}s;background:${dorado ? "#d4a24c" : "#d98c86"}"></i>`;
    }
    el.innerHTML = s;
  } else if (n === 3) {
    // Manchas suaves tipo swatch de rubor / labial que se mueven lento
    el.innerHTML = `<b class="m1"></b><b class="m2"></b><b class="m3"></b><b class="m4"></b>`;
  }
  document.body.prepend(el);
})();
