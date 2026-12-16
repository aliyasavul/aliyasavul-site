// New Year lights wound round the amber: a string of little LEDs, like the ones on a tree. The
// amber's shape was rebuilt offline from the stone's 120 depth views: SHAPE holds how far its
// surface is from its long axis at every height and direction, so the string hugs the stone and
// turns with it. Everything is placed in 3D: each LED sticks out of the surface and is seen end on
// or from the side as the stone turns. The light is drawn the way a camera sees it: a hot white
// core, the colour around it, and a soft bloom in two sizes on layers that are blurred and screened
// over the stone, so the amber itself lights up in the LED's colour. The wire is a little tube with
// a shadow under it. The lights on the far side only shine through the amber, softly.
const SHAPE = {"center":[0.05249,-0.0106,-0.02847],"axis":[0.46279,0.88414,0.06421],"e2":[0.88597,-0.46375,0.0],"e3":[-0.02978,-0.05689,0.99794],"y0":-1.1005,"y1":1.03015,"ny":40,"na":48,"scale":0.002539,"r":"g395cGZcVEpCOTApIx8bGBYVFRUUExEPDQsKCwsLDAwNDxETGCI2SVdganN7gYOEjouGf3hwaFtPQz04NTMxLy4tLCwqJiIeGhgWFhYWFxgaHSEoM0NRW2NsdH2Eio2OlpSQioN7cmdaTUU/Ozk5OTs9PT08NzErJyUjISEhIiQnKzA7SFRdZGtzfISMkpWWn52Yk4yEfHFlWE5HQ0A/QEJFSk1NSUI6NDEuLSwsLjA0OEJNV19lbHN8hI2Ump2fp6WgmpOLg3ltYFZPSkdHR0lMUlpfXFNIQTw5ODc4OT1BSFFaYmdtdX2FjJSboaWnr62ooZmRioF2aV5WUU5NTlBUWWJra2NXTklFQ0JDRUlOV2Bna290e4OLk5qhpqqttLGrpZ+YkYqAc2ZeWVZUVVdbYmx1eHJnXVVRTk1OUVZcZGxxdHd7gYiPmKCnrLCztbKtqKOfmpSJfG9mYFxbW15janSAhYF1amJcWVhZW2Bpcnh7fH6Ch4ySmqOrsbW2uLWxrKikoJyShXhuaGRiYmVqcn2Lk5CDdm1nZGNkZ211fIGCg4SHi5CWnaWttLm6vLm1sa2opKCYjYB1bmpoaWxxeYaVn52Rg3pzb25vc3mAhYaHh4qMj5SaoamxuLy9wb66tbCrp6SelIh9dnJvcHN5gY6eqqqfkIZ/enl6foSKjI2NjY6RlJiepa20u8DCxMK+ubOvq6mkm5CEfXh2d3qAipeptritnpKLhoSFio6Sk5OTk5OVmJyhqbC3vMHExcK/u7eysK2qopiMhH99foKJkqCyv8K4qp6WkI+QlJibm5qZmJianJ+kq7K4vsPFxsXCv7u3s7CuqKCUjIaEhIiPmam6x8vFuKuhnJqbn6GhoJ6bmpqdn6Kmq7K5wMXHx8bEwb+8uLSxrKWcko2Li4+WobLCztPOxLWspqSlp6eloZ6bmpyfoaOnrLO6wcXHx8bFw8LAvbm0sKqjmpSRkpaeqrvN2t/az8K4sa+vsK2oop6bm52go6aqr7a8wcXHysnHxsTDv7q0sq6poZuYmZ2ksMPX5evm3M7DvLm5t7KrpaGenqCipKersbe+wsfJysrJx8XEwLu2tbSxqaOfoKStuszf7vLv5trOx8TBvbavqaWioqOlpqmssrm/xMjKysrJxsTDwb26uLm2sKmmp6u0wdTl8fb38eba08/Kw7uzramnpaWmp6qutbzBxcjKysrIxcPCwb+9vL68trCtrbK7ydnm7/X59+/l3tfPxr23sq6sqainp6mvtrzBxcjKy8rIxcTDwsC/wMLBvbe0tLrD0d3l6/L5+vXu5t3UysG6tbKtq6mpqq2xtrzAxMfKy8rIxcTCwcHBw8TFwr67u8HL1t7i5u/3+/ny6uDXzcS9uLOvrKusrrCytrvAxMfKzMvIxcPCwcDBw8XGxsPBwsjR2d3e4uv1/Pz17OLZz8W9uLOuq6utr7GytLi+w8fLzMrHxcPDwsLBw8THyMnIyc/W2tra3eby/P/47+Ta0MjAurKtqamsrrCxs7i9w8fLyMfGxcTDw8PCxMTHyczN0NXZ2tfW2eHv+v/68eXa0cnAubKtqqqrrq+ws7a7wMTIxcbGxsTDwsLCw8TGys7T19rb2NPS1d3q9/378+nd0snBu7Svq6mrrbCys7W6vsLExcXFwr++v8C/v8HFys/V2tza1c/O0Nnl8/v89uve0snAurWwrKmqrbCys7S4vMHDxMTBu7a0t7y+v8HFytDW29zY0cvJzNTg7/n89uve0se+ubWxrKmpq66xsrO1ub7Cwb+5sayrrrO4vL/EyM7S1tjUzcbFyM/b6vX58+fZzcW9t7Kuqqamp6qtr7Gzt7q+uriwqKOhpKqxuL3AxMjLz9HPyMLAw8rX5vL27+TWy8K7s66qp6OioqWoqq6xs7S4sq6mnZmYmqCor7a8wcTFyMvKxL26u8HL2uju6t/UyL61r6uopKGfoKGipKirra+xqKSclI+OkJaepay1u76+v8C8tK6rrLK7ytrk5NzSx721rqqno5+dnJ2eoKOmp6ipoZqRioWEhoyTm6Krsra3t7SupJ6cnaGqtsnY3tnQxr21r6ijnpuZmZmbnJ6ho6Slm5GGf3t7fYKIj5efqK2urKeelY+NjpKaprfH0NDJwry0raWemZWTk5OUlpmcn6GhkYV8dnNxc3d+hY2VnqWnoZiMhIB+f4KKlKW3w8bBvLexqJ+Yk4+NjI2PkZSXmp2ahnpxbGloaW1zeoKKlJubk4d9dXBvcHN5gpGgq62rqqqnoJeQi4mHhoaJjI+RlJWQem5nYl9eYGNnbnZ/ipCNgnVrZWJgYWRocHyIj4+OkJOUkYqFgX9+fn6Ag4eKjY2GbmNcV1VUVVhcYWlzfH96bmNbVlNRUVNYX2lxdXRzdHd6fHp4dnV0dXV1d3uAhIJ6YVhRTUtKS01QVV5ocG5mWlJLRkRDQ0ZJT1RZWVdWV1leZGhramlpaWlpam50eHdtVU1HQ0FAQEFESE9YXVtRRj46NjU0NTY5PT9APTs6Oz1BREpRVllZWltcXV9jZ2Ve"};
const R = Uint8Array.from(atob(SHAPE.r), (c) => c.charCodeAt(0));
const TAU = Math.PI * 2;
const FOCAL = 0.6, DIST = 4.6; // the camera of stone.js
const LIGHT = [-0.55, -0.83]; // where the light comes from, on the screen: the top left

