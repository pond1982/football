// Share picked matches as phone-sized images (for LINE, Facebook, stories) and as plain text.
// Images are drawn on a canvas, 1080 px wide, at most PER matches each, in the site's own colours.
import { STR, teamKey, roundName } from './render.js?v=0eb2be26';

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

// The header is the same photographed pitch as the site; drawn stripes stand in if it fails to load.
// fx: where the centre circle should sit across the header (0 to 1).
const pitchImg = () => loadCrest(new URL('brand/pitch-share.jpg', import.meta.url).href);
async function drawPitch(ctx, h, c, fx, shadeLeft) {
  const img = await pitchImg();
  if (img) {
    const scale = Math.max(W / img.width, h / img.height), sw = W / scale, sh = h / scale;
    const sx = Math.min(Math.max(img.width / 2 - fx * sw, 0), img.width - sw), sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, h);
    const g = ctx.createLinearGradient(0, 0, shadeLeft ? W : 0, shadeLeft ? 0 : h);
    g.addColorStop(0, shadeLeft ? 'rgb(6 30 20 / 0.8)' : 'rgb(6 30 20 / 0.55)');
    g.addColorStop(1, shadeLeft ? 'rgb(6 30 20 / 0.25)' : 'rgb(6 30 20 / 0.7)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
    return;
  }
  for (let x = 0; x < W; x += 192) { ctx.fillStyle = c.band; ctx.fillRect(x, 0, 96, h); ctx.fillStyle = c.band2; ctx.fillRect(x + 96, 0, 96, h); }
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
  await drawPitch(ctx, HEAD, c, 0.8, true);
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
  await drawFoot(ctx, H, c, display, S);
  return cv;
}

