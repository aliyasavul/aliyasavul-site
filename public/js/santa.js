// Santa now and then flies over the top of the site with his reindeer and drops a present. The
// present lands on the snow beside the stone and holds a discount code. The reindeer and the sleigh
// are drawn apart and follow one smooth path one after another, each bobbing with its own gallop,
// so the team moves like something alive rather than a picture sliding by. Sleigh bells ring while
// he passes, only when the site's sound is on. The team has its own canvas, shown only while it
// flies; the present is a real button, so it can be clicked or reached with the keyboard.
import { DW, DH, DEER, DEER_AT, LW, LH, SLEIGH, SLEIGH_AT, GW, GH, GIFT } from './shoveler.js';

const TAU = Math.PI * 2;
const WORDS = {
  tr: { gift: 'Hediye', copy: 'Kopyala', copied: 'Kopyalandı', write: 'Bana yaz', close: 'Kapat' },
  en: { gift: 'A present', copy: 'Copy', copied: 'Copied', write: 'Get in touch', close: 'Close' },
};
const words = () => WORDS[document.documentElement.lang === 'en' ? 'en' : 'tr'];
const sess = {
  get(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// a sprite as a canvas, k screen pixels for each of its pixels
function paint(px, w, h, k) {
  const c = document.createElement('canvas');
  c.width = w * k;
  c.height = h * k;
  const g = c.getContext('2d');
  px.forEach((col, i) => { if (col) { g.fillStyle = col; g.fillRect((i % w) * k, Math.floor(i / w) * k, k, k); } });
  return c;
}

// Sleigh bells, made once in an offline audio context: a cluster of little bells shaken in a steady
// trot, strong and soft in turn, each shake the rattle of the balls inside and a dozen or more tiny
// bells ringing at once, a little out of tune with each other; a few stray bells ring in between,
// so it never quite stops. The end of the take is folded back onto its start, so it loops without
// a seam.
function ping(ac, t, f, amp, d, pan) {
  const p = ac.createStereoPanner();
  p.pan.value = pan;
  p.connect(ac.destination);
  for (const [m, w] of [[1, 1], [2.76, 0.4], [5.4, 0.15]]) {
    if (f * m > 16000) continue; // nothing too high to hear
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp * w, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d / Math.sqrt(m));
    o.connect(g).connect(p);
    o.start(t);
    o.stop(t + d + 0.05);
  }
}
function shake(ac, t0, amp) {
  const len = Math.ceil(ac.sampleRate * 0.18), nb = ac.createBuffer(1, len, ac.sampleRate), ch = nb.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.03));
  const ns = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(), np = ac.createStereoPanner();
  ns.buffer = nb;
  bp.type = 'bandpass';
  bp.frequency.value = 4800 + Math.random() * 1600;
  bp.Q.value = 0.7;
  ng.gain.value = amp * 0.6;
  np.pan.value = (Math.random() - 0.5) * 0.4;
  ns.connect(bp).connect(ng).connect(np).connect(ac.destination);
  ns.start(t0);
  const n = 12 + Math.floor(Math.random() * 8);
  for (let i = 0; i < n; i++) ping(ac, t0 + Math.random() * 0.045, 2200 + Math.random() * 4200, (amp * (0.3 + Math.random() * 0.6)) / Math.sqrt(n), 0.07 + Math.random() * 0.25, (Math.random() - 0.5) * 0.8);
}
export function renderBells() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const rate = 44100, loop = 4.8, tail = 0.5, off = new OAC(2, Math.ceil(rate * (loop + tail)), rate);
  const beat = [1, 0.5, 0.78, 0.5];
  for (let i = 0; i < 24; i++) shake(off, 0.01 + i * 0.2 + (Math.random() - 0.5) * 0.018, 0.5 * beat[i % 4] * (0.85 + Math.random() * 0.3));
  for (let t = 0; t < loop; t += 0.05) if (Math.random() < 0.35) ping(off, t, 2400 + Math.random() * 3800, 0.03 + Math.random() * 0.04, 0.1 + Math.random() * 0.2, (Math.random() - 0.5) * 0.9);
  return off.startRendering().then((r) => {
    const n = Math.round(rate * loop), out = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate });
    let peak = 0;
    for (let c = 0; c < 2; c++) {
      const src = r.getChannelData(c), dst = out.getChannelData(c);
      for (let i = 0; i < n; i++) dst[i] = src[i] + (i + n < src.length ? src[i + n] : 0);
      for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(dst[i]));
    }
    for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= 0.85 / (peak || 1); }
    return out;
  });
}

