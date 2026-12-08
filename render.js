// Pure HTML renderers shared by the page (app.js) and the daily build (scripts/update.mjs).
// Everything from a feed goes through esc() before it reaches the page.

export const STR = {
  th: {
    all: 'ทุกลีก', matches: 'โปรแกรมและผล', recent: 'ผลที่ผ่านมา', fixtures: 'โปรแกรม', results: 'ผลบอล', table: 'ตารางคะแนน', news: 'ข่าว',
    today: 'วันนี้', tomorrow: 'พรุ่งนี้', yesterday: 'เมื่อวาน',
    ft: 'จบ', aet: 'ต่อเวลา', pens: 'จุดโทษ', postponed: 'เลื่อน', canceled: 'ยกเลิก', live: 'กำลังแข่ง', awaiting: 'รอผล',
    team: 'ทีม', p: 'แข่ง', w: 'ชนะ', d: 'เสมอ', l: 'แพ้', gd: 'ได้เสีย', pts: 'แต้ม',
    noFixtures: 'ยังไม่มีโปรแกรมในช่วง 3 สัปดาห์ข้างหน้า',
    noMatches: 'ยังไม่มีโปรแกรมหรือผลการแข่งขันในช่วงนี้',
    noTable: 'เลือกลีกด้านบนเพื่อดูตารางคะแนน', noNews: 'ยังไม่มีข่าวใหม่ของลีกนี้',
    updated: 'อัปเดตล่าสุด', thaiTime: 'เวลาไทย', localTime: 'เวลาตามเครื่องของคุณ',
    loadError: 'โหลดข้อมูลล่าสุดไม่ได้', retry: 'ลองใหม่', leagues: 'เลือกลีก', views: 'มุมมอง',
    crestNote: 'ตราสโมสรและชื่อลีกเป็นเครื่องหมายการค้าของเจ้าของ ใช้เพื่อระบุทีมเท่านั้น เว็บนี้ไม่ได้เป็นส่วนหนึ่งของลีกหรือสโมสรใด',
    sources: 'ข้อมูลโปรแกรมจาก ESPN และ TheSportsDB หัวข้อข่าวลิงก์ไปยังต้นทาง',
  },
  en: {
    all: 'All leagues', matches: 'Matches', recent: 'Recent results', fixtures: 'Fixtures', results: 'Results', table: 'Table', news: 'News',
    today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday',
    ft: 'FT', aet: 'AET', pens: 'Pens', postponed: 'Postponed', canceled: 'Cancelled', live: 'Live', awaiting: 'Awaiting result',
    team: 'Team', p: 'P', w: 'W', d: 'D', l: 'L', gd: 'GD', pts: 'Pts',
    noFixtures: 'No fixtures in the next 3 weeks.',
    noMatches: 'No fixtures or results in this period.',
    noTable: 'Pick a league above to see its table.', noNews: 'No recent news for this league.',
    updated: 'Last updated', thaiTime: 'Thai time', localTime: 'your local time',
    loadError: 'Could not load the latest data', retry: 'Try again', leagues: 'Leagues', views: 'Views',
    crestNote: 'Club crests and league names are trademarks of their owners, shown only to identify teams. This site is not affiliated with any league or club.',
    sources: 'Fixture data from ESPN and TheSportsDB. Headlines link to the original publisher.',
  },
};

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const locale = (lang) => (lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB');

const fmtCache = new Map();
function fmt(lang, tz, opts) {
  const key = lang + '|' + (tz || '') + '|' + JSON.stringify(opts);
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat(locale(lang), { ...opts, ...(tz ? { timeZone: tz } : {}) }));
  return fmtCache.get(key);
}
export function dayKey(date, tz) {
  const p = fmt('en', tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(date));
  const g = (t) => p.find((x) => x.type === t).value;
  return `${g('year')}-${g('month')}-${g('day')}`;
}
const timeOf = (date, tz) => fmt('en', tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(date));

export const viewHref = (league, view) => `#/${league}/${view}`;

