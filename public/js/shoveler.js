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
function put(g, test, tones, { line = true, paint = null, dim = 0, rim = '', rimBg = '' } = {}) {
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