async function drawFoot(ctx, H, c, display, S) {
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

// One match in full, as on its open row: the score, who scored, the statistics and the line-ups,
// or for a match still to come, the kick-off, where to watch, form and previous meetings.
const big = (src) => (src ? src.replace(/([?&])h=\d+&w=\d+/, '$1h=200&w=200') : src);
export async function matchImage(m, sum, { lang, tz }) {
  await Promise.all([`600 40px ${fontStack('--font-display')}`, `500 40px ${fontStack('--font-outlier')}`].map((f) => document.fonts.load(f, 'กขabc').catch(() => {})));
  const S = STR[lang];
  const c = {
    canvas: token('--color-canvas'), paper: token('--color-paper'), ink: token('--color-ink'), muted: token('--color-muted'),
    rule: token('--color-rule'), accent: token('--color-accent'), band: token('--color-band'), band2: token('--color-band-2'), line: token('--color-pitch-line'),
  };
  const display = fontStack('--font-display'), mono = fontStack('--font-outlier');
  const done = played(m), mid = W / 2, colW = (W - PAD * 2 - 48) / 2;
  const [hc, ac] = await Promise.all([loadCrest(big(m.home.logo)), loadCrest(big(m.away.logo))]);
  const blocks = [];
  const card = (h, draw) => blocks.push({ h, draw });
  const head = (ctx, y, text) => { ctx.fillStyle = c.ink; ctx.font = `600 36px ${display}`; ctx.fillText(text, PAD + 36, y + 58); ctx.fillStyle = c.ink; ctx.fillRect(PAD + 36, y + 84, W - PAD * 2 - 72, 3); };

  // Goals and red cards, home on the left and away on the right.
  const ev = done ? (m.ev || []) : [];
  if (ev.length) {
    const hs = ev.filter((e) => e.s === 'h'), as = ev.filter((e) => e.s !== 'h');
    const n = Math.max(hs.length, as.length);
    card(176 + (n - 1) * 54, (ctx, y) => {
      head(ctx, y, lang === 'th' ? 'ประตูและใบแดง' : 'Goals and red cards');
      const note = { pen: S.pen, og: S.og, rc: S.rc };
      for (const [list, x] of [[hs, PAD + 36], [as, mid + 24]]) list.forEach((e, i) => {
        const yy = y + 150 + i * 54;
        ctx.fillStyle = c.muted; ctx.font = `500 32px ${mono}`; ctx.fillText(e.t, x, yy);
        ctx.fillStyle = e.k === 'rc' ? token('--color-error') || c.ink : c.ink; ctx.font = `500 32px ${display}`;
        ctx.fillText(fit(ctx, `${e.who}${note[e.k] ? ` (${note[e.k]})` : ''}`, colW - 130), x + 100, yy);
      });
    });
  }
  // Statistics as paired bars.
  if (done && sum?.stats?.length) {
    card(120 + sum.stats.length * 92, (ctx, y) => {
      head(ctx, y, lang === 'th' ? 'สถิติ' : 'Statistics');
      sum.stats.forEach((r, i) => {
        const yy = y + 140 + i * 92, hv = parseFloat(r.h) || 0, av = parseFloat(r.a) || 0, tot = hv + av || 1;
        ctx.font = `600 34px ${mono}`; ctx.fillStyle = c.ink;
        ctx.fillText(r.h, PAD + 36, yy); ctx.textAlign = 'right'; ctx.fillText(r.a, W - PAD - 36, yy);
        ctx.textAlign = 'center'; ctx.fillStyle = c.muted; ctx.font = `400 30px ${display}`; ctx.fillText(S[r.k] || r.k, mid, yy); ctx.textAlign = 'left';
        const bw = W - PAD * 2 - 72, bx = PAD + 36, split = bw * (hv / tot);
        ctx.fillStyle = c.accent; roundRect(ctx, bx, yy + 18, Math.max(split - 3, 0), 12, 6); ctx.fill();
        ctx.fillStyle = c.rule; roundRect(ctx, bx + split + 3, yy + 18, Math.max(bw - split - 3, 0), 12, 6); ctx.fill();
      });
    });
  }
  // Starting line-ups.
  if (sum?.h || sum?.a) {
    const n = Math.max(sum.h?.players.length || 0, sum.a?.players.length || 0);
    card(170 + n * 48, (ctx, y) => {
      head(ctx, y, S.lineups);
      for (const [x, xi] of [[PAD + 36, sum.h], [mid + 24, sum.a]]) {
        if (!xi) continue;
        ctx.fillStyle = c.muted; ctx.font = `600 30px ${mono}`; ctx.fillText(xi.formation, x, y + 140);
        xi.players.forEach((p, i) => {
          const yy = y + 196 + i * 48;
          ctx.fillStyle = c.muted; ctx.font = `400 28px ${mono}`; ctx.fillText(p.j, x, yy);
          ctx.fillStyle = c.ink; ctx.font = `400 30px ${display}`; ctx.fillText(fit(ctx, p.n, colW - 70), x + 64, yy);
        });
      }
    });
  }
  // Before the match: where to watch, form and the last meetings.
  if (!done) {
    const lines = [];
    if (m.watch) lines.push([S.watch, m.watch]);
    if (m.venue) lines.push([S.venue, m.venue]);
    const form = (f) => [...String(f || '').toUpperCase().replace(/[^WDL]/g, '').slice(-5)];
    const hf = form(m.home.form), af = form(m.away.form);
    const h2h = (m.h2h || []).slice(0, 5);
    card(60 + lines.length * 64 + (hf.length || af.length ? 190 : 0) + (h2h.length ? 110 + h2h.length * 52 : 0), (ctx, y) => {
      let yy = y + 30;
      for (const [k, v] of lines) { yy += 64; ctx.fillStyle = c.muted; ctx.font = `400 30px ${display}`; ctx.fillText(k, PAD + 36, yy); ctx.fillStyle = k === S.watch ? c.accent : c.ink; ctx.font = `600 34px ${display}`; ctx.fillText(fit(ctx, v, W - PAD * 2 - 300), PAD + 260, yy); }
      if (hf.length || af.length) {
        yy += 70; ctx.fillStyle = c.muted; ctx.font = `400 30px ${display}`; ctx.fillText(`${S.form} (${S.last5})`, PAD + 36, yy);
        for (const [f, x] of [[hf, PAD + 36], [af, mid + 24]]) f.forEach((r, i) => {
          const bx = x + i * 66, by = yy + 26;
          ctx.fillStyle = r === 'W' ? c.accent : r === 'L' ? c.ink : c.rule; roundRect(ctx, bx, by, 54, 54, 8); ctx.fill();
          ctx.fillStyle = r === 'D' ? c.ink : c.paper; ctx.font = `600 30px ${display}`; ctx.textAlign = 'center'; ctx.fillText(S['f' + r], bx + 27, by + 38); ctx.textAlign = 'left';
        });
        yy += 120;
      }
      if (h2h.length) {
        head(ctx, yy - 10, S.h2h); yy += 110;
        for (const [d, hs, as, flip] of h2h) {
          const a = flip ? m.away : m.home, b = flip ? m.home : m.away;
          ctx.fillStyle = c.muted; ctx.font = `400 28px ${mono}`; ctx.fillText(d.slice(0, 4), PAD + 36, yy);
          ctx.fillStyle = c.ink; ctx.font = `400 30px ${display}`; ctx.textAlign = 'right'; ctx.fillText(fit(ctx, a.name, 300), mid - 70, yy);
          ctx.textAlign = 'center'; ctx.font = `600 32px ${mono}`; ctx.fillText(`${hs}-${as}`, mid, yy);
          ctx.textAlign = 'left'; ctx.font = `400 30px ${display}`; ctx.fillText(fit(ctx, b.name, 300), mid + 70, yy);
          yy += 52;
        }
      }
    });
  }

  const TOP = 560, GAPB = 24;
  const H = TOP + blocks.reduce((n, b) => n + b.h + GAPB, 0) + FOOT + 20;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = c.canvas; ctx.fillRect(0, 0, W, H);
  await drawPitch(ctx, TOP - 40, c, 0.5, false);
  const onBand = '#f7f9fa', onBandMuted = '#bcd5d9';
  ctx.fillStyle = onBandMuted; ctx.font = `500 32px ${display}`;
  ctx.fillText('เปิดบอล', PAD, 80);
  ctx.textAlign = 'right';
  ctx.fillText(fit(ctx, [m.league, m.rd ? roundName(m.rd, lang) : ''].filter(Boolean).join(', '), W - PAD * 2 - 200), W - PAD, 80);
  ctx.textAlign = 'center';
  // Crests and names either side, the score (or kick-off time) in the middle.
  for (const [side, img, x] of [[m.home, hc, 230], [m.away, ac, W - 230]]) {
    if (img) ctx.drawImage(img, x - 80, 140, 160, 160);
    else { ctx.fillStyle = c.line; ctx.beginPath(); ctx.arc(x, 220, 70, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = onBand; ctx.font = `600 42px ${display}`;
    ctx.fillText(fit(ctx, side.name, 380), x, 370);
  }
  ctx.fillStyle = onBand;
  if (done) { ctx.font = `600 120px ${mono}`; ctx.fillText(`${m.home.score}-${m.away.score}`, mid, 265); }
  else { ctx.font = `500 88px ${mono}`; ctx.fillText(timeLabel(m.date, tz), mid, 255); }
  ctx.fillStyle = onBandMuted; ctx.font = `400 32px ${display}`;
  const status = m.status === 'live' ? (m.clock || S.live) : done ? (m.detail ? S[m.detail] : S.ft) : '';
  ctx.fillText([status, dayLabel(m.date, lang, tz)].filter(Boolean).join(', '), mid, 440);
  ctx.textAlign = 'left';

  let y = TOP;
  for (const b of blocks) {
    ctx.fillStyle = c.paper; roundRect(ctx, PAD, y, W - PAD * 2, b.h, 16); ctx.fill();
    ctx.strokeStyle = c.rule; ctx.lineWidth = 2; ctx.stroke();
    b.draw(ctx, y);
    y += b.h + GAPB;
  }
  await drawFoot(ctx, H, c, display, S);
  return cv;
}

export const toBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
export const fileName = (i, n) => `perdball${n > 1 ? `-${i + 1}` : ''}.png`;
export const pickKey = teamKey;