export function renderLeagueTabs(leagues, current, lang) {
  const tab = (id, label) => `<a class="league-tab" href="${viewHref(id, 'matches')}"${id === current ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  return leagues.map((l) => tab(l.id, lang === 'th' ? l.th : l.name)).join('') + tab('all', STR[lang].all);
}

function crest(side) {
  const u = safeUrl(side.logo);
  return u ? `<img class="crest" src="${esc(u)}" alt="" width="24" height="24" loading="lazy" decoding="async">` : '<span class="crest crest-none" aria-hidden="true"></span>';
}

function matchRow(m, { lang, tz, now, showLeague }) {
  const S = STR[lang];
  let status = m.status;
  // The data is a daily snapshot: a kick-off that has passed without a score is awaiting the next update.
  if ((status === 'sched' || status === 'live') && now - new Date(m.date).getTime() > 0) status = 'awaiting';
  const done = status === 'ft';
  const label = { ft: m.detail ? S[m.detail] : S.ft, postponed: S.postponed, canceled: S.canceled, awaiting: S.awaiting }[status] || '';
  const hs = done ? m.home.score : null, as = done ? m.away.score : null;
  const win = done && hs !== as ? (hs > as ? 'home' : 'away') : '';
  const team = (side, cls) => `<div class="m-team m-${cls}${win && win !== cls ? ' is-lost' : ''}">${cls === 'away' ? crest(side) : ''}<span class="m-name" title="${esc(side.full || side.name)}">${esc(side.name)}</span>${cls === 'home' ? crest(side) : ''}</div>`;
  const score = done
    ? `<div class="m-score"><span class="num">${esc(hs)}</span><span class="m-sep">-</span><span class="num">${esc(as)}</span></div>`
    : '<div class="m-score m-score-none"><span class="m-sep">v</span></div>';
  return `<li class="match is-${status}">
<div class="m-when"><time datetime="${esc(m.date)}">${timeOf(m.date, tz)}</time>${label ? `<span class="m-status">${esc(label)}</span>` : ''}</div>
${team(m.home, 'home')}${score}${team(m.away, 'away')}${showLeague ? `<span class="m-league">${esc(m.league || '')}</span>` : ''}
</li>`;
}

// One sheet: what is coming up first (from today, soonest first), then what has been played
// (newest first). A finished match shows its score, an upcoming one its kick-off time.
export function renderMatches(matches, { lang, tz, now, showLeague = false }) {
  const S = STR[lang];
  const today = dayKey(now, tz), tomorrow = dayKey(now + 86400e3, tz), yesterday = dayKey(now - 86400e3, tz);
  const days = new Map();
  for (const m of matches) {
    const k = dayKey(m.date, tz);
    if (!days.has(k)) days.set(k, []);
    days.get(k).push(m);
  }
  const keys = [...days.keys()].sort();
  if (!keys.length) return `<div class="empty"><p>${esc(S.noMatches)}</p></div>`;
  const day = (k) => {
    const list = days.get(k);
    const rel = k === today ? S.today : k === tomorrow ? S.tomorrow : k === yesterday ? S.yesterday : '';
    const name = fmt(lang, tz, { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(list[0].date));
    return `<section class="day${k === today ? ' is-today' : ''}">
<h3 class="day-head"><span class="day-name">${esc(name)}</span>${rel ? `<span class="day-tag">${esc(rel)}</span>` : ''}</h3>
<ul class="matches">${list.map((m) => matchRow(m, { lang, tz, now, showLeague })).join('')}</ul>
</section>`;
  };
  const upcoming = keys.filter((k) => k >= today), past = keys.filter((k) => k < today).reverse();
  return `<section class="sheet" aria-label="${esc(S.fixtures)}">${upcoming.length ? upcoming.map(day).join('') : `<div class="empty"><p>${esc(S.noFixtures)}</p></div>`}</section>`
    + (past.length ? `<section class="sheet sheet-past"><h2 class="sheet-head">${esc(S.recent)}</h2>${past.map(day).join('')}</section>` : '');
}

export function renderTable(groups, lang) {
  const S = STR[lang];
  if (!groups?.length) return `<div class="empty"><p>${esc(S.noTable)}</p></div>`;
  const signed = (n) => (n > 0 ? `+${n}` : String(n));
  return groups.map((g) => `${g.name ? `<h3 class="group-name">${esc(g.name)}</h3>` : ''}<table class="standings">
<thead><tr><th class="num" scope="col"><span class="visually-hidden">#</span></th><th scope="col">${esc(S.team)}</th><th class="num" scope="col">${esc(S.p)}</th><th class="num wdl" scope="col">${esc(S.w)}</th><th class="num wdl" scope="col">${esc(S.d)}</th><th class="num wdl" scope="col">${esc(S.l)}</th><th class="num" scope="col">${esc(S.gd)}</th><th class="num" scope="col">${esc(S.pts)}</th></tr></thead>
<tbody>${g.rows.map((r) => `<tr><td class="num rank">${esc(r.rank)}</td><th scope="row"><span class="t-team">${crest(r)}<span class="m-name">${esc(r.name)}</span></span></th><td class="num">${esc(r.p)}</td><td class="num wdl">${esc(r.w)}</td><td class="num wdl">${esc(r.d)}</td><td class="num wdl">${esc(r.l)}</td><td class="num">${esc(signed(r.gd))}</td><td class="num pts">${esc(r.pts)}</td></tr>`).join('')}</tbody>
</table>`).join('');
}

export function newsFor(news, league, lang, limit = 12) {
  let items = (news || []).filter((n) => league === 'all' || n.tags?.includes(league));
  if (lang === 'en') items = items.filter((n) => n.lang === 'en');
  else items = [...items.filter((n) => n.lang === 'th'), ...items.filter((n) => n.lang !== 'th')];
  return items.slice(0, limit);
}

function ago(ts, lang, now) {
  const mins = Math.round((new Date(ts).getTime() - now) / 60000);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (Math.abs(mins) < 60) return rtf.format(Math.min(mins, -1), 'minute');
  if (Math.abs(mins) < 1440) return rtf.format(Math.round(mins / 60), 'hour');
  return rtf.format(Math.round(mins / 1440), 'day');
}

export function renderNews(items, { lang, now }) {
  if (!items.length) return `<div class="empty"><p>${esc(STR[lang].noNews)}</p></div>`;
  return `<ul class="news">${items.map((n) => `<li><a href="${esc(safeUrl(n.url))}" target="_blank" rel="noopener noreferrer"${n.lang !== lang ? ` lang="${esc(n.lang)}"` : ''}>${esc(n.t)}</a><span class="news-meta"><span>${esc(n.src)}</span><time datetime="${esc(n.ts)}">${esc(ago(n.ts, lang, now))}</time></span></li>`).join('')}</ul>`;
}

export function renderUpdated(ts, { lang, tz }) {
  return `${esc(STR[lang].updated)} <time datetime="${esc(ts)}">${esc(fmt(lang, tz, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ts)))}</time>`;
}
