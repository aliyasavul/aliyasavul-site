// The shoveler of the snow mode: a little pixel Ali in the spirit of Stardew Valley and Pokémon
// sprites. Long curly hair with red ends, round glasses, a short beard, a black t-shirt, black
// jeans, and a black guitar on his back. Dark clothes get a soft light edge so he shows on the
// dark site. The frames are drawn here from simple
// shapes, then outlined and lit from the front, so they are easy to change.
export const FW = 48, FH = 46;
export const AX = 21; // the column he stands on

// colours of each material: shadow, base, light
const T = {
  hair: ['#2a1c16', '#3d2a20', '#5a4130'],
  tips: ['#5f1f2c', '#8e2e40', '#b44a5c'],
  skin: ['#dc9e80', '#f3c6a3', '#ffdcc0'],
  beard: ['#6b432d', '#8a5b3d', '#a8774f'],
  tee: ['#141218', '#221f27', '#38343f'],
  jeans: ['#121116', '#1e1c23', '#323039'],
  shoe: ['#141216', '#26222b', '#433e49'],
  wood: ['#7a522e', '#a6723e', '#c8945f'],
  metal: ['#76818e', '#aeb9c6', '#e2e9ef'],
  gbody: ['#141419', '#26262e', '#50505e'],
  gneck: ['#261c17', '#3a2a22', '#574134'],
  gold: ['#9c8546', '#cdb46a', '#efe0a5'],
};

const N = FW * FH;
const RIM = '#5b5560'; // the light edge of the black clothes
const darker = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');

// shapes, as tests on a pixel's centre
const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
function seg(x0, y0, x1, y1, r) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
  return (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
    return (x - x0 - t * dx) ** 2 + (y - y0 - t * dy) ** 2 <= r * r;
  };
}
const any = (...fs) => (x, y) => fs.some((f) => f(x, y));
const all = (...fs) => (x, y) => fs.every((f) => f(x, y));
const not = (f) => (x, y) => !f(x, y);

// one part of him: its outline first (over whatever is behind it), then its pixels, lit from the
// top front. paint() can give a pixel its own colour (a pattern, a beard).
function put(g, test, tones, o) { putIn(g, FW, FH, test, tones, o); }
const px = (g, w, x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < w && y >= 0 && y * w < g.length) g[y * w + x] = c; };
function putIn(g, FW, FH, test, tones, { line = true, paint = null, dim = 0, rim = '', rimBg = '' } = {}) {
  const N = FW * FH;
  const m = new Uint8Array(N);
  let sx = 0, sy = 0, n = 0, x0 = FW, x1 = 0, y0 = FH, y1 = 0;
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      if (!test(x + 0.5, y + 0.5)) continue;
      m[y * FW + x] = 1;
      sx += x; sy += y; n++;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  if (!n) return;
  const cx = sx / n, cy = sy / n, rx = Math.max(1.5, (x1 - x0) / 2), ry = Math.max(1.5, (y1 - y0) / 2);
  // rimBg: a light edge only where the part meets the empty background
  const bg = rimBg ? g.map((c) => c === null) : null;
  if (line) {
    const o = darker(tones[0], 0.45);
    for (let i = 0; i < N; i++) {
      if (!m[i]) continue;
      const x = i % FW, y = (i / FW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const u = x + dx, v = y + dy;
        if (u >= 0 && u < FW && v >= 0 && v < FH && !m[v * FW + u]) g[v * FW + u] = o;
      }
    }
  }
  for (let i = 0; i < N; i++) {
    if (!m[i]) continue;
    const x = i % FW, y = (i / FW) | 0;
    const v = ((x - cx) / rx) * 0.55 - ((y - cy) / ry) * 0.85;
    const k = Math.max(0, (v > 0.42 ? 2 : v < -0.32 ? 0 : 1) - dim);
    g[i] = (paint && paint(x, y, k)) || tones[k];
    // a light edge, like the binding of a guitar
    if (rim && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !m[(y + dy) * FW + x + dx])) g[i] = rim;
    if (bg && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const u = x + dx, v = y + dy; return u < 0 || u >= FW || v < 0 || v >= FH || (!m[v * FW + u] && bg[v * FW + u]); })) g[i] = rimBg;
  }
}

