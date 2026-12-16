// Packs a WAV or AIFF master into FLAC right in the browser. Nothing is lost: the sound that comes
// out of the FLAC is the same, sample for sample, as the sound that went in; only the file gets
// smaller (usually by 30–50%). With `cd`, a master deeper than 16 bit is also made 16 bit.
'use strict';

const BS = 4096; // samples in one FLAC block

/* ---- reading the master ---- */

const ascii = (dv, at) => String.fromCharCode(dv.getUint8(at), dv.getUint8(at + 1), dv.getUint8(at + 2), dv.getUint8(at + 3));

function readPcm(buf) {
  const dv = new DataView(buf);
  if (dv.byteLength < 12) throw new Error('Dosya boş ya da bozuk.');
  const id = ascii(dv, 0), kind = ascii(dv, 8);
  if (id === 'RIFF' && kind === 'WAVE') return readWav(dv);
  if (id === 'FORM' && (kind === 'AIFF' || kind === 'AIFC')) return readAiff(dv, kind === 'AIFC');
  throw new Error('Bu dosya WAV ya da AIFF değil.');
}

function readWav(dv) {
  let fmt = null, data = null;
  for (let at = 12; at + 8 <= dv.byteLength;) {
    const id = ascii(dv, at), body = at + 8;
    let size = dv.getUint32(at + 4, true);
    if (id === 'fmt ') {
      let tag = dv.getUint16(body, true), valid = dv.getUint16(body + 14, true);
      if (tag === 0xfffe && size >= 40) { valid = dv.getUint16(body + 18, true) || valid; tag = dv.getUint16(body + 24, true); }
      fmt = { tag, C: dv.getUint16(body + 2, true), rate: dv.getUint32(body + 4, true), align: dv.getUint16(body + 12, true), bits: dv.getUint16(body + 14, true), valid };
    } else if (id === 'data') {
      if (size === 0xffffffff || body + size > dv.byteLength) size = dv.byteLength - body; // a cut or streamed file
      data = { at: body, size };
    }
    at = body + size + (size & 1);
  }
  if (!fmt || !data) throw new Error('WAV dosyasında ses bulunamadı.');
  if (fmt.tag !== 1 && fmt.tag !== 3) throw new Error('Bu WAV sıkıştırılmış bir biçimde. DAW’dan düz PCM WAV olarak dışa aktar.');
  return unpack(dv, data.at, data.size, { C: fmt.C, rate: fmt.rate, step: fmt.align, valid: fmt.valid, float: fmt.tag === 3, le: true, signed8: false });
}

function readAiff(dv, aifc) {
  let comm = null, ssnd = null;
  for (let at = 12; at + 8 <= dv.byteLength;) {
    const id = ascii(dv, at), body = at + 8;
    let size = dv.getUint32(at + 4, false);
    if (body + size > dv.byteLength) size = dv.byteLength - body;
    if (id === 'COMM') {
      comm = { C: dv.getInt16(body, false), frames: dv.getUint32(body + 2, false), bits: dv.getInt16(body + 6, false), rate: ext80(dv, body + 8), comp: aifc ? ascii(dv, body + 18) : 'NONE' };
    } else if (id === 'SSND') {
      const off = dv.getUint32(body, false);
      ssnd = { at: body + 8 + off, size: size - 8 - off };
    }
    at = body + size + (size & 1);
  }
  if (!comm || !ssnd) throw new Error('AIFF dosyasında ses bulunamadı.');
  const le = comm.comp === 'sowt';
  if (comm.comp !== 'NONE' && comm.comp !== 'none' && !le) throw new Error('Bu AIFF sıkıştırılmış. Düz AIFF ya da WAV olarak dışa aktar.');
  const step = Math.ceil(comm.bits / 8) * comm.C;
  return unpack(dv, ssnd.at, Math.min(ssnd.size, comm.frames * step), { C: comm.C, rate: Math.round(comm.rate), step, valid: comm.bits, float: false, le, signed8: true });
}

// the 80-bit number AIFF keeps its sample rate in
function ext80(dv, at) {
  const se = dv.getUint16(at, false), m = dv.getUint32(at + 2, false) * 4294967296 + dv.getUint32(at + 6, false);
  return (se & 0x8000 ? -1 : 1) * m * Math.pow(2, (se & 0x7fff) - 16383 - 63);
}

