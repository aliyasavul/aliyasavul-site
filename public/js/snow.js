// The New Year snow: flakes over the whole site from the start screen on, a drift that builds up
// along the bottom, and every so often a little pixel shoveler who clears it away. It is all one
// canvas that lets every click through; the corner buttons stay in front of it.
import { FW, FH, AX, FRAMES, BLADE, lookColor } from './shoveler.js';

const BW = 3; // width of one column of the drift, in CSS pixels
const rand = (a, b) => a + Math.random() * (b - a);

export function createSnow({ preview = false, reduce = false } = {}) {
  let opt = { on: false, amount: 50, size: 100, speed: 100, pile: true, depth: 28, shovel: true, every: 40, look: 'color' };
  let accent = '';
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, kdev = 2, unit = 2;
  let flakes = [], pile = new Float32Array(0), cap = new Float32Array(0), grow = new Float32Array(0), bits = [];
  let raf = 0, last = 0, fade = 0, since = 0, man = null, dir = 1, sheet = null;

  function mount() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.className = 'snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);
    ctx = cv.getContext('2d');
    window.addEventListener('resize', resize);
    resize();
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    // his pixels stay sharp: each one is a whole number of screen pixels
    kdev = Math.max(1, Math.round((w < 700 ? 1.5 : 2) * dpr));
    unit = kdev / dpr;
    // the drift keeps its shape when the window changes size
    const n = Math.ceil(w / BW) + 1, old = pile;
    pile = new Float32Array(n);
    for (let i = 0; i < n; i++) pile[i] = old.length ? old[Math.min(old.length - 1, Math.floor((i * old.length) / n))] : 0;
    // and its top is a little wavy when it is full
    cap = new Float32Array(n);
    const ph = Math.random() * 10;
    for (let i = 0; i < n; i++) cap[i] = 0.84 + 0.1 * Math.sin(i * 0.09 + ph) + 0.06 * Math.sin(i * 0.031 + ph * 2);
    // it rises a little faster in some places than in others
    grow = new Float32Array(n);
    for (let i = 0; i < n; i++) grow[i] = 1 + 0.25 * Math.sin(i * 0.05 + ph * 3) + 0.1 * Math.sin(i * 0.17 + ph * 5);
    W = w;
    H = h;
    fit();
  }

  function flake(anywhere) {
    const z = Math.random() ** 1.7; // most flakes are small and far away
    const r = ((0.7 + z * 2.1) * opt.size) / 100;
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -r - Math.random() * 30, r, z,
      vy: ((18 + z * 42 + Math.random() * 10) * opt.speed) / 100,
      sw: 4 + Math.random() * 12, f: 0.4 + Math.random() * 0.8, p: Math.random() * 6.3, a: 0.35 + z * 0.55,
    };
  }

  // as many flakes as the density asks for, fewer on a small screen
  function fit() {
    if (!cv || !opt.on) return;
    const area = Math.min(2, (W * H) / (1440 * 900));
    const want = Math.round((opt.amount / 100) * 170 * (0.35 + 0.65 * area));
    while (flakes.length < want) flakes.push(flake(fade === 0));
    if (flakes.length > want) flakes.length = want;
  }

  function set(o, accentColor) {
    const prev = opt;
    opt = { ...opt, ...(o || {}) };
    opt.on = !!opt.on && (preview || !reduce);
    // a new size or speed shows at once, not only on the next flakes
    if (prev.size !== opt.size || prev.speed !== opt.speed) {
      for (const f of flakes) { f.r *= opt.size / prev.size; f.vy *= opt.speed / prev.speed; }
    }
    if (prev.look !== opt.look || accentColor !== accent) { accent = accentColor; sheet = null; }
    if (opt.on) { mount(); fit(); }
    if (opt.on || cv) kick();
    // the buttons along the bottom move up and stand on the drift
    document.documentElement.style.setProperty('--snow-h', (opt.on && opt.pile ? opt.depth : 0) + 'px');
  }

  // the panel's “show the shoveler now”: a full drift and him on his way
  function demo() {
    if (!opt.on || !opt.pile || !cv) return;
    for (let i = 0; i < pile.length; i++) pile[i] = Math.max(pile[i], cap[i] * opt.depth * 0.9);
    if (!man) startMan();
    kick();
  }

  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    fade = opt.on ? Math.min(1, fade + dt / 1.2) : Math.max(0, fade - dt / 1.5);
    if (fade === 0 && !opt.on) { stop(); return; }
    step(dt, now / 1000);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    flakes = [];
    bits = [];
    man = null;
    since = 0;
    pile.fill(0);
    if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  function step(dt, t) {
    const D = opt.pile ? opt.depth : 0;
    const wind = Math.sin(t * 0.13) * 9 + Math.sin(t * 0.041) * 6;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.x += (wind * (0.4 + f.z) + Math.cos(t * f.f + f.p) * f.sw * f.f) * dt;
      if (f.x < -10) f.x += W + 20;
      else if (f.x > W + 10) f.x -= W + 20;
      const i = Math.floor(f.x / BW);
      const top = H - (D && i >= 0 && i < pile.length ? pile[i] : 0);
      if (f.y < top - f.r * 0.5) continue;
      if (opt.on) Object.assign(f, flake(false));
      else f.dead = true;
    }
    if (!opt.on) flakes = flakes.filter((f) => !f.dead);
    if (D && opt.on && fade >= 1) {
      // the drift rises evenly while it snows and is about full when the shoveler is due
      const rate = ((D * 0.9) / (opt.shovel ? opt.every : 60)) * dt;
      for (let i = 0; i < pile.length; i++) {
        const top = cap[i] * D;
        if (pile[i] < top) pile[i] = Math.min(top, pile[i] + rate * grow[i]);
      }
    }
    if (D) {
      // snow slides down where the drift gets too steep, but not through the shoveler's blade
      const wall = man ? Math.floor(tipX() / BW) : -9, lim = BW * 0.45;
      for (let i = 0; i < pile.length - 1; i++) {
        if (i === wall || i === wall - 1) continue;
        const d = pile[i] - pile[i + 1];
        if (d > lim) { const m = (d - lim) * 0.3; pile[i] -= m; pile[i + 1] += m; }
        else if (d < -lim) { const m = (-d - lim) * 0.3; pile[i] += m; pile[i + 1] -= m; }
      }
    } else {
      for (let i = 0; i < pile.length; i++) pile[i] = Math.max(0, pile[i] - dt * 25);
    }
    // the shoveler comes when it is time and there is something to clear
    if (man) moveMan(dt);
    else if (opt.on && D && opt.shovel) {
      since += dt;
      if (since >= opt.every && avg() > D * 0.2) startMan();
    }
    for (const b of bits) { b.t += dt; b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    if (bits.length) bits = bits.filter((b) => b.t < b.life);
  }

  function avg() {
    let s = 0;
    for (const v of pile) s += v;
    return pile.length ? s / pile.length : 0;
  }

  const reach = () => (FW - AX) * unit; // from his feet to the front of the blade
  const tipX = () => man.x + man.dir * reach();

  function startMan() {
    man = {
      dir, x: dir > 0 ? -reach() : W + reach(), state: 'push', t: 0, walk: 0, pushed: 0, carry: 0, thrown: false,
      speed: Math.max(45, Math.min(100, W / 16)), stride: Math.max(50, Math.min(130, W / 9)),
    };
    dir = -dir;
  }

  function moveMan(dt) {
    if (man.state === 'push') {
      const a = tipX();
      man.x += man.dir * man.speed * dt;
      man.walk += dt;
      man.pushed += man.speed * dt;
      man.carry += clear(a, tipX());
      if (man.pushed >= man.stride) {
        man.pushed = 0;
        if (man.carry > BW * opt.depth) { man.state = 'lift'; man.t = 0; man.thrown = false; }
      }
    } else {
      man.t += dt;
      if (!man.thrown && man.t > 0.14) { toss(); man.thrown = true; }
      if (man.t > 0.45) man.state = 'push';
    }
    const back = man.x - man.dir * AX * unit;
    if (man.dir > 0 ? back > W : back < 0) { man = null; since = 0; }
  }

  // the blade takes the snow between where it was and where it is now
  function clear(a, b) {
    const lo = Math.max(0, Math.floor(Math.min(a, b) / BW)), hi = Math.min(pile.length - 1, Math.floor(Math.max(a, b) / BW));
    let got = 0;
    for (let i = lo; i <= hi; i++) { got += pile[i]; pile[i] = 0; }
    return got * BW;
  }

  // the snow flies off the blade in soft flakes, like the rest of the snow
  function toss() {
    const n = Math.max(6, Math.min(22, Math.round(man.carry / (BW * opt.depth * 2))));
    const x0 = man.x + man.dir * (BLADE.lift[0] - AX) * unit, y0 = H - (FH - BLADE.lift[1]) * unit;
    for (let k = 0; k < n; k++) {
      bits.push({ x: x0 + rand(-4, 4), y: y0 + rand(-3, 1), vx: man.dir * rand(-10, 90), vy: -rand(110, 230), r: rand(1.2, 2.8), t: 0, life: rand(0.6, 1.1) });
    }
    man.carry = 0;
  }

  function sprites() {
    if (sheet) return sheet;
    sheet = {};
    for (const [name, px] of Object.entries(FRAMES)) {
      const el = document.createElement('canvas');
      el.width = FW;
      el.height = FH;
      const g = el.getContext('2d');
      px.forEach((col, i) => {
        if (!col) return;
        g.fillStyle = lookColor(col, opt.look, accent);
        g.fillRect(i % FW, Math.floor(i / FW), 1, 1);
      });
      sheet[name] = el;
    }
    return sheet;
  }

  function draw() {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#fff';
    for (const f of flakes) {
      c.globalAlpha = fade * f.a;
      c.beginPath();
      c.arc(f.x, f.y, f.r, 0, 6.2832);
      c.fill();
    }
    if (pile.some((v) => v > 0.3)) {
      const g = c.createLinearGradient(0, H - opt.depth, 0, H);
      g.addColorStop(0, '#f2f5f9');
      g.addColorStop(1, '#c9d2de');
      c.globalAlpha = fade * 0.95;
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, H);
      for (let i = 0; i < pile.length; i++) c.lineTo(i * BW + BW / 2, H - pile[i]);
      c.lineTo(W, H);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = fade;
    if (man) drawMan();
    if (bits.length) {
      c.fillStyle = '#f4f7fb';
      for (const b of bits) {
        c.globalAlpha = fade * Math.max(0, 1 - b.t / b.life);
        c.beginPath();
        c.arc(b.x, b.y, b.r, 0, 6.2832);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  function drawMan() {
    const c = ctx, k = kdev, sh = sprites(), lift = man.state === 'lift';
    const img = lift ? sh.lift : Math.floor(man.walk / 0.18) % 2 ? sh.pushB : sh.pushA;
    c.save();
    c.setTransform(1, 0, 0, 1, Math.round(man.x * dpr), Math.round(H * dpr) - FH * k);
    if (man.dir < 0) c.scale(-1, 1);
    c.imageSmoothingEnabled = false;
    c.drawImage(img, -AX * k, 0, FW * k, FH * k);
    // the snow he has scooped up: soft, like the rest of the snow
    const lv = man.carry <= 0 ? 0 : Math.min(3, 1 + man.carry / (BW * opt.depth * 12));
    if (lv) {
      const [bx, by, deg] = BLADE[lift ? 'lift' : 'push'];
      c.translate((bx - AX) * k, by * k);
      c.rotate((deg * Math.PI) / 180);
      c.fillStyle = '#f4f7fb';
      c.beginPath();
      c.ellipse(0, 0, (1.8 + lv * 1.1) * k, (0.9 + lv * 0.9) * k, 0, Math.PI, 0);
      c.fill();
    }
    c.restore();
  }

  // how high the drift is at x, for Santa's present that lands on it
  function groundAt(x) {
    if (!opt.on || !opt.pile || !pile.length) return 0;
    return pile[Math.max(0, Math.min(pile.length - 1, Math.floor(x / BW)))] * fade;
  }

  return { set, demo, groundAt };
}