// the sleigh bells Ali chose (a 24-second take that loops without a seam); the ones made above are
// only for when the file cannot be loaded
const BELLS = '/assets/sleigh-bells.mp3';
function loadBells(ctx) {
  return fetch(BELLS)
    .then((r) => { if (!r.ok) throw new Error('bells'); return r.arrayBuffer(); })
    .then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)))
    .catch(() => renderBells());
}

// the bells while Santa passes; browsers let sound start only after a click or a key, so the first
// one wakes the audio up
function createBells() {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, buf = null, making = null, src = null, gain = null, pan = null;
  const wake = () => {
    if (!AC) return;
    try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch (e) { /* no sound */ }
    // load the bells now, so they are ready when he comes
    if (!making && ctx) making = loadBells(ctx).then((b) => { buf = b; }).catch(() => {});
  };
  window.addEventListener('pointerdown', wake, { capture: true, passive: true });
  window.addEventListener('keydown', wake, { capture: true });

  function stop(fast) {
    if (!src) return;
    const s = src, g = gain;
    src = null;
    try {
      const t = ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + (fast ? 0.05 : 1.6));
      s.stop(t + (fast ? 0.06 : 1.7));
    } catch (e) { /* already stopped */ }
  }

  return {
    async start(volume) {
      try {
        if (!ctx || ctx.state !== 'running') return; // no click yet: stay quiet
        if (!making) making = loadBells(ctx).then((b) => { buf = b; });
        await making;
        if (!buf) return;
        stop(true);
        src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        gain = ctx.createGain();
        const t = ctx.currentTime;
        // he comes from afar: the bells swell in, and fade as he goes
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume * 0.9, t + 2.4);
        pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        src.connect(gain);
        (pan ? gain.connect(pan) : gain).connect(ctx.destination);
        src.start(0, Math.random() * 3);
      } catch (e) { /* no sound, no harm */ }
    },
    // -1 at the left edge of the screen, 1 at the right: the bells follow him
    pan(v) { try { if (src && pan) pan.pan.setTargetAtTime(clamp(v, -0.85, 0.85), ctx.currentTime, 0.15); } catch (e) { /* ignore */ } },
    stop,
  };
}