function unpack(dv, at, size, { C, rate, step, valid, float, le, signed8 }) {
  if (!C || C > 8) throw new Error('Kanal sayısı desteklenmiyor (' + C + ').');
  if (!rate || rate > 655350) throw new Error('Örnekleme hızı okunamadı.');
  const per = step / C; // bytes of one sample
  if (!Number.isInteger(per) || per < 1 || per > 8) throw new Error('Bu ses biçimi okunamadı.');
  const frames = Math.floor(size / step);
  if (!frames) throw new Error('Dosyada ses yok.');
  const data = [];
  for (let c = 0; c < C; c++) data.push(new Int32Array(frames));
  let bits = Math.min(valid || per * 8, per * 8), exact = true, note = '';
  if (float) {
    // FLAC keeps whole numbers: a 32-bit float master becomes 24 bit (144 dB, far beyond hearing)
    if (per !== 4 && per !== 8) throw new Error('Bu float WAV okunamadı.');
    for (let i = 0, p = at; i < frames; i++) {
      for (let c = 0; c < C; c++, p += per) {
        const f = per === 4 ? dv.getFloat32(p, le) : dv.getFloat64(p, le);
        data[c][i] = Math.max(-8388608, Math.min(8388607, Math.round(f * 8388608)));
      }
    }
    return { C, rate, bits: 24, frames, data, exact: false, note: 'float → 24 bit' };
  }
  const drop = per * 8 - bits; // unused low bits of each sample
  const big = bits > 24; // FLAC players are happiest with up to 24 bit
  for (let i = 0, p = at; i < frames; i++) {
    for (let c = 0; c < C; c++, p += per) {
      let v;
      if (per === 1) v = signed8 ? dv.getInt8(p) : dv.getUint8(p) - 128;
      else if (per === 2) v = dv.getInt16(p, le);
      else if (per === 3) v = le ? (dv.getInt8(p + 2) << 16) | (dv.getUint8(p + 1) << 8) | dv.getUint8(p) : (dv.getInt8(p) << 16) | (dv.getUint8(p + 1) << 8) | dv.getUint8(p + 2);
      else v = dv.getInt32(p, le);
      v >>= drop;
      if (big) { if (v & 255) exact = false; v >>= 8; }
      data[c][i] = v;
    }
  }
  if (big) { bits = 24; if (!exact) note = '32 bit → 24 bit'; }
  return { C, rate, bits, frames, data, exact, note };
}

// 16 bit, with a little dither so quiet parts stay smooth
function toSixteen(pcm) {
  const d = Math.pow(2, pcm.bits - 16);
  for (const ch of pcm.data) {
    for (let i = 0; i < ch.length; i++) ch[i] = Math.max(-32768, Math.min(32767, Math.round(ch[i] / d + Math.random() - Math.random())));
  }
  pcm.bits = 16;
  pcm.exact = false;
  pcm.note = '16 bit';
}

/* ---- writing FLAC ---- */

class Writer {
  constructor(size) { this.buf = new Uint8Array(size); this.pos = 0; this.acc = 0; this.n = 0; }
  // v is a whole number from 0 to 2^n - 1, n up to 32
  bits(v, n) {
    if (n > 24) { this.bits(Math.floor(v / 16777216), n - 24); v %= 16777216; n = 24; }
    this.acc = this.acc * (1 << n) + v;
    this.n += n;
    if (this.n < 8) return;
    if (this.pos + 8 > this.buf.length) {
      const b = new Uint8Array(Math.floor(this.buf.length * 1.5) + 65536);
      b.set(this.buf.subarray(0, this.pos));
      this.buf = b;
    }
    while (this.n >= 8) {
      this.n -= 8;
      const d = Math.pow(2, this.n), byte = Math.floor(this.acc / d);
      this.buf[this.pos++] = byte;
      this.acc -= byte * d;
    }
  }
  signed(v, n) { this.bits(v < 0 ? v + Math.pow(2, n) : v, n); }
  // a Rice code: u >> k zeros, a one, then the low k bits
  rice(u, k) {
    let q = u >>> k;
    const low = u - q * (1 << k);
    while (q >= 20) { this.bits(0, 20); q -= 20; }
    if (q + 1 + k <= 24) this.bits((1 << k) + low, q + 1 + k);
    else { this.bits(1, q + 1); this.bits(low, k); }
  }
  align() { if (this.n) this.bits(0, 8 - this.n); }
}

const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) c = c & 0x80 ? ((c << 1) ^ 0x07) & 0xff : (c << 1) & 0xff;
  CRC8[i] = c;
  let d = i << 8;
  for (let j = 0; j < 8; j++) d = d & 0x8000 ? ((d << 1) ^ 0x8005) & 0xffff : (d << 1) & 0xffff;
  CRC16[i] = d;
}
function crc8(b, from, to) { let c = 0; for (let i = from; i < to; i++) c = CRC8[c ^ b[i]]; return c; }
function crc16(b, from, to) { let c = 0; for (let i = from; i < to; i++) c = ((c << 8) & 0xffff) ^ CRC16[(c >> 8) ^ b[i]]; return c; }

