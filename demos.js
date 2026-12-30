/* Live demos of the project pages. In projects.js, the block ["demo", "melting"] shows the demo called "melting".
   Each demo receives the element to fill (el). T() translates a text, see fr.js. */
{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pct = v => T(Math.round(v * 100) + '%'), fix = (v, d) => T(v.toFixed(d));
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/* Runs step() at each frame while the demo is on screen and has work left; it stops by itself when the page changes */
function runner(el, step) {
  let raf = 0, seen = true, busy = true;
  const go = () => { if (!raf && seen && busy) raf = requestAnimationFrame(() => { raf = 0; if (!el.isConnected) return io.disconnect(); busy = step(); go(); }); };
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }); io.observe(el);
  return () => { busy = true; go(); };
}

/* 1. MELTING. Wax heated from the left, alone and inside a metal foam.
   Method: explicit finite volumes on the enthalpy h (the heat content). Wax melts at T = 0 and absorbs the latent heat LAT while it melts.
   Simplifications: conduction only, no movement of the liquid, metal K times more conductive than wax. */
function melting(el) {
  const W = 150, H = 22, N = W * H, UP = 6, LAT = 2, K = 60, DT = 1 / 310;
  el.innerHTML = `<div class="dl"><span>${T('Wax alone, heated from the left')}</span><b></b></div><canvas></canvas><div class="dl"><span>${T('Same wax, inside a metal foam')}</span><b></b></div><canvas></canvas>
  <div class="dc"><label>${T('Foam porosity:')} <output></output><input type="range" min="75" max="95" step="5" value="85"></label><button class="btn">${T('Run again')}</button></div>`;
  const cv = el.querySelectorAll('canvas'), num = el.querySelectorAll('.dl b'), por = el.querySelector('input');
  const seeds = []; { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = -4, j = 0; y < H + 8; y += 8, j++) for (let x = -4 + j % 2 * 5.5; x < W + 11; x += 11) seeds.push([x + (r() - .5) * 4, y + (r() - .5) * 3]); }
  const fine = Float32Array.from({ length: N * UP * UP }, (_, i) => { const x = (i % (W * UP) + .5) / UP, y = ((i / (W * UP) | 0) + .5) / UP; let a = 1e9, b = 1e9; for (const s of seeds) { const d = Math.hypot(x - s[0], y - s[1]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; });
  const sorted = Float32Array.from(fine).sort();
  function sim(c, metal) {
    const m = new Float32Array(N), k = new Float32Array(N).fill(1), lat = new Float32Array(N).fill(LAT), h = new Float32Array(N).fill(-.05), t = new Float32Array(N), gx = new Float32Array(N), gy = new Float32Array(N);
    let skin = null;
    if (metal) {
      const cut = sorted[Math.floor(fine.length * metal)]; skin = document.createElement('canvas'); skin.width = W * UP; skin.height = H * UP; const g = skin.getContext('2d'), im = g.createImageData(W * UP, H * UP);
      for (let i = 0; i < fine.length; i++) { im.data.fill(255, i * 4, i * 4 + 3); im.data[i * 4 + 3] = clamp((cut - fine[i]) * 4 + .5) * 235; if (fine[i] < cut) m[(i / (W * UP * UP) | 0) * W + (i % (W * UP) / UP | 0)] += 1 / (UP * UP); }
      g.putImageData(im, 0, 0);
      for (let i = 0; i < N; i++) { k[i] = 1 + (K - 1) * m[i]; lat[i] = LAT * (1 - m[i]); } // m = share of metal in the cell: it conducts but does not melt
    }
    for (let i = 0; i < N; i++) { if (i % W < W - 1) gx[i] = 2 * k[i] * k[i + 1] / (k[i] + k[i + 1]); if (i < N - W) gy[i] = 2 * k[i] * k[i + W] / (k[i] + k[i + W]); }
    c.width = W * UP; c.height = H * UP; const g = c.getContext('2d'), low = document.createElement('canvas'); low.width = W; low.height = H; const lg = low.getContext('2d'), im = lg.createImageData(W, H);
    return {
      step(dt) {
        for (let i = 0; i < N; i++) { const e = h[i]; t[i] = e < 0 ? e : e < lat[i] ? 0 : e - lat[i]; }
        for (let i = 0; i < N; i++) { if (i % W === 0) h[i] += dt * 2 * k[i] * (1 - t[i]); if (gx[i]) { const q = dt * gx[i] * (t[i] - t[i + 1]); h[i] -= q; h[i + 1] += q; } if (gy[i]) { const q = dt * gy[i] * (t[i] - t[i + W]); h[i] -= q; h[i + W] += q; } }
      },
      melted() { let s = 0, n = 0; for (let i = 0; i < N; i++) { n += lat[i]; s += clamp(h[i], 0, lat[i]); } return s / n; },
      draw() { for (let i = 0; i < N; i++) { const f = clamp(h[i] / (lat[i] + 1e-6)), u = clamp(h[i] - lat[i]), j = i * 4; im.data[j] = mix(12, 255, f); im.data[j + 1] = mix(62, mix(92, 205, u), f); im.data[j + 2] = mix(70, mix(56, 170, u), f); im.data[j + 3] = 255; } lg.putImageData(im, 0, 0); g.drawImage(low, 0, 0, c.width, c.height); if (skin) g.drawImage(skin, 0, 0); }
    };
  }
  let S = [];
  const block = () => { S[0].step(DT * 60); for (let i = 0; i < 60; i++) S[1].step(DT); }; // the wax alone accepts a time step 60 times larger
  const draw = () => S.forEach((s, i) => { s.draw(); num[i].textContent = pct(s.melted()) + ' ' + T('melted'); });
  const go = runner(el, () => { const a = performance.now(); let n = 0; do block(); while (++n < (still ? 400 : 14) && performance.now() - a < (still ? 14 : 7)); const more = S[1].melted() < .75; if (!still || !more) draw(); return more; });
  const start = () => { el.querySelector('output').textContent = pct(por.value / 100); S = [sim(cv[0], 0), sim(cv[1], 1 - por.value / 100)]; const a = performance.now(); while (performance.now() - a < 100 && S[1].melted() < .1) block(); draw(); go(); };
  por.oninput = start; el.querySelector('button').onclick = start; start();
}

/* 2. HEAT DIFFUSION. The same scheme and numbers as the C++ solver: 100 x 100 cells of 0.1 mm, D = 4 mm²/s, dt = 0.625 ms, edges kept at 300 K */
function heat(el) {
  const n = 100, dt = .000625, r = 4 * dt / .01;
  el.innerHTML = `<div class="d2"><canvas width="100" height="100" style="cursor:crosshair"></canvas><div><p>${T('Click the plate to add another hot disk at 700 K.')}</p><div class="nums2"><div><b></b>${T('simulated time')}</div><div><b></b>${T('hottest point')}</div><div><b></b>${T('time steps')}</div></div><button class="btn">${T('Run again')}</button></div></div>`;
  const c = el.querySelector('canvas'), g = c.getContext('2d'), im = g.createImageData(n, n), out = el.querySelectorAll('.nums2 b'); let a, b, k = 0;
  const S = [[8, 60, 68], [63, 150, 150], [203, 229, 224], [255, 176, 150], [214, 50, 24]];
  const disk = (cx, cy) => { for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) if ((i * .1 - cy) ** 2 + (j * .1 - cx) ** 2 < 4) a[i * n + j] = 700; b.set(a); };
  const step = () => { for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) { const p = i * n + j; b[p] = a[p] + r * (a[p + 1] + a[p - 1] + a[p + n] + a[p - n] - 4 * a[p]); } [a, b] = [b, a]; k++; };
  const draw = () => { let m = 0; for (let i = 0; i < n * n; i++) { m = Math.max(m, a[i]); const v = clamp((a[i] - 300) / 400, 0, .9999) * 4, q = v | 0; for (let s = 0; s < 3; s++) im.data[i * 4 + s] = mix(S[q][s], S[q + 1][s], v - q); im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); out[0].textContent = Math.round(k * dt * 1000) + ' ms'; out[1].textContent = Math.round(m) + ' K'; out[2].textContent = k; return m; };
  const go = runner(el, () => { for (let i = 0; i < (still ? 300 : 2); i++) step(); return draw() > 310 && !still; });
  const start = () => { a = new Float64Array(n * n).fill(300); b = a.slice(); k = 0; disk(5, 5); draw(); go(); };
  c.onclick = e => { const q = c.getBoundingClientRect(); disk((e.clientX - q.left) / q.width * 10, (e.clientY - q.top) / q.height * 10); draw(); go(); };
  el.querySelector('button').onclick = start; start();
}

