// Bütün sesler burada hesaplanır; dışarıdan ses dosyası yoktur. render() saf fonksiyondur, Node ile test edilir.
const Ses = (() => {
const SR = 22050, TAU = Math.PI * 2;
let sd = 1; const nz = () => { sd = (Math.imul(sd, 1103515245) + 12345) | 0; return ((sd >>> 8 & 0xffff) / 32768) - 1; };
const buf = s => new Float32Array(Math.ceil(s * SR));
const mix = (o, a, at, g = 1, loop = false) => { let p = Math.round(at * SR); for (let i = 0; i < a.length; i++, p++) { if (p >= o.length) { if (!loop) break; p -= o.length; } o[p] += a[i] * g; } };
// Hicaz dizisi (sent). 7 derecede bir oktav
const HZ = [0, 112, 386, 498, 702, 794, 996], note = (d, base = 146.8) => base * Math.pow(2, Math.floor(d / 7) + HZ[((d % 7) + 7) % 7] / 1200);
function string(f, dur, soft) { // Karplus-Strong tel
  const o = buf(dur), n = SR / f - .5, N = Math.floor(n), fr = n - N, d = new Float32Array(N + 1); let lp = 0;
  for (let i = 0; i < d.length; i++) { lp += (nz() - lp) * soft; d[i] = lp; }
  const k = Math.pow(.001, 1 / (f * dur * 1.1)); let p = 0, pr = 0;
  for (let i = 0; i < o.length; i++) { const a = d[p], b = d[(p + 1) % d.length], v = a * fr + b * (1 - fr); o[i] = v; d[p] = k * (v * .5 + pr * .5); pr = v; p = (p + 1) % d.length; }
  return o;
}
function saz(f, dur = 1.1, soft = .55) { // çift tel, hafif akortsuz, mızrap tıkı
  const o = string(f, dur, soft); mix(o, string(f * 1.004, dur, soft), .006, .8); mix(o, string(f * 2.002, dur * .7, soft), .003, .3);
  for (let i = 0; i < 90; i++) o[i] += nz() * .25 * (1 - i / 90); return o;
}
function hit(f0, f1, dec, noise, dur = .25) { const o = buf(dur); let ph = 0, lp = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t * 40)) / SR; const n = nz(); lp += (n - lp) * .5; o[i] = Math.sin(ph) * Math.exp(-t * dec) + (n - lp) * noise * Math.exp(-t * 70); } return o; }
const dum = () => hit(150, 74, 15, .12, .35), tek = () => hit(620, 480, 60, .8, .12);
function modes(fs, dec, dur) { const o = buf(dur); fs.forEach((f, j) => { for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += Math.sin(TAU * f * t) * Math.exp(-t * dec * (1 + j * .5)) / (j + 1); } }); return o; }
function voice(pts, dur, h) { // perde eğrisi [zaman, Hz] ile gıdaklama
  const o = buf(dur); let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; let k = 0; while (k < pts.length - 2 && t > pts[k + 1][0]) k++; const a = pts[k], b = pts[k + 1], x = Math.min(1, (t - a[0]) / (b[0] - a[0])), f = a[1] + (b[1] - a[1]) * x; ph += TAU * f / SR; let s = 0; for (let n = 1; n <= h && n * f < SR / 2; n++) s += Math.sin(ph * n) * Math.exp(-Math.pow((n * f - 1500) / 1300, 2)); o[i] = (s * .5 + nz() * .06) * Math.min(1, t * 90) * Math.min(1, (dur - t) * 25); } return o;
}
const cluck = () => voice([[0, 420], [.03, 560], [.09, 330]], .09, 9);
const DEF = {
  isit: n => { const o = buf(.16), f = 820 + 95 * n; mix(o, modes([f, f * 2.32, f * 3.87], 48, .15), 0, .6); mix(o, hit(f * .5, f * .4, 60, .5, .05), 0, .35); return o; },
  catla: () => { const o = buf(.55); let t = 0; for (let i = 0; i < 9; i++) { mix(o, modes([1300 + 900 * Math.abs(nz()), 3100 + 900 * nz()], 95, .06), t, .5); mix(o, hit(500, 200, 80, 1, .05), t, .6); t += .012 + .035 * Math.abs(nz()); } mix(o, hit(120, 55, 18, .1, .3), .16, .8); return o; },
  sat: () => { const o = buf(.75); [0, .07, .13].forEach((t, i) => mix(o, modes([2093 + i * 260, 3322 + i * 300, 5210], 13, .5), t, .3)); mix(o, saz(note(4), .6), 0, .5); mix(o, saz(note(7), .6), .09, .5); return o; },
  civciv: () => { const o = buf(1.3); [0, .13, .3].forEach((t, i) => mix(o, voice([[0, 2600], [.03, 4100], [.08, 3000 + i * 200]], .085, 2), t, 1.4)); [4, 5, 7, 9].forEach((d, i) => mix(o, saz(note(d), .8), .1 + i * .1, .5)); return o; },
  fener: () => { const o = buf(.5); let hp = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, n = nz(); hp += (n - hp) * .35; o[i] = (n - hp) * .4 * (t < .06 ? t / .06 : Math.exp(-(t - .06) * 14)); } mix(o, saz(note(11), .4), .1, .25); return o; },
  al: () => { const o = buf(.45); mix(o, tek(), 0, .6); mix(o, tek(), .09, .8); mix(o, modes([2350, 3730], 16, .35), .09, .3); return o; },
  birak: () => { const o = buf(.4); mix(o, dum(), 0, .8); mix(o, tek(), .1, .5); return o; },
  karistir: () => { const o = buf(.6); for (let i = 0; i < 6; i++) mix(o, cluck(), i * .085, .35 + .1 * (i % 2)); return o; },
  gun: () => { const o = buf(1.5); [0, .16, .3].forEach(t => mix(o, cluck(), t, .7)); mix(o, voice([[0, 430], [.08, 760], [.3, 620], [.38, 380]], .38, 9), .45, .9); return o; },
  tilki: () => { const o = buf(1.7); [7, 6, 5, 4, 2, 1].forEach((d, i) => mix(o, saz(note(d, 73.4), 1, .35), i * .16, .7)); mix(o, dum(), 0, .8); mix(o, dum(), .96, .9); return o; },
  kazan: () => { const o = buf(3); [0, 2, 4, 4, 5, 4, 7, 7, 9, 11].forEach((d, i) => mix(o, saz(note(d), 1.2), i * .19, .6)); for (let i = 0; i < 10; i++) mix(o, i % 3 ? tek() : dum(), i * .19, .6); return o; },
  kaybet: () => { const o = buf(2.2); [5, 4, 3, 2, 1, 0].forEach((d, i) => mix(o, saz(note(d, 110), 1.4, .3), i * .24, .65)); mix(o, dum(), 1.2, .9); return o; },
  // 9/8 (2+2+2+3) kısa döngü
  muzik: () => {
    const e = .235, o = buf(e * 9 * 8), T = [
      [[0, 4], [2, 5], [4, 4], [6, 3], [8, 2]], [[0, 3], [2, 2], [4, 1], [6, 0]], [[0, 0], [2, 1], [3, 2], [4, 3], [6, 4], [8, 4]], [[0, 5], [1, 4], [2, 3], [4, 2], [6, 1], [7, 0]],
      [[0, 7], [2, 6], [4, 5], [6, 4], [8, 5]], [[0, 4], [2, 3], [4, 5], [6, 4]], [[0, 3], [1, 4], [2, 3], [4, 2], [6, 1], [8, 2]], [[0, 1], [2, 2], [4, 1], [6, 0]]];
    T.forEach((bar, b) => { const s = b * 9 * e; bar.forEach(([p, d], i) => mix(o, saz(note(d), 1.3, .4), s + p * e, i ? .42 : .55, true)); [0, 4].forEach(p => mix(o, saz(note(0, 73.4), 1.8, .25), s + p * e, .3, true)); mix(o, dum(), s, .5, true); mix(o, dum(), s + 6 * e, .4, true); [2, 4, 7, 8].forEach(p => mix(o, tek(), s + p * e, p === 8 ? .12 : .2, true)); });
    return o;
  }
};
function render(k, n = 0) { sd = 77 + n; const o = DEF[k](n); let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const g = (k === 'muzik' ? .5 : .8) / (m || 1); for (let i = 0; i < o.length; i++) o[i] *= g; if (k !== 'muzik') for (let i = 0; i < 220; i++) o[o.length - 1 - i] *= i / 220; return o; }

let ac = null, mus = null, want = false; const hold = {};
function ctx() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; ac = new A(); } if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; }
function get(k, n) { const id = k + n; if (!hold[id]) { const d = render(k, n), b = ac.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); hold[id] = b; } return hold[id]; }
function play(k, n = 0, vol = .5) { try { const c = ctx(), s = c.createBufferSource(), g = c.createGain(); s.buffer = get(k, n); s.playbackRate.value = k === 'isit' ? 1 : .98 + Math.random() * .04; g.gain.value = vol; s.connect(g).connect(c.destination); s.start(); } catch (e) {} }
function music(on) { want = on; try { if (on && !mus) { const c = ctx(), g = c.createGain(); mus = c.createBufferSource(); mus.buffer = get('muzik', 0); mus.loop = true; g.gain.value = .16; mus.connect(g).connect(c.destination); mus.start(); } else if (!on && mus) { mus.stop(); mus = null; } } catch (e) { mus = null; } }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!ac) return; (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
return {SR, NAMES: Object.keys(DEF), render, play, music, note, _string: string};
})();
if (typeof module !== 'undefined') module.exports = Ses;