export function createSanta({ preview = false, reduce = false, ground = () => 0, soundOn = () => false } = {}) {
  let opt = { on: false, every: 70, code: '', bells: 50 }, say = (v) => (v && v.tr) || '';
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, unit = 2, deer = null, sleigh = null, dust = null;
  let raf = 0, last = 0, wait = 10, fly = null, gift = null, pop = null, dir = 1;
  const bells = createBells();

  function mount() {
    cv = el('canvas', 'santa');
    cv.setAttribute('aria-hidden', 'true');
    cv.hidden = true;
    document.body.append(cv);
    ctx = cv.getContext('2d');
    window.addEventListener('resize', size);
    size();
  }

  function size() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const k = Math.max(1, Math.round((W < 700 ? 1.5 : 2) * dpr));
    unit = k / dpr;
    deer = DEER.map((f) => paint(f, DW, DH, k));
    sleigh = paint(SLEIGH, LW, LH, k);
    // a speck of golden dust
    dust = document.createElement('canvas');
    dust.width = dust.height = 16;
    const g = dust.getContext('2d'), gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, '#fff6d8');
    gr.addColorStop(0.35, '#ffd27a88');
    gr.addColorStop(1, '#ffd27a00');
    g.fillStyle = gr;
    g.fillRect(0, 0, 16, 16);
  }

  // text() turns the panel's two-language texts into the visitor's language
  function set(o, text) {
    opt = { ...opt, ...(o || {}) };
    if (text) say = text;
    opt.on = !!opt.on && (preview || !reduce);
    if (opt.on) { if (!cv) mount(); kick(); }
    else { fly = null; bells.stop(); if (cv) cv.hidden = true; dropGift(null); }
  }

  // the panel's “let Santa fly now”
  function demo() {
    if (!opt.on || !cv) return;
    dropGift(null);
    start(true);
    kick();
  }

  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // somewhere to the left or the right of the stone, never in the middle where it pulls the eye
  function spot() {
    const left = Math.random() < 0.5;
    const [lo, hi] = W < 700 ? (left ? [0.06, 0.22] : [0.78, 0.94]) : left ? [0.14, 0.31] : [0.69, 0.86];
    return W * (lo + Math.random() * (hi - lo));
  }

  function start(always) {
    const give = !gift && (always || preview || !sess.get('ay-gift'));
    fly = {
      dir, x: dir > 0 ? -DW * unit : W + DW * unit, t: 0, sparks: [], spark: 0, drop: give ? spot() : null,
      // the path: in a little low, up over the middle, gliding down on the far side, in long slow waves
      margin: (LW + 2 * DW) * unit, y0: clamp(H * 0.2, 110, 200), rise: 20 + Math.random() * 28,
      swoop: 7 + Math.random() * 8, wave: 520 + Math.random() * 320, ph: Math.random() * TAU,
      speed: clamp(W / 15, 60, 110), gait: [Math.random(), Math.random() + 0.5],
    };
    dir = -dir;
    cv.hidden = false;
    if (opt.bells > 0 && (always || soundOn())) bells.start(opt.bells / 100);
  }

  const pathY = (f, x) => {
    const u = clamp((x + f.margin) / (W + 2 * f.margin), 0, 1);
    return f.y0 - f.rise * Math.sin(Math.PI * u) + f.swoop * Math.sin((x / f.wave) * TAU + f.ph);
  };

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!opt.on) return;
    if (fly) step(dt);
    else if ((wait -= dt) <= 0) { wait = opt.every; start(false); }
    if (gift) fall(dt);
    raf = requestAnimationFrame(frame);
  }

  function step(dt) {
    const f = fly;
    f.t += dt;
    f.x += f.dir * f.speed * (0.9 + 0.1 * Math.sin(f.t * 0.7 + f.ph)) * dt;
    // the lead reindeer, the second one behind it and the sleigh, each on the same path, tipped
    // with it; the reindeer bob with their own gallops, the sleigh rocks gently
    const xs = [f.x, f.x - f.dir * 28 * unit, f.x - f.dir * 69 * unit];
    const parts = xs.map((x, i) => {
      const isDeer = i < 2, wave = isDeer ? Math.sin(((f.t + f.gait[i]) * TAU) / 0.62) : Math.sin(f.t * 2.1);
      const slope = (pathY(f, x + 2) - pathY(f, x - 2)) / 4;
      return {
        x, y: pathY(f, x) + wave * (isDeer ? 1.4 : 0.9) * unit, a: clamp(Math.atan(slope) * 0.8 + (isDeer ? 0 : wave * 0.015), -0.22, 0.22),
        img: isDeer ? deer[wave > 0 ? 0 : 1] : sleigh, mid: isDeer ? DEER_AT.mid : SLEIGH_AT.mid,
      };
    });
    const [lead, second, sled] = parts;
    // a point of a part's picture, on the screen
    const at = (p, [ax, ay]) => {
      const lx = (ax - p.mid[0]) * unit * f.dir, ly = (ay - p.mid[1]) * unit, c = Math.cos(p.a), s = Math.sin(p.a);
      return [p.x + lx * c - ly * s, p.y + lx * s + ly * c];
    };
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // golden dust from the back of the sleigh
    if ((f.spark += dt) > 0.05) {
      f.spark = 0;
      const [bx, by] = at(sled, SLEIGH_AT.back);
      f.sparks.push({ x: bx, y: by, vx: -f.dir * (10 + Math.random() * 20), vy: 6 + Math.random() * 14, t: 0, life: 0.9 + Math.random() * 0.8, r: 1.5 + Math.random() * 2.5 });
    }
    c.globalCompositeOperation = 'lighter';
    for (const s of f.sparks) {
      s.t += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const a = Math.max(0, 1 - s.t / s.life), r = s.r * (0.6 + a * 0.4);
      c.globalAlpha = a * 0.8;
      c.drawImage(dust, s.x - r * 2, s.y - r * 2, r * 4, r * 4);
    }
    f.sparks = f.sparks.filter((s) => s.t < s.life);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    const draw = (p) => {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.a);
      if (f.dir < 0) c.scale(-1, 1);
      c.drawImage(p.img, -p.mid[0] * unit, -p.mid[1] * unit, p.img.width / dpr, p.img.height / dpr);
      c.restore();
    };
    draw(sled);
    // the traces between them, hanging a little
    c.strokeStyle = '#2a1a12';
    c.lineWidth = Math.max(1, unit * 0.8);
    for (const [p0, p1] of [[at(sled, SLEIGH_AT.hook), at(second, DEER_AT.strap)], [at(second, DEER_AT.chest), at(lead, DEER_AT.strap)]]) {
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 3 * unit, p1[0], p1[1]);
      c.stroke();
    }
    draw(second);
    draw(lead);
    bells.pan((second.x / W) * 2 - 1);
    // the present falls from the sleigh
    if (f.drop != null && (f.dir > 0 ? sled.x >= f.drop : sled.x <= f.drop)) {
      f.drop = null;
      dropGift({ x: sled.x - GW, y: sled.y, vx: f.dir * f.speed * 0.2 });
    }
    if (f.dir > 0 ? sled.x - (LW / 2) * unit > W : sled.x + (LW / 2) * unit < 0) { fly = null; cv.hidden = true; bells.stop(); }
  }

  function dropGift(at) {
    if (gift) { gift.el.remove(); gift = null; }
    if (!at) return;
    const b = el('button', 'gift');
    b.type = 'button';
    b.setAttribute('aria-label', words().gift);
    b.append(paint(GIFT, GW, GH, Math.max(2, Math.round(2 * dpr))));
    b.addEventListener('click', open);
    document.body.append(b);
    gift = { el: b, ...at, vy: -40, t: 0, landed: false };
    place();
  }

  // it falls, bounces once and then sits on the snow, which rises and gets cleared under it
  function fall(dt) {
    const g = gift, s = GW * 2, floor = H - ground(g.x + s / 2) - s;
    if (!g.landed) {
      g.t += dt;
      g.vy += 520 * dt;
      g.vx *= 1 - Math.min(1, 1.6 * dt);
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.y >= floor) {
        g.y = floor;
        if (g.vy > 150) g.vy *= -0.3;
        else g.landed = true;
      }
    } else {
      g.y += (floor - g.y) * Math.min(1, dt * 8);
    }
    g.x = clamp(g.x, 8, W - s - 8);
    place();
  }

  function place() {
    const g = gift;
    g.el.style.transform = 'translate(' + g.x.toFixed(1) + 'px,' + g.y.toFixed(1) + 'px)' + (g.landed ? '' : ' rotate(' + (Math.sin(g.t * 9) * 12).toFixed(1) + 'deg)');
  }

  function open() {
    dropGift(null);
    if (!preview) sess.set('ay-gift', '1');
    const w = words();
    if (!pop) {
      pop = el('div', 'gift-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-modal', 'true');
      document.body.append(pop);
      pop.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('.gift-copy');
        if (copyBtn) { copy(copyBtn); return; }
        if (e.target === pop || e.target.closest('.gift-x, .gift-go')) pop.classList.remove('on');
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop.classList.contains('on')) pop.classList.remove('on'); });
    }
    const card = el('div', 'gift-card');
    const x = el('button', 'gift-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', w.close);
    const title = el('p', 'gift-t', say(opt.title));
    title.id = 'giftTitle';
    pop.setAttribute('aria-labelledby', 'giftTitle');
    const code = el('div', 'gift-c');
    const copyBtn = el('button', 'gift-copy', w.copy);
    copyBtn.type = 'button';
    code.append(el('code', '', opt.code), copyBtn);
    const go = el('button', 'gift-go', w.write);
    go.type = 'button';
    go.dataset.go = 'contact';
    card.append(x, paint(GIFT, GW, GH, 4), title, el('p', 'gift-s', say(opt.text)), code, go);
    pop.replaceChildren(card);
    pop.classList.add('on');
    copyBtn.focus();
  }

  function copy(btn) {
    const done = () => { btn.textContent = words().copied; };
    try { navigator.clipboard.writeText(opt.code).then(done, () => {}); } catch (e) { /* the code is on screen to copy by hand */ }
  }

  return { set, demo };
}