// the frame number, coded like UTF-8
function utf8(w, v) {
  if (v < 0x80) { w.bits(v, 8); return; }
  const n = v < 0x800 ? 2 : v < 0x10000 ? 3 : v < 0x200000 ? 4 : v < 0x4000000 ? 5 : 6;
  w.bits(((0xff << (8 - n)) & 0xff) | Math.floor(v / Math.pow(2, 6 * (n - 1))), 8);
  for (let i = n - 2; i >= 0; i--) w.bits(0x80 | (Math.floor(v / Math.pow(2, 6 * i)) & 0x3f), 8);
}

// how to code a residual in Rice partitions, and roughly how many bits that takes
function riceFit(res, n, order) {
  let maxP = 0;
  while (maxP < 8 && n % (1 << (maxP + 1)) === 0 && n >> (maxP + 1) > order) maxP++;
  const parts = 1 << maxP, size = n >> maxP, sums = new Float64Array(parts);
  for (let p = 0, i = order; p < parts; p++) {
    let s = 0;
    for (const end = (p + 1) * size; i < end; i++) { const r = res[i]; s += r >= 0 ? 2 * r : -2 * r - 1; }
    sums[p] = s;
  }
  let best = null;
  for (let po = maxP; po >= 0; po--) {
    const cnt = 1 << po, len = n >> po, group = 1 << (maxP - po), ks = [];
    let bits = 0, kmax = 0;
    for (let p = 0; p < cnt; p++) {
      let s = 0;
      for (let j = p * group; j < (p + 1) * group; j++) s += sums[j];
      const m = len - (p === 0 ? order : 0);
      let k = s > m ? Math.max(0, Math.floor(Math.log2((s / m) * 0.69))) : 0;
      const cost = (kk) => m * (kk + 1) + Math.floor(s / Math.pow(2, kk));
      if (cost(k + 1) < cost(k)) k++;
      k = Math.min(k, 30);
      ks.push(k);
      bits += cost(k);
      if (k > kmax) kmax = k;
    }
    const method = kmax > 14 ? 1 : 0;
    bits += 6 + cnt * (method ? 5 : 4);
    if (!best || bits < best.bits) best = { porder: po, ks, method, bits };
  }
  return best;
}

function writeResidual(w, res, n, order, rc) {
  w.bits(rc.method, 2);
  w.bits(rc.porder, 4);
  const len = n >> rc.porder, pb = rc.method ? 5 : 4;
  for (let p = 0, i = order; p < rc.ks.length; p++) {
    const k = rc.ks[p];
    w.bits(k, pb);
    for (const end = (p + 1) * len; i < end; i++) { const r = res[i]; w.rice(r >= 0 ? 2 * r : -2 * r - 1, k); }
  }
}

// linear prediction: coefficients for every order up to `max`, from the block's autocorrelation
function lpcAll(x, n, max) {
  const wx = new Float64Array(n);
  for (let i = 0; i < n; i++) { const t = (2 * i) / (n - 1) - 1; wx[i] = x[i] * (1 - t * t); }
  const R = new Float64Array(max + 1);
  for (let lag = 0; lag <= max; lag++) { let s = 0; for (let i = lag; i < n; i++) s += wx[i] * wx[i - lag]; R[lag] = s; }
  if (!(R[0] > 0)) return [];
  R[0] *= 1 + 1e-9;
  const out = [];
  let a = new Float64Array(0), err = R[0];
  for (let i = 1; i <= max; i++) {
    let acc = R[i];
    for (let j = 0; j < i - 1; j++) acc -= a[j] * R[i - 1 - j];
    const k = acc / err, na = new Float64Array(i);
    for (let j = 0; j < i - 1; j++) na[j] = a[j] - k * a[i - 2 - j];
    na[i - 1] = k;
    a = na;
    err *= 1 - k * k;
    out.push(a);
    if (!(err > 0)) break;
  }
  return out;
}

function quantize(a, prec) {
  let cmax = 0;
  for (const c of a) cmax = Math.max(cmax, Math.abs(c));
  if (!(cmax > 0)) return null;
  const shift = Math.max(0, Math.min(15, prec - 1 - Math.ceil(Math.log2(cmax))));
  const lim = Math.pow(2, prec - 1), q = new Int32Array(a.length);
  let e = 0;
  for (let j = 0; j < a.length; j++) {
    const v = a[j] * Math.pow(2, shift) + e, r = Math.max(-lim, Math.min(lim - 1, Math.round(v)));
    q[j] = r;
    e = v - r;
  }
  return { q, shift };
}

