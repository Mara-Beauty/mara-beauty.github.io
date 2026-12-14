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
    const trazos = [
      { d: "M-20 120 C 80 60, 180 170, 300 100 S 430 90, 440 130", c: "#e8b9ad", w: 46, t: 0 },
      { d: "M-30 380 C 90 330, 160 450, 280 390 S 400 360, 450 410", c: "#d9a3a0", w: 34, t: 2.5 },
      { d: "M-10 640 C 100 600, 200 700, 310 640 S 420 620, 440 660", c: "#f0cfc2", w: 52, t: 5 },
      { d: "M-20 820 C 70 780, 190 860, 290 810 S 410 800, 450 830", c: "#c98b8b", w: 26, t: 7.5 }
    ];
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>
      <filter id="cerdas"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.08" numOctaves="2" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="r" scale="9"/></filter></defs>
      ${trazos.map((t) => `<path d="${t.d}" stroke="${t.c}" stroke-width="${t.w}" stroke-linecap="round" fill="none" filter="url(#cerdas)" pathLength="1" style="animation-delay:${t.t}s"/>`).join("")}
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
