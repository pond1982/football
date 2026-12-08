// Share picked matches as phone-sized images (for LINE, Facebook, stories) and as plain text.
// Images are drawn on a canvas, 1080 px wide, at most PER matches each, in the site's own colours.
import { STR, teamKey } from './render.js?v=8bf6e7ff';

const W = 1080, PAD = 56, PER = 8;
const SITE = 'pond1982.github.io/football';

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const fontStack = (v) => token(v) || 'system-ui, sans-serif';

function dayLabel(date, lang, tz) {
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(new Date(date));
}
function timeLabel(date, tz) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(new Date(date));
}
const dayKey = (date, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(date));
const played = (m) => (m.status === 'ft' || m.status === 'live') && m.home.score != null && m.away.score != null;

// Matches in kick-off order, grouped by day.
function byDay(matches, lang, tz) {
  const out = [];
  for (const m of [...matches].sort((a, b) => a.date.localeCompare(b.date))) {
    const k = dayKey(m.date, tz);
    let g = out.find((x) => x.k === k);
    if (!g) out.push(g = { k, label: dayLabel(m.date, lang, tz), list: [] });
    g.list.push(m);
  }
  return out;
}

const allPlayed = (matches) => matches.every(played);
export function shareTitle(matches, lang) {
  const S = STR[lang];
  return allPlayed(matches) ? S.shareResults : S.shareFixtures;
}

// The text version: a heading, then one line per match under its day, then the link.
export function shareText(matches, { lang, tz, url }) {
  const lines = [`${shareTitle(matches, lang)} (${lang === 'th' ? 'เวลาไทย' : 'Thai time'})`.replace(/ \(เวลาไทย\)| \(Thai time\)/, tz === 'Asia/Bangkok' ? '$&' : '')];
  for (const g of byDay(matches, lang, tz)) {
    lines.push('', g.label);
    for (const m of g.list) {
      const mid = played(m) ? `${m.home.score}-${m.away.score}` : 'v';
      const extra = [m.league, !played(m) && m.watch ? m.watch : ''].filter(Boolean).join(', ');
      lines.push(`${played(m) ? (m.status === 'live' ? 'LIVE' : 'FT') : timeLabel(m.date, tz)} ${m.home.name} ${mid} ${m.away.name}${extra ? ` (${extra})` : ''}`);
    }
  }
  lines.push('', url);
  return lines.join('\n');
}

// Crests come from other sites; one without CORS headers would block export, so it is left out.
const crestCache = new Map();
function loadCrest(src) {
  if (!src) return Promise.resolve(null);
  if (!crestCache.has(src)) crestCache.set(src, new Promise((res) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
    setTimeout(() => res(null), 4000);
  }));
  return crestCache.get(src);
}

function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const HEAD = 300, DAY = 96, ROW = 196, GAP = 16, FOOT = 230, QR = 176;
// A QR code of the site address, made once (brand/qr.png), sits beside the address at the foot.
const qrImg = () => loadCrest(new URL('brand/qr.png', import.meta.url).href);

