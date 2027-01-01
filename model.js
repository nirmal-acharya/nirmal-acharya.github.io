/* Direct and trust paths from Acharya et al., JTAER 18(1), 2022 (published online December 2022), n = 366.
   All values are standardised: 0 is the survey average and 1 is one standard deviation. */
(() => {
  const PATH = { again: 0.573, link: 0.603, trust: 0.282 };
  const MAX = 2, START = 0.8;
  const stage = document.getElementById('stage'), svg = document.getElementById('model'), say = document.getElementById('say');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent = svg) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); parent.append(e); return e; };
  const set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const s = { useful: START, trust: START * PATH.link, held: false, touched: false };
  const again = () => PATH.again * s.useful + PATH.trust * s.trust;

  const tracks = {}, nodes = {}, grips = {}, bands = {};
  for (const n of ['useful', 'trust', 'again']) tracks[n] = { line: el('line', 'track'), avg: el('line', 'avg'), text: el('text', 'avgt') };
  bands.useful = el('path', 'band band--useful'); bands.link = el('path', 'band band--link'); bands.trust = el('path', 'band band--trust');
  for (const n of ['useful', 'trust', 'again']) { nodes[n] = el('rect', 'node--' + n); tracks[n].text.textContent = 'average'; }
  for (const [n, label] of [['useful', 'How useful it is'], ['trust', 'How much I trust it']]) {
    const g = el('g', 'grip grip--' + n); grips[n] = g;
    set(g, { role: 'slider', tabindex: 0, 'aria-label': label, 'aria-orientation': 'vertical', 'aria-valuemin': -MAX, 'aria-valuemax': MAX });
    set(el('rect', 'hit', g), { x: -32, y: -44, width: 64, height: 88 });
    set(el('circle', 'knob', g), { r: 20 });
    set(el('path', 'chev', g), { d: 'M-5 -4 L0 -9 L5 -4 M-5 4 L0 9 L5 4' });
  }

  let G;
  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight, small = w < 620;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    G = small
      ? { small, k: 62, step: 42, x: { useful: 34, trust: w * 0.5, again: w - 34 }, y: { useful: h * 0.43, trust: h * 0.6, again: h * 0.45 } }
      : { small, k: Math.min(104, h * 0.2), step: h * 0.105, x: { useful: w * 0.2, trust: w * 0.5, again: w * 0.76 }, y: { useful: h * 0.4, trust: h * 0.6, again: h * 0.42 } };
    G.bar = small ? 12 : 16; G.w = w; G.h = h;
    const put = (n, css) => { const t = stage.querySelector('.tag--' + n); t.style.cssText = css; };
    if (small) {
      put('useful', 'left:0;top:0;width:45%');
      put('again', 'right:0;top:0;width:45%;text-align:right');
      put('trust', `left:25%;width:50%;text-align:center;bottom:0`);
    } else {
      put('useful', `right:${w - G.x.useful + 44}px;top:${G.y.useful - 82}px;text-align:right;max-width:${G.x.useful - 44}px`);
      put('again', `left:${G.x.again + 36}px;top:${G.y.again - 82}px;max-width:${w - G.x.again - 36}px`);
      put('trust', `left:${G.x.trust + 40}px;top:${G.y.trust + 2 * G.step - 14}px`);
    }
    for (const n in tracks) {
      const r = n === 'again' ? (PATH.again + PATH.trust) * MAX : MAX, x = G.x[n], y = G.y[n], t = tracks[n];
      set(t.line, { x1: x, x2: x, y1: y - r * G.step, y2: y + r * G.step });
      const side = n === 'again' ? 1 : -1;
      set(t.avg, { x1: x + side * 10, x2: x + side * 26, y1: y, y2: y });
      set(t.text, { x: x + side * 32, y: y + 5, 'text-anchor': side > 0 ? 'start' : 'end', visibility: n !== 'trust' && !small ? 'visible' : 'hidden' });
    }
  };
  const band = (x1, a, x2, b, t) => { const m = (x1 + x2) / 2, c = a + t, d = b + t; return `M${x1} ${a}C${m} ${a} ${m} ${b} ${x2} ${b}L${x2} ${d}C${m} ${d} ${m} ${c} ${x1} ${c}Z`; };
  const level = (z) => z >= 1.25 ? 'well above average' : z >= 0.3 ? 'above average' : z > -0.3 ? 'about average' : z > -1.25 ? 'below average' : 'well below average';

  const draw = () => {
    const { k, step, x, y, bar } = G, r = again(), at = (n, z) => y[n] - z * step;
    const hu = (PATH.again + PATH.link) * k, ht = PATH.link * k, hr = (PATH.again + PATH.trust) * k;
    const u = at('useful', s.useful) - hu / 2, t = at('trust', s.trust) - ht / 2, a = at('again', r) - hr / 2, b = bar / 2;
    set(nodes.useful, { x: x.useful - b, y: u, width: bar, height: hu });
    set(nodes.trust, { x: x.trust - b, y: t, width: bar, height: ht });
    set(nodes.again, { x: x.again - b, y: a, width: bar, height: hr });
    bands.useful.setAttribute('d', band(x.useful + b - 1, u, x.again - b + 1, a, PATH.again * k));
    bands.link.setAttribute('d', band(x.useful + b - 1, u + PATH.again * k, x.trust - b + 1, t, ht));
    bands.trust.setAttribute('d', band(x.trust + b - 1, t + (ht - PATH.trust * k) / 2, x.again - b + 1, a + PATH.again * k, PATH.trust * k));
    if (bands.link.classList.contains('is-held') !== s.held) { bands.link.classList.toggle('is-held', s.held); (s.held ? bands.useful : bands.trust).before(bands.link); }
    for (const n of ['useful', 'trust']) {
      grips[n].setAttribute('transform', `translate(${x[n]} ${at(n, s[n])})`);
      set(grips[n], { 'aria-valuenow': s[n].toFixed(1), 'aria-valuetext': level(s[n]) });
    }
    for (const [n, z] of [['useful', s.useful], ['trust', s.trust], ['again', r]]) stage.querySelector(`[data-level="${n}"]`).textContent = level(z);
  };

  const words = () => {
    const r = again(), end = `wanting to use it again comes out ${level(r)}.`;
    if (!s.touched) return 'Start with the left handle, and watch what trust does.';
    if (!s.held) return `Trust moved too. In the survey the two went together, and ${end}`;
    if (s.useful > 0.3 && s.trust < -0.3) return `Useful, but not trusted: ${end}`;
    if (s.useful < -0.3 && s.trust > 0.3) return `Trusted, but not useful: ${end}`;
    return `You are holding trust in place, and ${end}`;
  };
  let wait;
  const tell = (now) => { clearTimeout(wait); wait = setTimeout(() => { const w = words(); if (say.textContent !== w) say.textContent = w; }, now ? 0 : 180); };

  let raf;
  const move = (n, z) => {
    cancelAnimationFrame(raf); s.touched = true; s[n] = clamp(z);
    if (n === 'trust') s.held = true; else if (!s.held) s.trust = clamp(PATH.link * s.useful);
    draw(); tell();
  };
  const glide = (u, t, held, touched) => {
    cancelAnimationFrame(raf); s.held = held; s.touched = touched; const u0 = s.useful, t0 = s.trust, t1 = performance.now();
    const end = () => { s.useful = u; s.trust = t; draw(); tell(true); };
    if (still.matches) return end();
    const step = (now) => { const p = Math.min(1, (now - t1) / 520), e = 1 - Math.pow(1 - p, 4); s.useful = u0 + (u - u0) * e; s.trust = t0 + (t - t0) * e; if (p < 1) { draw(); raf = requestAnimationFrame(step); } else end(); };
    raf = requestAnimationFrame(step);
  };

  for (const n of ['useful', 'trust']) {
    const g = grips[n]; let from = null;
    g.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); from = { y: e.clientY, z: s[n] }; });
    g.addEventListener('pointermove', (e) => { if (from) move(n, from.z + (from.y - e.clientY) / G.step); });
    for (const ev of ['pointerup', 'pointercancel']) g.addEventListener(ev, () => { from = null; });
    g.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 0.2, ArrowRight: 0.2, ArrowDown: -0.2, ArrowLeft: -0.2, PageUp: 1, PageDown: -1 }[e.key];
      const z = e.key === 'Home' ? -MAX : e.key === 'End' ? MAX : d === undefined ? null : s[n] + d;
      if (z === null) return; e.preventDefault(); move(n, z);
    });
  }
  document.querySelectorAll('[data-try]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.try === 'reset') return glide(START, START * PATH.link, false, false);
    const [u, t] = b.dataset.try.split(',').map(Number); glide(u, t, true, true);
  }));
  const fit = () => { measure(); draw(); };
  new ResizeObserver(fit).observe(stage); fit(); tell(true);
})();
