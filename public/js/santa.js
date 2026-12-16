// Santa now and then flies over the top of the site with his reindeer and drops a present. The
// present lands on the snow and holds a discount code. The team is drawn on its own canvas, shown
// only while it flies; the present is a real button, so it can be clicked or reached by keyboard.
import { SW, SH, TEAM, GW, GH, GIFT } from './shoveler.js';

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

// a sprite as a canvas, k screen pixels for each of its pixels
function paint(px, w, h, k) {
  const c = document.createElement('canvas');
  c.width = w * k;
  c.height = h * k;
  const g = c.getContext('2d');
  px.forEach((col, i) => { if (col) { g.fillStyle = col; g.fillRect((i % w) * k, Math.floor(i / w) * k, k, k); } });
  return c;
}

export function createSanta({ preview = false, reduce = false, ground = () => 0 } = {}) {
  let opt = { on: false, every: 70, code: '' }, say = (v) => (v && v.tr) || '';
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, k = 2, unit = 2, team = null;
  let raf = 0, last = 0, wait = 10, fly = null, gift = null, pop = null, dir = 1;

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
    k = Math.max(1, Math.round((W < 700 ? 1.5 : 2) * dpr));
    unit = k / dpr;
    team = TEAM.map((f) => paint(f, SW, SH, k));
  }

  // text() turns the panel's two-language texts into the visitor's language
  function set(o, text) {
    opt = { ...opt, ...(o || {}) };
    if (text) say = text;
    opt.on = !!opt.on && (preview || !reduce);
    if (opt.on) { if (!cv) mount(); kick(); }
    else { fly = null; if (cv) cv.hidden = true; dropGift(null); }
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

  function start(always) {
    const w = SW * unit;
    const give = !gift && (always || preview || !sess.get('ay-gift'));
    fly = { dir, x: dir > 0 ? -w / 2 : W + w / 2, y: Math.max(100, Math.min(190, H * 0.18)), t: 0, speed: Math.max(130, W / 7), drop: give ? W * (0.3 + Math.random() * 0.4) : null };
    dir = -dir;
    cv.hidden = false;
  }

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
    const f = fly, w = SW * unit;
    f.t += dt;
    f.x += f.dir * f.speed * dt;
    const y = f.y + Math.sin(f.t * 2.6) * 7;
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.translate(Math.round(f.x * dpr), Math.round(y * dpr));
    if (f.dir < 0) c.scale(-1, 1);
    c.drawImage(team[Math.floor(f.t / 0.14) % 2], Math.round((-SW * k) / 2), Math.round((-SH * k) / 2));
    // the present falls from the sleigh, at the back of the team
    const sleigh = f.x + f.dir * (24 - SW / 2) * unit;
    if (f.drop != null && (f.dir > 0 ? sleigh >= f.drop : sleigh <= f.drop)) {
      f.drop = null;
      dropGift({ x: sleigh - GW, y: y + 6 * unit, vx: f.dir * f.speed * 0.35 });
    }
    if (f.dir > 0 ? f.x - w / 2 > W : f.x + w / 2 < 0) { fly = null; cv.hidden = true; }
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
    const g = gift, size = GW * 2, floor = H - ground(g.x + size / 2) - size;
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
    g.x = Math.max(8, Math.min(W - size - 8, g.x));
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
