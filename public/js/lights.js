// New Year lights wound round the amber. Its shape was rebuilt offline from the stone's 120 depth
// views: SHAPE holds how far the surface is from its long axis at every height and direction, so
// the string hugs the stone and turns with it. Bulbs on the far side glow faintly through it.
const SHAPE = {"center":[0.05249,-0.0106,-0.02847],"axis":[0.46279,0.88414,0.06421],"e2":[0.88597,-0.46375,0.0],"e3":[-0.02978,-0.05689,0.99794],"y0":-1.1005,"y1":1.03015,"ny":40,"na":48,"scale":0.002539,"r":"g395cGZcVEpCOTApIx8bGBYVFRUUExEPDQsKCwsLDAwNDxETGCI2SVdganN7gYOEjouGf3hwaFtPQz04NTMxLy4tLCwqJiIeGhgWFhYWFxgaHSEoM0NRW2NsdH2Eio2OlpSQioN7cmdaTUU/Ozk5OTs9PT08NzErJyUjISEhIiQnKzA7SFRdZGtzfISMkpWWn52Yk4yEfHFlWE5HQ0A/QEJFSk1NSUI6NDEuLSwsLjA0OEJNV19lbHN8hI2Ump2fp6WgmpOLg3ltYFZPSkdHR0lMUlpfXFNIQTw5ODc4OT1BSFFaYmdtdX2FjJSboaWnr62ooZmRioF2aV5WUU5NTlBUWWJra2NXTklFQ0JDRUlOV2Bna290e4OLk5qhpqqttLGrpZ+YkYqAc2ZeWVZUVVdbYmx1eHJnXVVRTk1OUVZcZGxxdHd7gYiPmKCnrLCztbKtqKOfmpSJfG9mYFxbW15janSAhYF1amJcWVhZW2Bpcnh7fH6Ch4ySmqOrsbW2uLWxrKikoJyShXhuaGRiYmVqcn2Lk5CDdm1nZGNkZ211fIGCg4SHi5CWnaWttLm6vLm1sa2opKCYjYB1bmpoaWxxeYaVn52Rg3pzb25vc3mAhYaHh4qMj5SaoamxuLy9wb66tbCrp6SelIh9dnJvcHN5gY6eqqqfkIZ/enl6foSKjI2NjY6RlJiepa20u8DCxMK+ubOvq6mkm5CEfXh2d3qAipeptritnpKLhoSFio6Sk5OTk5OVmJyhqbC3vMHExcK/u7eysK2qopiMhH99foKJkqCyv8K4qp6WkI+QlJibm5qZmJianJ+kq7K4vsPFxsXCv7u3s7CuqKCUjIaEhIiPmam6x8vFuKuhnJqbn6GhoJ6bmpqdn6Kmq7K5wMXHx8bEwb+8uLSxrKWcko2Li4+WobLCztPOxLWspqSlp6eloZ6bmpyfoaOnrLO6wcXHx8bFw8LAvbm0sKqjmpSRkpaeqrvN2t/az8K4sa+vsK2oop6bm52go6aqr7a8wcXHysnHxsTDv7q0sq6poZuYmZ2ksMPX5evm3M7DvLm5t7KrpaGenqCipKersbe+wsfJysrJx8XEwLu2tbSxqaOfoKStuszf7vLv5trOx8TBvbavqaWioqOlpqmssrm/xMjKysrJxsTDwb26uLm2sKmmp6u0wdTl8fb38eba08/Kw7uzramnpaWmp6qutbzBxcjKysrIxcPCwb+9vL68trCtrbK7ydnm7/X59+/l3tfPxr23sq6sqainp6mvtrzBxcjKy8rIxcTDwsC/wMLBvbe0tLrD0d3l6/L5+vXu5t3UysG6tbKtq6mpqq2xtrzAxMfKy8rIxcTCwcHBw8TFwr67u8HL1t7i5u/3+/ny6uDXzcS9uLOvrKusrrCytrvAxMfKzMvIxcPCwcDBw8XGxsPBwsjR2d3e4uv1/Pz17OLZz8W9uLOuq6utr7GytLi+w8fLzMrHxcPDwsLBw8THyMnIyc/W2tra3eby/P/47+Ta0MjAurKtqamsrrCxs7i9w8fLyMfGxcTDw8PCxMTHyczN0NXZ2tfW2eHv+v/68eXa0cnAubKtqqqrrq+ws7a7wMTIxcbGxsTDwsLCw8TGys7T19rb2NPS1d3q9/378+nd0snBu7Svq6mrrbCys7W6vsLExcXFwr++v8C/v8HFys/V2tza1c/O0Nnl8/v89uve0snAurWwrKmqrbCys7S4vMHDxMTBu7a0t7y+v8HFytDW29zY0cvJzNTg7/n89uve0se+ubWxrKmpq66xsrO1ub7Cwb+5sayrrrO4vL/EyM7S1tjUzcbFyM/b6vX58+fZzcW9t7Kuqqamp6qtr7Gzt7q+uriwqKOhpKqxuL3AxMjLz9HPyMLAw8rX5vL27+TWy8K7s66qp6OioqWoqq6xs7S4sq6mnZmYmqCor7a8wcTFyMvKxL26u8HL2uju6t/UyL61r6uopKGfoKGipKirra+xqKSclI+OkJaepay1u76+v8C8tK6rrLK7ytrk5NzSx721rqqno5+dnJ2eoKOmp6ipoZqRioWEhoyTm6Krsra3t7SupJ6cnaGqtsnY3tnQxr21r6ijnpuZmZmbnJ6ho6Slm5GGf3t7fYKIj5efqK2urKeelY+NjpKaprfH0NDJwry0raWemZWTk5OUlpmcn6GhkYV8dnNxc3d+hY2VnqWnoZiMhIB+f4KKlKW3w8bBvLexqJ+Yk4+NjI2PkZSXmp2ahnpxbGloaW1zeoKKlJubk4d9dXBvcHN5gpGgq62rqqqnoJeQi4mHhoaJjI+RlJWQem5nYl9eYGNnbnZ/ipCNgnVrZWJgYWRocHyIj4+OkJOUkYqFgX9+fn6Ag4eKjY2GbmNcV1VUVVhcYWlzfH96bmNbVlNRUVNYX2lxdXRzdHd6fHp4dnV0dXV1d3uAhIJ6YVhRTUtKS01QVV5ocG5mWlJLRkRDQ0ZJT1RZWVdWV1leZGhramlpaWlpam50eHdtVU1HQ0FAQEFESE9YXVtRRj46NjU0NTY5PT9APTs6Oz1BREpRVllZWltcXV9jZ2Ve"};
const R = Uint8Array.from(atob(SHAPE.r), (c) => c.charCodeAt(0));
const TAU = Math.PI * 2;
const FOCAL = 0.6, DIST = 4.6; // the camera of stone.js