// curly hair: every curl gets a little light on top and a shadow underneath
function curly(g, spots, hy) {
  const tone = new Map();
  for (const tones of [T.hair, T.tips]) tones.forEach((c, k) => tone.set(c, [tones, k]));
  for (const [cx, cy] of spots) {
    for (let y = Math.floor(cy - 3); y <= cy + 3; y++) {
      for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
        if (x < 0 || x >= FW || y < 0 || y >= FH) continue;
        const t = tone.get(g[y * FW + x]);
        if (!t) continue;
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
        if (d < 1.1 || d > 2.1) continue;
        const [tones, k] = t, tips = y > hy + 9.6;
        if (a > -2.7 && a < -0.7) g[y * FW + x] = (tips ? T.tips : tones)[Math.min(2, k + 1)];
        else if (a > 0.6 && a < 2.3) g[y * FW + x] = (tips ? T.tips : tones)[Math.max(0, k - 1)];
      }
    }
  }
}

// an arm: the short sleeve of the t-shirt, then the bare forearm
function arm(g, sh, hand, dim) {
  const ex = sh[0] + (hand[0] - sh[0]) * 0.45, ey = sh[1] + (hand[1] - sh[1]) * 0.45;
  put(g, seg(ex, ey, hand[0], hand[1], 1.6), T.skin, { dim });
  put(g, seg(sh[0], sh[1], ex, ey, 2.4), T.tee, { dim, rimBg: dim ? '' : RIM });
}

// where the blade is: its joint with the handle and how far it is tipped up
function blade(lift) {
  const [jx, jy] = lift ? [38.4, 25.6] : [40.5, 38.2];
  const a = lift ? (-25 * Math.PI) / 180 : 0, c = Math.cos(a), s = Math.sin(a);
  return (vx, vy) => [jx + vx * c - vy * s, jy + vx * s + vy * c];
}