// the smallest way to code one channel of one block
function bestSub(x, n, bps) {
  let same = true;
  for (let i = 1; i < n; i++) if (x[i] !== x[0]) { same = false; break; }
  if (same) return { type: 'const', bits: 8 + bps, x, bps };
  let best = { type: 'verbatim', bits: 8 + n * bps, x, n, bps };
  // fixed predictors, orders 0 to 4
  const top = Math.min(4, n - 1), s = [0, 0, 0, 0, 0];
  for (let i = 4; i < n; i++) {
    const a = x[i], b = x[i - 1], c = x[i - 2], d = x[i - 3], e = x[i - 4];
    s[0] += Math.abs(a); s[1] += Math.abs(a - b); s[2] += Math.abs(a - 2 * b + c);
    s[3] += Math.abs(a - 3 * b + 3 * c - d); s[4] += Math.abs(a - 4 * b + 6 * c - 4 * d + e);
  }
  let fo = 0;
  for (let o = 1; o <= top; o++) if (s[o] < s[fo]) fo = o;
  const fr = new Int32Array(n);
  for (let i = fo; i < n; i++) {
    const a = x[i];
    fr[i] = fo === 0 ? a : fo === 1 ? a - x[i - 1] : fo === 2 ? a - 2 * x[i - 1] + x[i - 2]
      : fo === 3 ? a - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3] : a - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4];
  }
  const frc = riceFit(fr, n, fo), fbits = 8 + fo * bps + frc.bits;
  if (fbits < best.bits) best = { type: 'fixed', bits: fbits, x, n, bps, order: fo, res: fr, rc: frc };
  // linear prediction, orders 8 and 12
  if (n >= 64) {
    const coefs = lpcAll(x, n, 12), prec = bps <= 17 ? 13 : 15;
    for (const order of [8, 12]) {
      if (coefs.length < order) continue;
      const qz = quantize(coefs[order - 1], prec);
      if (!qz) continue;
      const res = new Int32Array(n), d = Math.pow(2, qz.shift), q = qz.q;
      let ok = true;
      for (let i = order; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < order; j++) sum += q[j] * x[i - 1 - j];
        const r = x[i] - Math.floor(sum / d);
        if (r > 1073741823 || r < -1073741824) { ok = false; break; }
        res[i] = r;
      }
      if (!ok) continue;
      const rc = riceFit(res, n, order), bits = 8 + order * bps + 9 + order * prec + rc.bits;
      if (bits < best.bits) best = { type: 'lpc', bits, x, n, bps, order, q, shift: qz.shift, prec, res, rc };
    }
  }
  return best;
}

function writeSub(w, s) {
  const { x, bps } = s;
  w.bits(0, 1);
  if (s.type === 'const') { w.bits(0, 7); w.signed(x[0], bps); return; }
  if (s.type === 'verbatim') { w.bits(1 << 1, 7); for (let i = 0; i < s.n; i++) w.signed(x[i], bps); return; }
  w.bits(((s.type === 'fixed' ? 8 + s.order : 32 + s.order - 1) << 1), 7);
  for (let i = 0; i < s.order; i++) w.signed(x[i], bps);
  if (s.type === 'lpc') {
    w.bits(s.prec - 1, 4);
    w.signed(s.shift, 5);
    for (let j = 0; j < s.order; j++) w.signed(s.q[j], s.prec);
  }
  writeResidual(w, s.res, s.n, s.order, s.rc);
}

const RATE_CODE = { 88200: 1, 176400: 2, 192000: 3, 8000: 4, 16000: 5, 22050: 6, 24000: 7, 32000: 8, 44100: 9, 48000: 10, 96000: 11 };
const BITS_CODE = { 8: 1, 12: 2, 16: 4, 20: 5, 24: 6, 32: 7 };