// how far the surface is from the axis; f is 0 at the bottom of the stone and 1 at the top
function radius(f, a) {
  const { ny, na, scale } = SHAPE;
  const y = Math.max(0, Math.min(ny - 1.001, f * ny - 0.5)), x = ((((a / TAU) % 1) + 1) % 1) * na - 0.5;
  const y0 = Math.floor(y), x0 = Math.floor(x), fy = y - y0, fx = x - x0;
  const at = (yy, xx) => R[yy * na + (((xx % na) + na) % na)];
  const lo = at(y0, x0) * (1 - fx) + at(y0, x0 + 1) * fx, hi = at(y0 + 1, x0) * (1 - fx) + at(y0 + 1, x0 + 1) * fx;
  return (lo * (1 - fy) + hi * fy) * scale;
}

// a point of the string on the stone (as it stands at yaw 0), and which way the surface faces there
function onStone(f, a, lift) {
  const { center: c, axis: u, e2, e3, y0, y1 } = SHAPE;
  const r = radius(f, a) + lift, y = y0 + f * (y1 - y0), ca = Math.cos(a), sa = Math.sin(a);
  return { p: [0, 1, 2].map((i) => c[i] + e2[i] * r * ca + u[i] * y + e3[i] * r * sa), n: [0, 1, 2].map((i) => e2[i] * ca + e3[i] * sa) };
}
const F0 = 0.08, F1 = 0.92, TURNS = 3.5;
const turn = (f) => 0.6 + ((f - F0) / (F1 - F0)) * TURNS * TAU;
const WIRE = Array.from({ length: 300 }, (_, i) => { const f = F0 + ((F1 - F0) * i) / 299; return onStone(f, turn(f), 0.012); });
const BULBS = Array.from({ length: 84 }, (_, i) => { const f = F0 + ((F1 - F0) * (i + 0.5)) / 84; return { ...onStone(f, turn(f), 0.01), c: i % 4, ph: (i * 2.39) % TAU }; });
// warm fairy lights by default; the coloured ones are soft, so they still sit well in the amber
const LOOKS = { warm: ['#ffe0ad'], gold: ['#ffc45c'], multi: ['#ff9c8a', '#a8eab2', '#ffe28e', '#a9cdff'] };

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