function build(pose) {
  const g = new Array(N).fill(null);
  const lift = pose === 'lift', b = pose === 'pushA' ? 0 : -1; // the body rises a pixel as the legs pass
  const hx = 22.5, hy = 13.5 + b; // the middle of his head
  const px = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < FW && y >= 0 && y < FH) g[y * FW + x] = c; };

  // the guitar on his back
  put(g, oval(11.5, 31 + b, 4.6, 6.4), T.gbody, { rim: '#7f7f8c' });
  put(g, seg(13, 25 + b, 6.8, 5 + b, 1.0), T.gneck);
  put(g, seg(6.8, 5 + b, 5.9, 1.4 + b, 1.5), T.gbody);
  px(4.5, 2.5 + b, '#b9b9c3');
  px(4.5, 4.5 + b, '#b9b9c3');

  // his hands: one at the top of the handle (or on the grip when lifting), one lower down
  const far = lift ? [25.4, 32.3 + b] : [30.2, 25.6 + b];
  const near = lift ? [32, 28.9 + b] : [33.6, 30.1 + b];
  arm(g, [19, 23 + b], far, 1);

  // legs and shoes, the back one a little darker
  const feet = pose === 'pushA' ? [15.5, 27.5] : [19.5, 24];
  feet.forEach((ax, i) => {
    put(g, seg(i ? 23 : 19.5, 33 + b, ax, 41.5, 2.6), T.jeans, { dim: i ? 0 : 1, rimBg: i ? RIM : '' });
    put(g, all(seg(ax - 1.2, 43.6, ax + 3, 43.6, 2.1), (x, y) => y < 46), T.shoe, { paint: (x, y) => (y === 45 ? '#5c5662' : null) });
  });

  // the body, in a black t-shirt
  put(g, all(oval(21.5, 27 + b, 8.2, 7.8), (x, y) => y < 34.6 + b), T.tee, { rimBg: RIM });

  // hair: a big curly mass, long down his back, with red ends
  const spots = [];
  for (let a = -1.25; a >= -4.3; a -= 0.38) spots.push([hx - 1 + Math.cos(a) * 8.2, hy - 1 + Math.sin(a) * 8.2]);
  for (let a = 1.6; a <= 3.4; a += 0.45) spots.push([hx - 3.6 + Math.cos(a) * 5.4, hy + 6 + Math.sin(a) * 6.4]);
  const curls = spots.map(([x, y]) => disc(x, y, 1.9));
  for (let y = hy - 6; y <= hy + 10; y += 3.2) for (let x = hx - 8.5 + ((y - hy) % 6.4 ? 1.7 : 0); x <= hx + 1; x += 3.4) spots.push([x, y]);
  const hairPaint = (x, y, k) => (y > hy + 9.6 || (y > hy + 8.4 && (x + y) % 2) ? T.tips[k] : null);
  const face = any(
    all(disc(hx, hy, 7.2), (x, y) => x >= hx + 0.3 && y >= hy - 4.8),
    oval(hx + 3.6, hy + 5.4, 4.1, 2.7),
    disc(hx + 7.7, hy + 1.2, 1.3),
  );
  put(g, all(any(disc(hx - 1, hy - 1, 8.2), oval(hx - 3.6, hy + 6, 5.6, 6.6), ...curls), not(face)), T.hair, { paint: hairPaint });
  curly(g, spots, hy);

  // face, with the beard on the jaw
  put(g, face, T.skin, {
    paint: (x, y, k) => {
      if (y >= hy + 3.2 || (x < hx + 2.6 && y >= hy + 0.8)) return T.beard[k];
      if (x === Math.floor(hx + 3.6) && y === Math.floor(hy + 2.2)) return '#eda48f';
      return null;
    },
  });
  // the curls over his forehead
  const fringe = [[hx + 1.8, hy - 6.6, 2.3], [hx + 4.4, hy - 6.0, 2.1], [hx + 6.4, hy - 4.9, 1.4]];
  put(g, any(...fringe.map(([x, y, r]) => disc(x, y, r))), T.hair, { paint: hairPaint, line: false });
  curly(g, fringe, hy);

  // eye, round glasses, nose, moustache
  px(hx + 4.6, hy - 0.6, '#24160f');
  px(hx + 4.6, hy + 0.4, '#24160f');
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      const d = Math.hypot(x + 0.5 - (hx + 5), y + 0.5 - (hy + 0.1));
      if (Math.abs(d - 2.4) < 0.55) g[y * FW + x] = y + 0.5 < hy + 0.1 ? T.gold[2] : T.gold[1];
    }
  }
  px(hx + 5.6, hy - 1.1, '#ffffff');
  for (const dx of [1, 2]) px(hx + dx, hy - 0.2, T.gold[0]);
  px(hx + 7.4, hy + 2.4, T.skin[0]);
  for (const dx of [5.4, 6.4]) px(hx + dx, hy + 3.4, T.beard[0]);
  px(hx + 6.6, hy + 4.4, '#7a3f35');

  // the shovel: handle, a black grip at the top and the blade
  const grip = lift ? far : [28.6, 23.7 + b];
  const P = blade(lift);
  const joint = P(0, 0);
  put(g, seg(grip[0], grip[1], joint[0], joint[1], 0.95), T.wood);
  put(g, seg(grip[0] - 0.9, grip[1] - 0.6, grip[0] + 0.9, grip[1] + 0.6, 1.05), T.shoe);
  put(g, any(seg(...P(0, 0), ...P(1, 6.6), 1.0), seg(...P(0.6, 6.6), ...P(6.9, 6.6), 1.0)), T.metal);

  // the hands go over the handle; the near arm over everything
  put(g, disc(far[0], far[1], 1.7), T.skin);
  arm(g, [24.6, 23 + b], near, 0);
  put(g, disc(near[0], near[1], 1.8), T.skin);
  return g;
}

