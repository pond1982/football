// ESPN's unofficial public JSON, parsed the same way by the daily build (scripts/update.mjs)
// and by the page (app.js), which asks ESPN directly for live scores and match details.

export const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
export const iso = (d) => { const t = new Date(d); return isNaN(t) ? null : t.toISOString(); };
export const httpUrl = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u) ? u : '');
export const espnLogo = (u) => {
  const m = /espncdn\.com(\/i\/(?:teamlogos|leaguelogos)\/.+\.png)/.exec(u || '');
  return m ? `https://a.espncdn.com/combiner/i?img=${m[1]}&h=64&w=64` : httpUrl(u);
};

export function espnStatus(type = {}) {
  const n = type.name || '';
  if (/POSTPONED|DELAYED|SUSPENDED/.test(n)) return { status: 'postponed' };
  if (/CANCEL|ABANDON/.test(n)) return { status: 'canceled' };
  if (type.state === 'post') return { status: 'ft', detail: /PEN/.test(n) ? 'pens' : /AET/.test(n) ? 'aet' : '' };
  if (type.state === 'in') return { status: 'live' };
  return { status: 'sched' };
}

export function espnEvent(ev) {
  const c = ev.competitions?.[0];
  if (!c) return null;
  const raw = (ha) => c.competitors?.find((x) => x.homeAway === ha);
  const side = (ha) => {
    const t = raw(ha);
    if (!t) return null;
    const score = t.score === undefined || t.score === null || t.score === '' ? null : Number(t.score);
    const out = { name: t.team?.shortDisplayName || t.team?.displayName || '?', full: t.team?.displayName || '', logo: espnLogo(t.team?.logo), score: Number.isFinite(score) ? score : null };
    // ESPN lists form newest first; the site keeps it oldest first.
    if (typeof t.form === 'string' && t.form) out.form = [...t.form.slice(0, 5)].reverse().join('');
    return out;
  };
  const home = side('home'), away = side('away');
  const date = iso(ev.date);
  if (!home || !away || !date) return null;
  const st = espnStatus(ev.status?.type);
  if (st.status === 'sched') { home.score = null; away.score = null; }
  const m = { id: `e${ev.id}`, date, ...st, home, away, venue: c.venue?.fullName || '' };
  if (st.status === 'live') m.clock = String(ev.status?.type?.shortDetail || ev.status?.displayClock || '').slice(0, 12);
  // Goals and red cards only: enough to tell the story of a match in a few lines.
  const homeId = raw('home')?.team?.id;
  const evs = (c.details || []).filter((d) => !d.shootout && (d.scoringPlay || d.redCard)).map((d) => ({
    t: String(d.clock?.displayValue || '').slice(0, 8),
    k: d.redCard ? 'rc' : d.ownGoal ? 'og' : d.penaltyKick ? 'pen' : 'goal',
    s: d.team?.id === homeId ? 'h' : 'a',
    who: String(d.athletesInvolved?.[0]?.displayName || '').slice(0, 60),
  }));
  if (evs.length) m.ev = evs;
  return m;
}

// The match summary: team statistics and starting line-ups. Returns null when there is nothing to show.
export function parseSummary(j) {
  const comp = j?.header?.competitions?.[0];
  const homeId = comp?.competitors?.find((x) => x.homeAway === 'home')?.id;
  const KEYS = ['possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'foulsCommitted', 'yellowCards'];
  const box = j?.boxscore?.teams || [];
  const of = (t) => Object.fromEntries((t?.statistics || []).map((s) => [s.name, s.displayValue]));
  const h = of(box.find((t) => t.team?.id === homeId)), a = of(box.find((t) => t.team?.id !== homeId));
  const stats = KEYS.filter((k) => h[k] !== undefined && a[k] !== undefined).map((k) => ({ k, h: String(h[k]).slice(0, 8), a: String(a[k]).slice(0, 8) }));
  const xi = (ha) => {
    const r = (j?.rosters || []).find((x) => x.homeAway === ha);
    const players = (r?.roster || []).filter((p) => p.starter).map((p) => ({ j: String(p.jersey || '').slice(0, 3), n: String(p.athlete?.displayName || '').slice(0, 60) })).filter((p) => p.n);
    return players.length ? { formation: String(r.formation || '').slice(0, 12), players } : null;
  };
  const out = { stats, h: xi('home'), a: xi('away') };
  return out.stats.length || out.h || out.a ? out : null;
}
