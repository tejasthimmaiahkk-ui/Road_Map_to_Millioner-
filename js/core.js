// Core helpers shared by every demo. Plain script, so the page also works when it is opened by double click.
// A demo is <div class="demo" data-demo="name"></div>. Near the viewport its factory(root) runs once and may return
// { frame(dt, t) }, which then runs every animation frame while the demo is on screen and not paused.
window.M = (() => {
  const F = {}, live = new Set(), M = { C: {} };
  M.reg = (n, f) => { F[n] = f; }; M.names = () => Object.keys(F);
  M.$ = (s, r = document) => r.querySelector(s); M.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mq = matchMedia('(prefers-reduced-motion: reduce)'); let pref = null; try { pref = localStorage.getItem('million-motion'); } catch (e) { }
  M.still = () => pref ? pref === 'off' : mq.matches;
  M.setMotion = on => { pref = on ? 'on' : 'off'; try { localStorage.setItem('million-motion', pref); } catch (e) { } document.documentElement.classList.toggle('still', !on); for (const d of live) d.setRun && d.setRun(on); };
  document.documentElement.classList.toggle('still', M.still());

  // ---------- maths ----------
  M.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); M.lerp = (a, b, t) => a + (b - a) * t;
  M.seg01 = (t, a, b) => M.clamp((t - a) / (b - a)); M.TAU = Math.PI * 2; M.map = (v, a, b, c, d) => c + (d - c) * (v - a) / (b - a);
  M.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  M.noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10), g = k => (hash(k, s) * 2 - 1); return 2 * M.lerp(g(i) * f, g(i + 1) * (f - 1), u); };
  const g2 = (x, y, s) => { const a = hash(x + y * 57.3, s + y) * 6.2832; return [Math.cos(a), Math.sin(a)]; };
  M.noise2 = (x, y, s = 0) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, q = t => t * t * t * (t * (t * 6 - 15) + 10), d = (i, j) => { const g = g2(X + i, Y + j, s); return g[0] * (fx - i) + g[1] * (fy - j); }; return 1.5 * M.lerp(M.lerp(d(0, 0), d(1, 0), q(fx)), M.lerp(d(0, 1), d(1, 1), q(fx)), q(fy)); };
  M.wiggle = (t, freq = 2, amp = 1, oct = 1, s = 0) => { let v = 0, a = 1; for (let o = 0; o < oct; o++) { v += M.noise(t * freq * 2 ** o + 31.7 * o, s + o) * a; a *= .5; } return v * amp; };

  // ---------- easing ----------
  M.bez = (x1, y1, x2, y2) => { const f = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t, df = (a, b, t) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = df(x1, x2, t); if (Math.abs(d) < 1e-4) break; t -= (f(x1, x2, t) - x) / d; } if (t < 0 || t > 1 || Math.abs(f(x1, x2, t) - x) > 1e-3) { let a = 0, b = 1; t = x; for (let i = 0; i < 24; i++) { f(x1, x2, t) < x ? a = t : b = t; t = (a + b) / 2; } } return f(y1, y2, t); }; };
  const pw = n => ({ in: t => t ** n, out: t => 1 - (1 - t) ** n, io: t => t < .5 ? 2 ** (n - 1) * t ** n : 1 - (-2 * t + 2) ** n / 2 }), bo = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };
  M.E = { lin: t => t, hold: t => t >= 1 ? 1 : 0, sineIn: t => 1 - Math.cos(t * Math.PI / 2), sineOut: t => Math.sin(t * Math.PI / 2), sineIO: t => (1 - Math.cos(Math.PI * t)) / 2, quadIn: pw(2).in, quadOut: pw(2).out, quadIO: pw(2).io, cubicIn: pw(3).in, cubicOut: pw(3).out, cubicIO: pw(3).io, quintIn: pw(5).in, quintOut: pw(5).out, quintIO: pw(5).io, expoIn: t => t <= 0 ? 0 : 2 ** (10 * t - 10), expoOut: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t), expoIO: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2, circOut: t => Math.sqrt(1 - (t - 1) ** 2), circIn: t => 1 - Math.sqrt(1 - t * t), backIn: t => 2.70158 * t ** 3 - 1.70158 * t * t, backOut: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, backIO: t => { const c = 2.59491; return t < .5 ? (2 * t) ** 2 * ((c + 1) * 2 * t - c) / 2 : ((2 * t - 2) ** 2 * ((c + 1) * (2 * t - 2) + c) + 2) / 2; }, elasticOut: t => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * 2.0944) + 1, bounceOut: bo, bounceIn: t => 1 - bo(1 - t) };
  // spring from rest at 0 to 1; duration = period in seconds, bounce -1..1 (0 = no overshoot), as in Apple's model
  M.spring = (dur = .5, b = 0, v0 = 0) => { const w = 2 * Math.PI / dur, z = b >= 0 ? 1 - b : 1 / (1 + b); if (z < .9999) { const wd = w * Math.sqrt(1 - z * z); return t => t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w - v0) / wd * Math.sin(wd * t)); } if (z < 1.0001) return t => t <= 0 ? 0 : 1 - Math.exp(-w * t) * (1 + (w - v0) * t); const s = Math.sqrt(z * z - 1), a = -w * (z - s), c = -w * (z + s), B = (v0 + a) / (a - c) * -1; return t => { if (t <= 0) return 0; const k2 = (v0 + a) / (c - a), k1 = -1 - k2; return 1 + k1 * Math.exp(a * t) + k2 * Math.exp(c * t); }; };
  // keyframes: [[time, value, ease-into-this-key], ...]
  M.key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return M.lerp(K[i - 1][1], K[i][1], (K[i][2] || M.E.lin)((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };

  // ---------- colour ----------
  // two inks sets, one for daylight paper and one for the dark side. Demos read M.C when they draw and are rebuilt when the theme changes
  const LIGHT = { bg: '#fbfdfa', grid: '#dfe8e4', line: '#9db3b0', ink: '#12303b', mute: '#47636a', hot: '#c8421a', sun: '#d79a00', gold: '#8a5a00', pink: '#b8226a', sky: '#2549b8', mint: '#1c7a4d', lilac: '#6a3db8', teal: '#0e6f77', panel: '#e3ebe7', deep: '#c9d6d1', grey: '#7b9094', pale: '#f6e4ae', red: '#c02a24', on: '#ffffff', tip: '#12303b', tipInk: '#f4faf7' };
  const DARK = { bg: '#102830', grid: '#1d3c46', line: '#4a6e79', ink: '#e9f3f0', mute: '#a5bfc1', hot: '#ff9468', sun: '#ffc53d', gold: '#ffc53d', pink: '#ff8fb9', sky: '#92b4ff', mint: '#74dfa9', lilac: '#c0a4ff', teal: '#5cc9d1', panel: '#1a3a45', deep: '#0a1a20', grey: '#7e999e', pale: '#54481c', red: '#ff8078', on: '#0b1d23', tip: '#e9f3f0', tipInk: '#0b1d23' };
  const C = M.C = { ...LIGHT }; M.dark = false; M.setInk = dark => { M.dark = dark; Object.assign(C, dark ? DARK : LIGHT); };
  M.rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }; M.hex = (r, g, b) => '#' + [r, g, b].map(v => M.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  M.mix = (a, b, t) => { const x = M.rgb(a), y = M.rgb(b); return M.hex(...x.map((v, i) => M.lerp(v, y[i], M.clamp(t)))); }; M.alpha = (h, a) => { const [r, g, b] = M.rgb(h); return `rgba(${r},${g},${b},${a})`; };
  M.lum = h => { const [r, g, b] = M.rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }; M.contrast = (a, b) => { const x = M.lum(a), y = M.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

  // ---------- DOM ----------
  const h = M.h = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k))); return e; };
  M.row = (root, cls = '') => { const r = h('div', { class: 'ctrl ' + cls }); root.append(r); return r; };
  M.btn = (p, label, fn, primary) => { const b = h('button', { type: 'button', class: primary ? 'primary' : '', onclick: fn }, label); p.append(b); return b; };
  M.seg = (p, opts, value, fn, label) => { const el = h('div', { class: 'seg', role: 'group', 'aria-label': label }), api = { el, value }; const B = opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; const b = h('button', { type: 'button', 'aria-pressed': String(v === value) }, l); b.addEventListener('click', () => { api.set(v); fn && fn(v); }); el.append(b); return [v, b]; }); api.set = v => { api.value = v; for (const [bv, b] of B) b.setAttribute('aria-pressed', String(bv === v)); }; p.append(el); return api; };
  M.range = (p, label, min, max, step, value, fn, fmt = v => v) => { const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label }), out = h('output', {}, String(fmt(+value))), el = h('label', { class: 'rng' }, [h('span', {}, label), input, out]), api = { el, input, value: +value }; input.addEventListener('input', () => { api.value = +input.value; out.textContent = fmt(api.value); fn && fn(api.value); }); api.set = v => { input.value = v; api.value = +v; out.textContent = fmt(+v); }; p.append(el); return api; };
  M.tgl = (p, label, on, fn) => { const b = h('button', { type: 'button', class: 'tgl', 'aria-pressed': String(!!on) }, label); b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn && fn(v); }); b.set = v => b.setAttribute('aria-pressed', String(!!v)); p.append(b); return b; };
  M.sel = (p, label, opts, value, fn) => { const s = h('select', { 'aria-label': label }, opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: v === value }, l); })); s.addEventListener('change', () => fn(s.value)); p.append(h('label', { class: 'rng' }, [h('span', {}, label), s])); return s; };
  M.cap = (root, t) => { const p = h('p', { class: 'caption' }, t); root.append(p); p.set = s => { if (p.textContent !== s) p.textContent = s; }; return p; };
  M.say = root => { const p = h('p', { class: 'say', 'aria-live': 'polite' }); root.append(p); p.set = s => { if (p.textContent !== s) p.textContent = s; }; return p; };
  M.stats = (root, items) => { const el = h('div', { class: 'stats' }), c = items.map(([l, v]) => { const b = h('b', {}, v ?? ''); el.append(h('div', {}, [b, h('span', {}, l)])); return b; }); root.append(el); return (i, v, tone) => { if (c[i].textContent !== String(v)) c[i].textContent = v; c[i].dataset.tone = tone || ''; }; };

  // ---------- stage: canvas with pegs on top, HiDPI and resize ----------
  M.stage = (root, o = {}) => {
    const el = h('div', { class: 'stage' }), bar = h('div', { class: 'top' }), box = h('div', { class: 'cel' }), c = h('canvas', { role: 'img', 'aria-label': o.label || 'Interactive drawing' }); box.append(c); el.append(bar, box); root.append(el); if (o.ratio) box.style.aspectRatio = o.ratio; if (o.minH) box.style.minHeight = o.minH + 'px'; if (o.bg) box.style.background = o.bg;
    const x = c.getContext('2d'), s = { el, box, bar, c, x, w: 1, h: 1, k: 1, onresize: null, onptr: null }; let zz = false;
    const fit = () => { if (zz) return; const W = Math.max(1, box.clientWidth), H = Math.max(1, box.clientHeight), d = Math.min(2, devicePixelRatio || 1); s.k = Math.min(1.7, Math.max(o.minK || .5, Math.min(W / (o.refW || 640), H / (o.refH || 400)))); if (W < 520) s.k = Math.max(s.k, W / (o.refS || 400)); s.w = W / s.k; s.h = H / s.k; c.width = Math.round(W * d); c.height = Math.round(H * d); s.px = d * s.k; s.reset(); s.onresize && s.onresize(); s.redraw && s.redraw(); };
    s.reset = () => { x.setTransform(s.px, 0, 0, s.px, 0, 0); x.globalAlpha = 1; }; s.clear = col => { s.reset(); x.globalCompositeOperation = 'source-over'; if (col) { x.fillStyle = col; x.fillRect(0, 0, s.w, s.h); } else x.clearRect(0, 0, s.w, s.h); };
    s.sleep = () => { if (!zz) { zz = true; c.width = c.height = 1; } }; s.wake = () => { if (zz) { zz = false; fit(); } }; s.fit = fit; s.ro = new ResizeObserver(fit); (root._stages || (root._stages = [])).push(s);
    const P = (t, e) => { if (!s.onptr) return; const r = c.getBoundingClientRect(); s.onptr(t, (e.clientX - r.left) / s.k, (e.clientY - r.top) / s.k, e); };
    c.addEventListener('pointerdown', e => { if (s.grab) { try { c.setPointerCapture(e.pointerId); } catch (_) { } } P('down', e); }); c.addEventListener('pointermove', e => P('move', e)); c.addEventListener('pointerup', e => P('up', e)); c.addEventListener('pointercancel', e => P('up', e)); c.addEventListener('pointerleave', e => { if (!s.grab) P('leave', e); });
    s.drag = () => { s.grab = true; c.style.touchAction = 'none'; }; s.dragX = () => { s.grab = true; c.style.touchAction = 'pan-y'; }; // drag(): the drawing takes both directions, dragX(): vertical swipes still scroll the page
    requestAnimationFrame(() => s.ro.observe(box)); { const W = box.clientWidth; if (W) fit(); } return s;
  };

  // ---------- drawing ----------
  M.circ = (c, x, y, r, f, st, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
  M.rect = (c, x, y, w, hh, r, f, st, lw = 2) => { c.beginPath(); c.roundRect(x, y, w, hh, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(hh) / 2))); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
  M.ln = (c, x1, y1, x2, y2, col = C.line, w = 1.5, dash) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  M.poly = (c, P, f, st, lw = 2, close = true) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  M.curve = (c, fn, x, y, w, hh, col, lw = 3, n = 80, a = 0, b = 1) => { c.beginPath(); for (let i = 0; i <= n; i++) { const u = M.lerp(a, b, i / n); c.lineTo(x + u * w, y + hh - fn(u) * hh); } c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
  M.arrow = (c, x1, y1, x2, y2, col = C.mute, w = 2, hd = 8) => { M.ln(c, x1, y1, x2, y2, col, w); const a = Math.atan2(y2 - y1, x2 - x1); M.poly(c, [[x2, y2], [x2 - hd * Math.cos(a - .5), y2 - hd * Math.sin(a - .5)], [x2 - hd * Math.cos(a + .5), y2 - hd * Math.sin(a + .5)]], col); };
  M.font = (c, size, o = {}) => { const { wt = 600, fam = 'Text' } = o; c.font = `${wt} ${Math.max(1, size)}px ${fam},Text,system-ui,sans-serif`; };
  M.txt = (c, s, x, y, o = {}) => { const { size = 13, col = C.ink, al = 'center', base = 'middle', max } = o; M.font(c, size, o); if (max) { const m = c.measureText(s).width; if (m > max) M.font(c, size * max / m, o); } c.fillStyle = col; c.textAlign = al; c.textBaseline = base; c.fillText(s, x, y); return c.measureText(s).width; };
  M.big = (c, s, x, y, size, o = {}) => M.txt(c, s, x, y, { size, fam: 'Display', wt: 800, ...o });
  M.wrapT = (c, s, x, y, w, lh, o = {}) => { M.font(c, o.size || 13, o); let l = '', n = 0; for (const q of s.split(' ')) { if (l && c.measureText(l + q).width > w) { M.txt(c, l.trim(), x, y + n * lh, o); l = ''; n++; } l += q + ' '; } M.txt(c, l.trim(), x, y + n * lh, o); return n + 1; };
  M.at = (c, x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || 1e-4, sy || 1e-4); fn(c); c.restore(); };
  M.clip = (c, x, y, w, hh, fn) => { c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); fn(); c.restore(); };
  M.grid = (c, x, y, w, hh, nx, ny, col = C.grid) => { for (let i = 0; i <= nx; i++) M.ln(c, x + w * i / nx, y, x + w * i / nx, y + hh, col, 1); for (let i = 0; i <= ny; i++) M.ln(c, x, y + hh * i / ny, x + w, y + hh * i / ny, col, 1); };

  // ---------- mounting and the one animation loop ----------
  M.mount = el => {
    const f = F[el.dataset.demo]; if (!f || el._demo) return; let d;
    try { d = f(el) || {}; if (d.d) d = d.d; } catch (e) { console.error('demo ' + el.dataset.demo, e); el.insertAdjacentHTML('beforeend', '<p class="caption">This demo could not start on this device.</p>'); d = {}; }
    d.el = el; d.t = 0; d.visible = true; d.until = 0; el._demo = d; live.add(d); if (d.every) d.run = true; else d.run = !M.still();
    if (d.frame && d.loop) { const st = el._stages && el._stages[0]; if (st) { const b = h('button', { type: 'button', class: 'pill' }); const ui = () => { b.innerHTML = d.run ? '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg><span class="vh">Pause</span>' : '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1v14l12-7z"/></svg><span class="vh">Play</span>'; }; d.setRun = on => { d.run = on; ui(); }; b.addEventListener('click', e => { e.stopPropagation(); d.until = 0; d.setRun(!d.run); }); st.bar.append(b); ui(); } }
    if (d.frame && !d.every) { try { d.frame(1e-4, 0); } catch (e) { console.error(e); } for (const s of el._stages || []) { const old = s.redraw; s.redraw = () => { old && old(); if (!d.run && d.until < performance.now()) try { d.frame(1e-4, d.t); } catch (e) { } }; } const poke = e => { if (e.target.closest && e.target.closest('.pill')) return; d.until = performance.now() + 4000; }; for (const ev of ['pointerdown', 'input', 'click', 'keydown']) el.addEventListener(ev, poke, true); }
  };
  // rebuild demos after a change of theme, currency or personal numbers; the height is held so that the page doesn't jump
  M.remount = test => { for (const d of [...live]) { const el = d.el; if (test && !test(el)) continue; live.delete(d); el.style.minHeight = el.offsetHeight + 'px'; for (const s of el._stages || []) s.ro.disconnect(); el._stages = null; el._demo = null; el.replaceChildren(); if (el._near) M.mount(el); setTimeout(() => { el.style.minHeight = ''; }, 400); } };
  M.start = () => {
    const io = new IntersectionObserver(es => { for (const e of es) { const el = e.target; el._near = e.isIntersecting; if (e.isIntersecting && !el._demo) { setTimeout(() => { if (el._near) M.mount(el); }, 120); continue; } if (!el._demo) continue; el._demo.visible = e.isIntersecting; for (const s of el._stages || []) e.isIntersecting ? s.wake() : s.sleep(); if (!e.isIntersecting && el._demo.hide) el._demo.hide(); } }, { rootMargin: '220px 0px' });
    for (const el of M.$$('[data-demo]')) io.observe(el); let last = performance.now();
    const loop = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; for (const d of live) if (d.visible && d.frame && (d.run || d.until > now) && !document.hidden && !(d.el._stages && d.el._stages[0] && d.el._stages[0].w < 9)) { try { d.t += dt; d.frame(dt, d.t); } catch (e) { console.error('frame ' + d.el.dataset.demo, e); if ((d.bad = (d.bad || 0) + 1) > 20) d.frame = null; } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    if (document.fonts) document.fonts.ready.then(() => { for (const d of live) for (const s of d.el._stages || []) s.redraw && s.redraw(); });
  };
  return M;
})();