export const FRAMES = { pushA: build('pushA'), pushB: build('pushB'), lift: build('lift') };
// the middle of the blade's floor, where the snow he scoops sits, and how much it is tipped
export const BLADE = { push: [...blade(false)(3.75, 5.6), 0], lift: [...blade(true)(3.75, 5.6), -25] };

// the Game Boy greens, or four shades of the site's colour, picked by how light a colour is
export function lookColor(hex, look, accent) {
  if (!hex || (look !== 'gb' && look !== 'site')) return hex;
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  const ramp = look === 'gb' ? ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'] : siteRamp(accent);
  return ramp[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];
}

function siteRamp(accent) {
  const hex = /^#[0-9a-f]{6}$/i.test(accent || '') ? accent : '#e9a14b';
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (to, k) => '#' + rgb.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
  return [mix([0, 0, 0], 0.72), mix([0, 0, 0], 0.42), hex, mix([255, 255, 255], 0.55)];
}

/* ---- Santa's sleigh and reindeer (drawn apart, so each can move on its own), facing right, and the present he drops ---- */
const X = {
  red: ['#8e1b22', '#c42f35', '#e55a52'],
  fur: ['#c9c4bc', '#eeeae4', '#ffffff'],
  gold: ['#9a7428', '#d4a640', '#f4d77a'],
  deer: ['#5c3a22', '#7d5232', '#a0714a'],
  belly: ['#a88563', '#c6a27c', '#dcbf98'],
  antler: ['#8f7653', '#c3a77c', '#e3cfa6'],
  sack: ['#5e4126', '#82603a', '#a37d4f'],
  boot: ['#141216', '#26222b', '#433e49'],
  green: ['#1d5a35', '#2f8150', '#4fae72'],
};

// a line of pixels
function line(g, w, h, x0, y0, x1, y1, c) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (let i = 0; i <= n; i++) {
    const x = Math.floor(x0 + ((x1 - x0) * i) / n), y = Math.floor(y0 + ((y1 - y0) * i) / n);
    if (x >= 0 && x < w && y >= 0 && y < h) g[y * w + x] = c;
  }
}

// one reindeer, legs stretched out or gathered in; the far legs darker
export const DW = 30, DH = 34;
export const DEER_AT = { mid: [13, 22], strap: [11, 22], chest: [20, 18] };
function deer(legsOut) {
  const g = new Array(DW * DH).fill(null);
  const P = (test, tones, o) => putIn(g, DW, DH, test, tones, o);
  const cx = 13, y = 22;
  const legs = legsOut
    ? [[cx + 4, y + 3, cx + 9, y + 9], [cx - 6, y + 3, cx - 11, y + 8]]
    : [[cx + 4, y + 3, cx + 2, y + 9], [cx - 6, y + 3, cx - 3, y + 9]];
  for (const [x0, y0, x1, y1] of legs) P(seg(x0 - 1.5, y0, x1 - 1.5, y1, 1.1), X.deer, { dim: 1 });
  P(any(oval(cx, y, 8.5, 4.6), seg(cx + 5, y - 2, cx + 8.5, y - 9, 2.2), oval(cx + 10.5, y - 11, 3.7, 2.6)), X.deer, {
    paint: (x, yy, k) => (yy > y + 1.5 && Math.abs(x - cx) < 6 ? X.belly[k] : x > cx + 11.5 && yy > y - 12 ? X.belly[k] : null),
  });
  for (const [x0, y0, x1, y1] of legs) P(seg(x0, y0, x1, y1, 1.1), X.deer);
  for (const [, , x1, y1] of legs) { P(disc(x1, y1 + 0.6, 1.2), X.boot); P(disc(x1 - 1.5, y1 + 0.6, 1.1), X.boot); }
  P(any(seg(cx + 9.5, y - 13, cx + 8, y - 19, 0.7), seg(cx + 8.6, y - 16, cx + 11.6, y - 18.5, 0.7), seg(cx + 8.2, y - 18.4, cx + 5.6, y - 20.5, 0.7)), X.antler, { line: false });
  px(g, DW, cx + 14, y - 11, '#1b1210');
  px(g, DW, cx + 11, y - 12, '#1b1210');
  P(disc(cx - 8.6, y - 2.6, 1.3), X.fur);
  P(seg(cx - 2, y - 4.4, cx - 2, y + 4.4, 0.95), X.red, { line: false });
  P(disc(cx - 2, y + 4.6, 1.25), X.gold);
  return g;
}
export const DEER = [deer(true), deer(false)];