// a soft round light, drawn once for every colour, and the wider glow it throws on the amber
function glow(color, core) {
  const n = 64, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  if (core) {
    gr.addColorStop(0, '#fff8ec');
    gr.addColorStop(0.2, color);
    gr.addColorStop(0.5, color + '55');
  } else {
    gr.addColorStop(0, color + 'aa');
    gr.addColorStop(0.45, color + '33');
  }
  gr.addColorStop(1, color + '00');
  g.fillStyle = gr;
  g.fillRect(0, 0, n, n);
  return c;
}
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// an uneven, gentle twinkle, different for every bulb
const flicker = (t, ph) => 0.7 + 0.18 * Math.sin(t * 1.6 + ph) + 0.12 * Math.sin(t * 4.1 + ph * 2.3);

export function createLights(glCanvas, { reduce = false } = {}) {
  let on = false, cv = null, ctx = null, cam = null, raf = 0, W = 0, H = 0, dpr = 1, sprites = [], halo = null;

  function mount() {
    cv = document.createElement('canvas');
    cv.className = 'lights';
    cv.setAttribute('aria-hidden', 'true');
    glCanvas.after(cv);
    ctx = cv.getContext('2d');
    window.addEventListener('resize', size);
    size();
  }

  function size() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }

  // tint: the colour of the stone's glow, which the lights take on through the amber
  function set(o, tint) {
    on = !!(o && o.on);
    sprites = (LOOKS[o && o.look] || LOOKS.warm).map((c) => glow(c, true));
    halo = glow(/^#[0-9a-f]{6}$/i.test(tint || '') ? tint : '#ffa040', false);
    if (on) { if (!cv) mount(); cv.hidden = false; if (!raf) raf = requestAnimationFrame(frame); }
    else if (cv) cv.hidden = true;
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
    const c = ctx, { yaw, pitch = 0, roll = 0, tilt = 0, dist = DIST, view: v } = cam;
    const lean = tilt ? mul(rotY(yaw), mul(rotX(tilt), rotY(-yaw))) : rotY(0);
    const M = mul(rotZ(roll), mul(rotX(pitch), mul(lean, rotY(yaw))));
    const at = (pt) => {
      const q = apply(M, pt.p), k = v[2] / (FOCAL * (dist - q[2]));
      return { x: W / 2 + (q[0] * k + v[0]) * H, y: H / 2 - (q[1] * k + v[1]) * H, px: k * H, nz: apply(M, pt.n)[2] };
    };
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // a fine copper wire, only where it runs over the near side
    const wire = WIRE.map(at);
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = Math.max(0.6, wire[0].px * 0.003);
    c.strokeStyle = 'rgba(140, 88, 46, 0.4)';
    c.beginPath();
    let pen = false;
    for (const w of wire) {
      if (w.nz < 0.1) { pen = false; continue; }
      if (pen) c.lineTo(w.x, w.y);
      else { c.moveTo(w.x, w.y); pen = true; }
    }
    c.stroke();
    // the lights are added to what is under them, so they glow in the amber instead of sitting on it;
    // near the edges they fade out rather than float off the stone, and the ones behind it only
    // shine through, softly and tinted
    c.globalCompositeOperation = 'lighter';
    for (const b of BULBS) {
      const q = at(b), tw = reduce ? 0.85 : flicker(time, b.ph), r = Math.max(1.6, Math.min(10, q.px * 0.028));
      if (q.nz > 0) {
        const f = smooth(q.nz / 0.5) * tw;
        c.globalAlpha = 0.3 * f;
        c.drawImage(halo, q.x - r * 3.4, q.y - r * 3.4, r * 6.8, r * 6.8);
        c.globalAlpha = 0.9 * f;
        c.drawImage(sprites[b.c % sprites.length], q.x - r, q.y - r, r * 2, r * 2);
      } else {
        c.globalAlpha = 0.34 * smooth(-q.nz / 0.5) * tw;
        c.drawImage(halo, q.x - r * 2.8, q.y - r * 2.8, r * 5.6, r * 5.6);
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  return { set, view };
}