/* 3. CONTROL. The PD and LQR controllers of the notebook, with the same gains and the same cost */
function control(el) {
  el.innerHTML = `<div class="dc"><label>${T('Start position:')} <output></output><input type="range" min="-2" max="2" step="0.1" value="-1.5"></label></div><div class="g2"><div><p><b>${T('Position')}</b></p><svg viewBox="0 0 400 210" role="img" aria-label="${T('Position')}"></svg></div><div><p><b>${T('Force')}</b></p><svg viewBox="0 0 400 210" role="img" aria-label="${T('Force')}"></svg></div></div><div class="nums2"><div><b style="color:var(--acc)"></b>${T('cost with LQR')}</div><div><b></b>${T('cost with PD')}</div></div>`;
  const law = { lqr: (e, v) => -(7.84956235 * e + 4.54662459 * v), pd: (e, v) => -1.2 * e - 1.4 * v };
  const run = (f, x) => { let v = 0, J = 0; const X = [x], U = []; for (let k = 0; k < 80; k++) { const u = clamp(f(x - 1, v), -1, 1), x2 = x + .1 * v; v += .1 * (u - .2 * v); x = x2; J += (x - 1) ** 2 + .01 * u * u; X.push(x); U.push(u); } return { X, U, J }; };
  const out = el.querySelectorAll('.nums2 b'), svg = el.querySelectorAll('svg'), inp = el.querySelector('input');
  const line = (a, lo, hi, st) => `<polyline fill="none" stroke-width="3" ${st} points="${a.map((y, i) => `${34 + i * 4.5},${(180 - (y - lo) / (hi - lo) * 165).toFixed(1)}`).join(' ')}"/>`;
  const plot = (p, q, lo, hi, ref, ticks) => ticks.map(t => { const y = 180 - (t - lo) / (hi - lo) * 165; return `<line x1="34" x2="394" y1="${y}" y2="${y}" stroke="currentColor" opacity="${t === ref ? .7 : .18}" ${t === ref ? 'stroke-dasharray="5 5"' : ''}/><text x="27" y="${y + 5}" text-anchor="end" font-size="14" fill="currentColor">${T(String(t).replace('-', '−'))}</text>`; }).join('') + `<text x="394" y="203" text-anchor="end" font-size="14" fill="currentColor">8 s</text>` + line(p, lo, hi, 'stroke="currentColor"') + line(q, lo, hi, 'stroke="var(--acc)"');
  const draw = () => { const x = +inp.value, a = run(law.lqr, x), b = run(law.pd, x); el.querySelector('output').textContent = fix(x, 1).replace('-', '−'); svg[0].innerHTML = plot(b.X, a.X, -2.2, 2.2, 1, [-2, -1, 0, 1, 2]); svg[1].innerHTML = plot(b.U, a.U, -1.1, 1.1, 0, [-1, 0, 1]); out[0].textContent = fix(a.J, 1); out[1].textContent = fix(b.J, 1); };
  inp.oninput = draw; draw();
}
window.DEMOS = { melting, heat, control };
}