// how far the surface is from the axis; f is 0 at the bottom of the stone and 1 at the top
function radius(f, a) {
  const { ny, na, scale } = SHAPE;
  const y = Math.max(0, Math.min(ny - 1.001, f * ny - 0.5)), x = ((((a / TAU) % 1) + 1) % 1) * na - 0.5;
  const y0 = Math.floor(y), x0 = Math.floor(x), fy = y - y0, fx = x - x0;
  const at = (yy, xx) => R[yy * na + (((xx % na) + na) % na)];
  const lo = at(y0, x0) * (1 - fx) + at(y0, x0 + 1) * fx, hi = at(y0 + 1, x0) * (1 - fx) + at(y0 + 1, x0 + 1) * fx;
  return (lo * (1 - fy) + hi * fy) * scale;
}
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// a point of the string on the stone (as it stands at yaw 0), and which way the surface faces there
function onStone(f, a, lift) {
  const { center: c, axis: u, e2, e3, y0, y1 } = SHAPE;
  const r = radius(f, a) + lift, y = y0 + f * (y1 - y0), ca = Math.cos(a), sa = Math.sin(a);
  return { p: [0, 1, 2].map((i) => c[i] + e2[i] * r * ca + u[i] * y + e3[i] * r * sa), n: [0, 1, 2].map((i) => e2[i] * ca + e3[i] * sa) };
}
const F0 = 0.08, F1 = 0.92, TURNS = 3.5, COUNT = 78;
const turn = (f) => 0.6 + ((f - F0) / (F1 - F0)) * TURNS * TAU;
const WIRE = Array.from({ length: 320 }, (_, i) => { const f = F0 + ((F1 - F0) * i) / 319; return onStone(f, turn(f), 0.008); });
// each LED sticks out of the surface, leaning its own way along and across the wire
const BULBS = Array.from({ length: COUNT }, (_, i) => {
  const f = F0 + ((F1 - F0) * (i + 0.5)) / COUNT, s = onStone(f, turn(f), 0.01), ahead = onStone(f + 0.003, turn(f + 0.003), 0.01);
  const t = norm(add(ahead.p, s.p, -1)), across = cross(s.n, t);
  return { p: s.p, n: s.n, d: norm(add(add(s.n, t, Math.sin(i * 12.9) * 0.6), across, Math.cos(i * 7.3) * 0.6)), c: (i * 7) % 6, ph: (i * 2.39) % TAU, lum: 0.78 + 0.32 * ((Math.sin(i * 91.7) + 1) / 2) };
});
const LOOKS = {
  multi: { leds: ['#ff3355', '#2dff7a', '#3d80ff', '#ffd27a', '#ff55d4', '#a35cff'], wire: ['#173523', 'rgba(170, 225, 175, 0.55)'] },
  warm: { leds: ['#ffd9a0'], wire: ['#4a2f18', 'rgba(235, 185, 125, 0.55)'] },
  gold: { leds: ['#ffc04a'], wire: ['#4a2f18', 'rgba(235, 185, 125, 0.55)'] },
};