// the sleigh: a sack of presents at the back, Santa with the reins, the red body, the golden runner
export const LW = 48, LH = 42;
export const SLEIGH_AT = { mid: [24, 24], hook: [44, 25], back: [5, 38] };
export const SLEIGH = (() => {
  const g = new Array(LW * LH).fill(null);
  const P = (test, tones, o) => putIn(g, LW, LH, test, tones, o);
  P(any(disc(13, 17, 5.2), seg(13, 12, 14.5, 9.5, 1.2)), X.sack);
  P(oval(17.5, 12.5, 2.2, 2), X.green, { line: false });
  P(oval(9.5, 14, 2, 1.8), X.gold, { line: false });
  P(oval(24, 20, 5.6, 6), X.red, { paint: (x, y, k) => (y > 24.5 ? X.fur[k] : y === 21 ? '#1b1416' : null) });
  px(g, LW, 26, 21, X.gold[2]);
  P(disc(27.5, 11.5, 4), T.skin);
  P(any(oval(29, 15, 3.7, 3.3), oval(25, 13.5, 1.6, 2.6)), X.fur, { line: false });
  px(g, LW, 30, 13, X.fur[2]); px(g, LW, 31, 13, X.fur[2]);
  px(g, LW, 29, 10, '#1b1210');
  px(g, LW, 31, 11, '#e88b7a');
  P(any(seg(23, 8.5, 31.5, 8.5, 1.4), seg(24, 7.5, 21, 4.6, 1.6), seg(22, 7.5, 27, 5, 2)), X.red, { paint: (x, y) => (y >= 8 ? X.fur[1] : null) });
  P(disc(20, 4.5, 1.7), X.fur);
  P(seg(26, 18, 32, 21, 1.6), X.red);
  P(disc(33, 21.5, 1.4), X.boot);
  line(g, LW, LH, 34, 22, 44, 25, '#2a1a12');
  P(any(all(oval(24, 29, 17.5, 7), (x, y) => y > 24), seg(8, 17, 8, 31, 2.6), all(disc(40.5, 24, 3.8), not(disc(41.8, 23, 1.7)))), X.red, { rim: X.gold[1] });
  P(any(seg(7, 38, 41, 38, 0.9), seg(41, 38, 45.5, 34.5, 0.9), seg(13, 35, 13, 38, 0.8), seg(33, 35, 33, 38, 0.8)), X.gold);
  return g;
})();

// the present: a red box with a golden ribbon and bow
export const GW = 16, GH = 16;
export const GIFT = (() => {
  const g = new Array(GW * GH).fill(null);
  putIn(g, GW, GH, all((x, y) => x > 2 && x < 14 && y > 6 && y < 15.5), X.red, { paint: (x, y, k) => (x === 8 ? X.gold[k] : null) });
  putIn(g, GW, GH, all((x, y) => x > 1.5 && x < 14.5 && y > 4.5 && y < 7.6), X.red, { paint: (x, y, k) => (x === 8 ? X.gold[k] : X.red[Math.max(0, k - 1)]) });
  putIn(g, GW, GH, any(all(disc(5.6, 3, 2.3), not(disc(5.9, 3.1, 0.9))), all(disc(10.4, 3, 2.3), not(disc(10.1, 3.1, 0.9)))), X.gold);
  putIn(g, GW, GH, disc(8, 4, 1.3), X.gold);
  return g;
})();
