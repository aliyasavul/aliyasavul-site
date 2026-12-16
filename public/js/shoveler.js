// The little pixel shoveler of the snow mode, drawn like an old Game Boy sprite. Every frame is
// 26×26 pixels facing right and is put together from parts, so the head and the clothes can be
// redrawn on their own. Letters are palette keys, '.' is empty.
export const FW = 26, FH = 26;
// the column he stands on, and where the shovel sits in the walking and lifting frames
export const AX = 10;

const GUITAR = [0, 0, [
  '...KKK..',
  '..KgggK.',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '...KgK..',
  '..KKgKK.',
  '.KGGgGGK',
  'KGGGGGGK',
  'KGGGGGGK',
  '.KGGGGK.',
  'KGGGGGGK',
  'KGGGGGGK',
  'KGGGGGGK',
  '.KKKKKK.',
]];

const HEAD = [6, 1, [
  '..KKKKK...',
  '.KHHHHHK..',
  'KHHHHHHHK.',
  'KHHHHHHHK.',
  'KHHHHSSSK.',
  'KHHsSSESK.',
  'KHHsSSSSSK',
  'KHHSSSSSK.',
  '.KHSSSSK..',
  '..KKKKK...',
]];

const TORSO = [7, 11, [
  '.KRRRRK.',
  'KRRRRRRK',
  'KRCCCCCK',
  'KRCCcCCK',
  'KrCCCccK',
  'KCCCCCCK',
  'KcCCCCCK',
  'KccccccK',
  'KKKKKKKK',
]];

// legs apart and legs together, for the two walking frames
const LEGS_A = [5, 20, [
  '..KPPPPPPK....',
  '.KPPK..KPPK...',
  '.KPK....KPPK..',
  'KPK......KPK..',
  'KBBK.....KBBK.',
  'KBBBK....KBBBK',
]];
const LEGS_B = [7, 20, [
  'KPPPPPPK',
  '.KPPPPK.',
  '.KPPPPK.',
  '.KPPKPK.',
  '.KBBBBBK',
  '.KBBBBBBK',
]];

// both hands on the handle, the blade at the front
const SHOVEL = [
  'KK.........',
  'W..........',
  'S..........',
  '.W.........',
  'CS.........',
  '..W........',
  '..W........',
  '...W.......',
  '...W.......',
  '....W......',
  '....KMK....',
  '....KMK....',
  '....KMKKKK.',
  '....KMMMMMK',
  '....KKKKKKK',
];

// lifting: the back hand at the hip, the blade up in front with the snow on it
const LIFT = [
  '.....KMK....',
  '.....KMK....',
  '....WKMKKKK.',
  '...W.KMMMMMK',
  '.CS..KKKKKKK',
  '.W..........',
  'S...........',
];

// the snow riding on the blade, one row more for each level
export const LOAD = {
  push: [[[21, 23], [22, 23], [23, 23], [24, 23]], [[22, 22], [23, 22], [24, 22]], [[23, 21], [24, 21]]],
  lift: [[[21, 12], [22, 12], [23, 12], [24, 12]], [[22, 11], [23, 11], [24, 11]], [[23, 10], [24, 10]]],
};
// where the snow leaves the blade when he throws it
export const TOSS = [23, 10];

function compose(parts) {
  const g = Array.from({ length: FH }, () => Array(FW).fill('.'));
  for (const [x0, y0, rows] of parts) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] !== '.' && g[y0 + y] && x0 + x < FW) g[y0 + y][x0 + x] = row[x];
    });
  }
  return g.map((r) => r.join(''));
}

export const FRAMES = {
  pushA: compose([GUITAR, LEGS_A, TORSO, HEAD, [15, 11, SHOVEL]]),
  pushB: compose([GUITAR, LEGS_B, TORSO, HEAD, [15, 11, SHOVEL]]),
  lift: compose([GUITAR, LEGS_B, TORSO, HEAD, [14, 10, LIFT]]),
};

// K outline, E eye, H hair, S/s skin, C/c jacket, R/r scarf, P trousers, B boots, W handle,
// M/m blade, G/g guitar, N snow
const G0 = '#0f380f', G1 = '#306230', G2 = '#8bac0f', G3 = '#9bbc0f';
export const PALETTES = {
  color: {
    K: '#241a14', E: '#241a14', H: '#4a3426', S: '#f2c6a0', s: '#cf9670', C: '#c94a3b', c: '#8f2f27',
    R: '#f2ebdd', r: '#c9bfae', P: '#46669a', B: '#6a4630', W: '#c08a52', M: '#cbd5de', m: '#8a97a4',
    G: '#c46a2b', g: '#e2bb80', N: '#f4f7fb',
  },
  gb: {
    K: G0, E: G0, H: G1, S: G3, s: G2, C: G1, c: G0, R: G3, r: G2, P: G2, B: G1,
    W: G2, M: G3, m: G2, G: G2, g: G3, N: '#f4f7fb',
  },
};

// four shades of the site's accent colour, used like the Game Boy greens
export function sitePalette(accent) {
  const hex = /^#[0-9a-f]{6}$/i.test(accent || '') ? accent : '#e9a14b';
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (to, k) => '#' + rgb.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const t0 = mix([0, 0, 0], 0.72), t1 = mix([0, 0, 0], 0.42), t2 = hex, t3 = mix([255, 255, 255], 0.55);
  return { K: t0, E: t0, H: t1, S: t3, s: t2, C: t1, c: t0, R: t3, r: t2, P: t2, B: t1, W: t2, M: t3, m: t2, G: t2, g: t3, N: '#f4f7fb' };
}