async function drawPage(groups, { lang, tz, title, page, pages }) {
  const S = STR[lang];
  const c = {
    canvas: token('--color-canvas'), paper: token('--color-paper'), ink: token('--color-ink'), muted: token('--color-muted'),
    rule: token('--color-rule'), accent: token('--color-accent'), band: token('--color-band'), band2: token('--color-band-2'), line: token('--color-pitch-line'),
  };
  const display = fontStack('--font-display'), mono = fontStack('--font-outlier');
  const rows = groups.reduce((n, g) => n + g.list.length, 0);
  const H = HEAD + groups.length * DAY + rows * (ROW + GAP) + FOOT;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');

  // Ground, then the pitch band: mown stripes, halfway line, centre circle.
  ctx.fillStyle = c.canvas; ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 192) { ctx.fillStyle = c.band; ctx.fillRect(x, 0, 96, HEAD); ctx.fillStyle = c.band2; ctx.fillRect(x + 96, 0, 96, HEAD); }
  ctx.strokeStyle = c.line; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(880, 0); ctx.lineTo(880, HEAD); ctx.stroke();
  ctx.beginPath(); ctx.arc(880, HEAD / 2, 110, 0, Math.PI * 2); ctx.stroke();
  const onBand = '#f7f9fa', onBandMuted = '#bcd5d9'; // the band keeps light type in both themes, as on the page
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = onBandMuted; ctx.font = `500 34px ${display}`;
  ctx.fillText('เปิดบอล', PAD, 92);
  ctx.fillStyle = onBand; ctx.font = `600 76px ${display}`;
  ctx.fillText(fit(ctx, title, W - PAD * 2), PAD, 190);
  ctx.fillStyle = onBandMuted; ctx.font = `400 32px ${display}`;
  ctx.fillText(`${tz === 'Asia/Bangkok' ? S.thaiTime : S.localTime}${pages > 1 ? `, ${page}/${pages}` : ''}`, PAD, 248);

  let y = HEAD;
  for (const g of groups) {
    ctx.fillStyle = c.ink; ctx.font = `600 40px ${display}`;
    ctx.fillText(g.label, PAD, y + 66);
    y += DAY;
    for (const m of g.list) {
      const x = PAD, w = W - PAD * 2;
      ctx.fillStyle = c.paper; roundRect(ctx, x, y, w, ROW, 16); ctx.fill();
      ctx.strokeStyle = c.rule; ctx.lineWidth = 2; ctx.stroke();
      const done = played(m);
      // Left: kick-off time, or the result marker.
      ctx.fillStyle = done ? c.muted : c.ink; ctx.font = `500 44px ${mono}`;
      ctx.fillText(done ? (m.status === 'live' ? 'LIVE' : 'FT') : timeLabel(m.date, tz), x + 32, y + 84);
      // Teams, one per line, with crests.
      const tx = x + 210, nameMax = w - 210 - 140;
      for (const [i, side] of [m.home, m.away].entries()) {
        const ty = y + 66 + i * 60;
        const img = await loadCrest(side.logo);
        if (img) ctx.drawImage(img, tx, ty - 38, 44, 44);
        else { ctx.fillStyle = c.rule; ctx.beginPath(); ctx.arc(tx + 22, ty - 16, 20, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = c.ink; ctx.font = `600 40px ${display}`;
        ctx.fillText(fit(ctx, side.name, nameMax), tx + 64, ty);
        if (done) { ctx.font = `600 46px ${mono}`; ctx.textAlign = 'right'; ctx.fillText(String(side.score), x + w - 36, ty); ctx.textAlign = 'left'; }
      }
      // Under the teams: competition, and where to watch.
      ctx.font = `400 28px ${display}`;
      let mx = tx;
      if (m.league) { ctx.fillStyle = c.muted; const t = fit(ctx, m.league, 420); ctx.fillText(t, mx, y + 170); mx += ctx.measureText(t).width + 28; }
      if (!done && m.watch) { ctx.fillStyle = c.accent; ctx.font = `600 28px ${display}`; ctx.fillText(fit(ctx, m.watch, x + w - 32 - mx), mx, y + 170); }
      y += ROW + GAP;
    }
  }
  const qr = await qrImg(), qx = W - PAD - QR, qy = H - PAD - QR + 16;
  if (qr) {
    ctx.fillStyle = '#ffffff'; roundRect(ctx, qx - 8, qy - 8, QR + 16, QR + 16, 12); ctx.fill(); // a QR needs a light quiet zone in both themes
    ctx.drawImage(qr, qx, qy, QR, QR);
  }
  const tw = (qr ? qx - 32 : W - PAD) - PAD;
  ctx.fillStyle = c.muted; ctx.font = `400 30px ${display}`;
  ctx.fillText(fit(ctx, S.shareFoot, tw), PAD, H - 120);
  ctx.fillStyle = c.ink; ctx.font = `600 40px ${display}`;
  ctx.fillText(fit(ctx, SITE, tw), PAD, H - 68);
  if (qr) { ctx.fillStyle = c.muted; ctx.font = `400 26px ${display}`; ctx.fillText(S.scanQr, PAD, H - 28); }
  return cv;
}

// One image per PER matches; days carry over between images.
export async function shareImages(matches, { lang, tz }) {
  await Promise.all([`600 40px ${fontStack('--font-display')}`, `500 40px ${fontStack('--font-outlier')}`, '600 40px "Noto Sans Thai"'].map((f) => document.fonts.load(f, 'กขabc').catch(() => {})));
  const groups = byDay(matches, lang, tz);
  const pagesOf = [];
  let cur = [], n = 0;
  for (const g of groups) {
    let rest = g.list;
    while (rest.length) {
      const take = rest.slice(0, PER - n);
      cur.push({ ...g, list: take });
      n += take.length; rest = rest.slice(take.length);
      if (n >= PER) { pagesOf.push(cur); cur = []; n = 0; }
    }
  }
  if (cur.length) pagesOf.push(cur);
  const title = shareTitle(matches, lang);
  const out = [];
  for (const [i, p] of pagesOf.entries()) out.push(await drawPage(p, { lang, tz, title, page: i + 1, pages: pagesOf.length }));
  return out;
}

export const toBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
export const fileName = (i, n) => `perdball${n > 1 ? `-${i + 1}` : ''}.png`;
export const pickKey = teamKey;