// the same turns as stone.js: column-major 3x3
function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; }
function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; }
function mul(a, b) {
  const o = new Array(9);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
  return o;
}
const apply = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const mix = (hex, to, k) => 'rgb(' + [1, 3, 5].map((i, j) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to[j] * k)).join(',') + ')';

// a capsule along x from x0 to x1, r thick
function capsule(c, x0, x1, r) {
  c.beginPath();
  c.arc(x0, 0, r, Math.PI / 2, Math.PI * 1.5);
  c.arc(Math.max(x0, x1), 0, r, -Math.PI / 2, Math.PI / 2);
  c.closePath();
}
const rgba = (hex, a, white = 0) => 'rgba(' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - white) + 255 * white)).join(',') + ',' + a + ')';

export function createLights(glCanvas, { reduce = false } = {}) {
  let on = false, cv = null, ctx = null, wide = null, wctx = null, tight = null, tctx = null;
  let cam = null, raf = 0, W = 0, H = 0, dpr = 1, size = 1.4, spread = 1.2, look = LOOKS.multi, tint = '#ffa040', blurAt = 0;

  // the sharp layer (wire and LEDs) and two bloom layers, drawn at half size: the browser blurs
  // them and screens them over the stone
  function layer(cls) {
    const el = document.createElement('canvas');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function mount() {
    wide = layer('lights-bloom');
    tight = layer('lights-glow');
    cv = layer('lights');
    glCanvas.after(wide, tight, cv);
    wctx = wide.getContext('2d');
    tctx = tight.getContext('2d');
    ctx = cv.getContext('2d');
    window.addEventListener('resize', fit);
    fit();
  }
  function fit() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    for (const el of [wide, tight]) { el.width = Math.round(W / 2); el.height = Math.round(H / 2); }
  }

  // tint: the colour of the stone's glow, which the far lights take on through the amber
  function set(o, glow) {
    on = !!(o && o.on);
    look = LOOKS[o && o.look] || LOOKS.multi;
    size = Math.max(0.5, Math.min(2.5, ((o && o.size) || 140) / 100));
    spread = Math.max(0.5, Math.min(2, ((o && o.glow) || 120) / 100));
    tint = /^#[0-9a-f]{6}$/i.test(glow || '') ? glow : '#ffa040';
    blurAt = 0;
    if (on) { if (!cv) mount(); for (const el of [wide, tight, cv]) el.hidden = false; if (!raf) raf = requestAnimationFrame(frame); }
    else if (cv) for (const el of [wide, tight, cv]) el.hidden = true;
  }

  // the stone's camera, as the site hands it to stone.js
  function view(c) { cam = c; }

  function frame(now) {
    raf = 0;
    if (!on) return;
    if (cam) draw(now / 1000);
    raf = requestAnimationFrame(frame);
  }

  function draw(time) {
    const { yaw, pitch = 0, roll = 0, tilt = 0, dist = DIST, view: v } = cam;
    const lean = tilt ? mul(rotY(yaw), mul(rotX(tilt), rotY(-yaw))) : rotY(0);
    const M = mul(rotZ(roll), mul(rotX(pitch), mul(lean, rotY(yaw))));
    const at = (p) => {
      const q = apply(M, p), k = v[2] / (FOCAL * (dist - q[2]));
      return [W / 2 + (q[0] * k + v[0]) * H, H / 2 - (q[1] * k + v[1]) * H, k * H, q[2]];
    };
    const c = ctx, w = wctx, t = tctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    for (const g of [w, t]) { g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; }
    const bulbs = BULBS.map((b) => ({ b, s: at(b.p), nz: apply(M, b.n)[2], tw: reduce ? 0.95 : 0.9 + 0.1 * Math.sin(time * 1.1 + b.ph) }));
    const unit = Math.max(1, bulbs[0].s[2] * 0.0145 * size);
    // the blur follows the size of the lights on screen
    if (Math.abs(unit - blurAt) / unit > 0.12) {
      blurAt = unit;
      wide.style.filter = 'blur(' + (unit * 2.6 * Math.sqrt(spread)).toFixed(1) + 'px) saturate(1.25)';
      tight.style.filter = 'blur(' + (unit * 0.8).toFixed(1) + 'px)';
    }

    // the far side: light through the amber, in the bloom only
    for (const { b, s: [x, y, px], nz, tw } of bulbs) {
      if (nz > 0) continue;
      const f = smooth(-nz / 0.5) * tw * b.lum, r = Math.max(1.5, px * 0.0145 * size), col = look.leds[b.c % look.leds.length];
      w.fillStyle = rgba(col, Math.min(1, 0.32 * f * spread));
      w.beginPath(); w.arc(x, y, r * 2.4, 0, TAU); w.fill();
      w.fillStyle = rgba(tint, Math.min(1, 0.18 * f * spread));
      w.beginPath(); w.arc(x, y, r * 2.8, 0, TAU); w.fill();
    }

    // the wire on the near side: two thin strands twisted together, each a little tube with a
    // shadow on the stone below it and a glint along its top
    const wire = WIRE.map((wp) => [...at(wp.p), apply(M, wp.n)[2]]);
    const wd = Math.max(0.8, wire[0][2] * 0.0036 * size);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const [style, width, dx, dy] of [['rgba(0, 0, 0, 0.32)', 1.4, 1.1, 1.7], [look.wire[0], 1, 0, 0], [look.wire[1], 0.38, -0.32, -0.42]]) {
      c.strokeStyle = style;
      c.lineWidth = wd * width;
      for (const side of [-1, 1]) {
        c.beginPath();
        let pen = false;
        wire.forEach(([x, y, , , nz], i) => {
          if (nz < 0.06) { pen = false; return; }
          const o = side * Math.sin(i * 1.9) * wd * 0.6, X = x + o + dx * wd, Y = y - o + dy * wd;
          if (pen) c.lineTo(X, Y);
          else { c.moveTo(X, Y); pen = true; }
        });
        c.stroke();
      }
    }

    // the near LEDs, far ones first
    const near = bulbs.filter((q) => q.nz > 0).sort((p, q) => p.s[3] - q.s[3]);
    for (const { b, s: [bx, by, px], nz, tw } of near) {
      const f = smooth(nz / 0.45) * tw, e = f * b.lum, col = look.leds[b.c % look.leds.length];
      const rs = Math.max(1, Math.min(8, px * 0.0145 * size)), [tx, ty] = at(add(b.p, b.d, 0.045 * size)), [nx, ny] = at(add(b.p, b.n, 0.02));
      const gx = bx + (tx - bx) * 0.62, gy = by + (ty - by) * 0.62;
      // the wide bloom: the colour it throws, lying on the surface around it and hanging in the air
      w.save();
      w.translate(bx, by);
      w.rotate(Math.atan2(ny - by, nx - bx));
      w.scale(Math.max(0.35, nz), 1);
      w.fillStyle = rgba(col, Math.min(1, 0.55 * e * spread));
      w.beginPath(); w.arc(0, 0, rs * 3.4, 0, TAU); w.fill();
      w.restore();
      w.fillStyle = rgba(col, Math.min(1, 0.5 * e * spread), 0.15);
      w.beginPath(); w.arc(gx, gy, rs * 2.2, 0, TAU); w.fill();
      // the tight glow round the bulb, whiter at its heart
      t.fillStyle = rgba(col, 0.9 * e, 0.3);
      t.beginPath(); t.arc(gx, gy, rs * 1.25, 0, TAU); t.fill();
      t.fillStyle = rgba(col, 0.8 * e, 0.75);
      t.beginPath(); t.arc(gx, gy, rs * 0.6, 0, TAU); t.fill();
      // the LED: a dark socket, and a clear glass capsule with the light inside it
      const len = Math.hypot(tx - bx, ty - by), ang = Math.atan2(ty - by, tx - bx);
      const lit = Math.sin(ang) * LIGHT[0] - Math.cos(ang) * LIGHT[1] > 0 ? -1 : 1;
      const x0 = len * 0.26, x1 = Math.max(x0, len), r = rs * 0.85, chip = x0 + (x1 - x0) * 0.35;
      c.save();
      c.translate(bx, by);
      c.rotate(ang);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = f;
      const sock = c.createLinearGradient(0, lit * rs, 0, -lit * rs);
      sock.addColorStop(0, '#41704e');
      sock.addColorStop(0.5, '#1a3524');
      sock.addColorStop(1, '#0b170f');
      c.fillStyle = sock;
      capsule(c, 0, len * 0.3, rs * 0.95);
      c.fill();
      // inside the glass: its own light, brightest at the chip and at the dome of the tip, where
      // the lens gathers it; the glass itself is almost clear
      c.save();
      capsule(c, x0, x1, r);
      c.clip();
      c.globalCompositeOperation = 'lighter';
      let g = c.createRadialGradient(chip, 0, 0, chip, 0, r * 2 + (x1 - x0) * 0.7);
      g.addColorStop(0, rgba(col, 0.95 * e, 0.8));
      g.addColorStop(0.18, rgba(col, 0.95 * e, 0.05));
      g.addColorStop(0.6, rgba(col, 0.6 * e));
      g.addColorStop(1, rgba(col, 0.32 * e));
      c.fillStyle = g;
      c.fillRect(x0 - r, -r, x1 - x0 + 2 * r, 2 * r);
      g = c.createRadialGradient(x1, 0, 0, x1, 0, r * 1.15);
      g.addColorStop(0, rgba(col, 0.9 * e, 0.3));
      g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g;
      c.fillRect(x1 - r * 1.2, -r, r * 2.4, 2 * r);
      c.fillStyle = 'rgba(255, 255, 255, ' + (0.95 * e).toFixed(3) + ')';
      c.beginPath(); c.arc(chip, 0, Math.max(0.6, r * 0.28), 0, TAU); c.fill();
      c.restore();
      // the glass catches the light at its edges, most on the lit side, with a long window
      // reflection down that side and a sharp point of light on the dome: glossy, not matte
      c.globalCompositeOperation = 'source-over';
      const rim = c.createLinearGradient(0, lit * r, 0, -lit * r);
      rim.addColorStop(0, 'rgba(255, 255, 255, ' + (0.7 * f).toFixed(3) + ')');
      rim.addColorStop(0.5, rgba(col, 0.2 * f, 0.3));
      rim.addColorStop(1, rgba(col, 0.45 * f, 0.1));
      c.strokeStyle = rim;
      c.lineWidth = Math.max(0.5, r * 0.16);
      capsule(c, x0, x1, r);
      c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, ' + (0.7 * f).toFixed(3) + ')';
      c.lineWidth = Math.max(0.5, r * 0.18);
      c.lineCap = 'round';
      if (x1 - x0 > r * 0.6) {
        c.beginPath();
        c.moveTo(x0 + (x1 - x0) * 0.12, lit * r * 0.52);
        c.lineTo(x1 - r * 0.2, lit * r * 0.52);
        c.stroke();
      }
      c.fillStyle = 'rgba(255, 255, 255, ' + (0.95 * f).toFixed(3) + ')';
      c.beginPath(); c.arc(x1 + r * 0.4, lit * r * 0.38, Math.max(0.5, r * 0.18), 0, TAU); c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  return { set, view };
}