function encode(pcm, onProgress) {
  const { C, rate, bits: B, frames: total, data } = pcm;
  const w = new Writer(Math.ceil((total * C * B) / 8 * 0.7) + 65536);
  for (const b of [0x66, 0x4c, 0x61, 0x43]) w.bits(b, 8); // fLaC
  w.bits(0x80, 8); // the last (and only) metadata block: STREAMINFO
  w.bits(34, 24);
  const info = w.pos;
  const bs = Math.min(BS, total);
  w.bits(bs, 16); w.bits(bs, 16); w.bits(0, 24); w.bits(0, 24);
  w.bits(rate, 20); w.bits(C - 1, 3); w.bits(B - 1, 5);
  w.bits(Math.floor(total / 4294967296), 4); w.bits(total % 4294967296, 32);
  for (let i = 0; i < 16; i++) w.bits(0, 8); // no MD5
  const rc = RATE_CODE[rate] || 0, bc = BITS_CODE[B] || 0;
  let minF = Infinity, maxF = 0;
  const M = new Int32Array(BS), S = new Int32Array(BS);
  for (let f = 0, start = 0; start < total; f++, start += BS) {
    const n = Math.min(BS, total - start), from = w.pos;
    let assign, subs;
    if (C === 2) {
      const L = data[0].subarray(start, start + n), R = data[1].subarray(start, start + n);
      const m = M.subarray(0, n), sd = S.subarray(0, n);
      for (let i = 0; i < n; i++) { m[i] = (L[i] + R[i]) >> 1; sd[i] = L[i] - R[i]; }
      const eL = bestSub(L, n, B), eR = bestSub(R, n, B), eM = bestSub(m, n, B), eS = bestSub(sd, n, B + 1);
      const ways = [[1, eL, eR], [8, eL, eS], [9, eS, eR], [10, eM, eS]];
      let pick = ways[0];
      for (const way of ways) if (way[1].bits + way[2].bits < pick[1].bits + pick[2].bits) pick = way;
      assign = pick[0];
      subs = [pick[1], pick[2]];
    } else {
      assign = C - 1;
      subs = data.map((ch) => bestSub(ch.subarray(start, start + n), n, B));
    }
    w.bits(0xfff8, 16);
    w.bits(n === BS ? 12 : 7, 4);
    w.bits(rc, 4);
    w.bits(assign, 4);
    w.bits(bc, 3);
    w.bits(0, 1);
    utf8(w, f);
    if (n !== BS) w.bits(n - 1, 16);
    w.bits(crc8(w.buf, from, w.pos), 8);
    for (const s of subs) writeSub(w, s);
    w.align();
    w.bits(crc16(w.buf, from, w.pos), 16);
    const size = w.pos - from;
    if (size < minF) minF = size;
    if (size > maxF) maxF = size;
    if (onProgress && f % 32 === 0) onProgress(start / total);
  }
  // now that every frame is written, their smallest and largest sizes go into STREAMINFO
  for (const [at, v] of [[info + 4, minF], [info + 7, maxF]]) { w.buf[at] = v >> 16; w.buf[at + 1] = (v >> 8) & 255; w.buf[at + 2] = v & 255; }
  return w.buf.slice(0, w.pos);
}

// the outline of the song for the player on the site: 160 bars, one byte each
function peaksOf(pcm, n = 160) {
  const full = Math.pow(2, pcm.bits - 1), raw = new Float64Array(n);
  let top = 0;
  for (let b = 0; b < n; b++) {
    const from = Math.floor((b * pcm.frames) / n), to = Math.floor(((b + 1) * pcm.frames) / n);
    let peak = 0, sum = 0, cnt = 0;
    for (const ch of pcm.data) for (let i = from; i < to; i += 3) { const v = Math.abs(ch[i]) / full; if (v > peak) peak = v; sum += v * v; cnt++; }
    raw[b] = 0.55 * peak + 0.45 * Math.sqrt(sum / Math.max(1, cnt)) * 1.6;
    if (raw[b] > top) top = raw[b];
  }
  let bin = '';
  for (let b = 0; b < n; b++) bin += String.fromCharCode(Math.round(255 * Math.pow(raw[b] / (top || 1), 0.85)));
  return btoa(bin);
}

function run({ buf, cd }, onProgress) {
  const pcm = readPcm(buf);
  const srcBits = pcm.bits;
  if (cd && pcm.bits > 16) toSixteen(pcm);
  const flac = encode(pcm, onProgress);
  return {
    flac,
    info: { rate: pcm.rate, channels: pcm.C, bits: pcm.bits, srcBits, exact: pcm.exact, note: pcm.note, duration: pcm.frames / pcm.rate, peaks: peaksOf(pcm) },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { run };
} else {
  self.onmessage = (e) => {
    try {
      const r = run(e.data, (p) => self.postMessage({ progress: p }));
      self.postMessage({ done: true, flac: r.flac.buffer, info: r.info }, [r.flac.buffer]);
    } catch (err) {
      self.postMessage({ error: String((err && err.message) || err) });
    }
  };
}
