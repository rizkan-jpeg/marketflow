// MarketFlow — marketing dashboard demo. Every number is generated from a fixed seed (dummy data).
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const nf = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.round(n).toLocaleString('en-US');
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const CH = {
  Instagram: { c: '#d9467a', eng: 4.8 }, TikTok: { c: '#121212', eng: 6.1 }, LinkedIn: { c: '#2f6fd6', eng: 2.9 },
  Email: { c: '#2f9e6e', eng: 3.6 }, YouTube: { c: '#e0a100', eng: 3.2 },
};

// ---------- Generated analytics ----------
function series(days) {
  const r = rng(42), out = [], end = new Date();
  for (let i = 2 * days - 1; i >= 0; i--) {
    const d = new Date(end); d.setDate(d.getDate() - i);
    const t = (2 * days - i) / (2 * days), wk = [0.82, 1, 1.05, 1.02, 1.08, 1.18, 0.9][d.getDay()];
    const sessions = Math.round((2600 + 900 * t) * wk * (0.88 + r() * 0.24));
    const conv = Math.round(sessions * (0.026 + r() * 0.012));
    out.push({ date: iso(d), sessions, conv, reach: Math.round(sessions * (5.5 + r() * 2)), spend: Math.round(1.1e6 + r() * 6e5), revenue: conv * (68000 + r() * 30000) });
  }
  return { prev: out.slice(0, days), cur: out.slice(days) };
}
const sum = (a, k) => a.reduce((s, x) => s + x[k], 0);

let days = 30, charts = {};
Chart.defaults.font.family = 'Geist, system-ui, sans-serif';
Chart.defaults.color = '#6f6c66';
Chart.defaults.plugins.legend.display = false;

function spark(vals) {
  const max = Math.max(...vals), min = Math.min(...vals), w = 120, h = 34;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 3 - ((v - min) / (max - min || 1)) * (h - 6)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}
function renderOverview() {
  const { prev, cur } = series(days);
  const k = [
    ['Total reach', sum(cur, 'reach'), sum(prev, 'reach'), cur.map(x => x.reach), nf],
    ['Website sessions', sum(cur, 'sessions'), sum(prev, 'sessions'), cur.map(x => x.sessions), nf],
    ['Conversions', sum(cur, 'conv'), sum(prev, 'conv'), cur.map(x => x.conv), nf],
    ['ROAS', sum(cur, 'revenue') / sum(cur, 'spend'), sum(prev, 'revenue') / sum(prev, 'spend'), cur.map(x => x.revenue / x.spend), v => v.toFixed(2) + '×'],
  ];
  $('#kpis').innerHTML = k.map(([l, v, p, s, f], i) => { const d = (v - p) / p * 100; return `<article class="kpi" style="animation-delay:${i * 60}ms">
    <span class="lbl">${l}<span>${days}D</span></span><span class="val">${f(v)}</span>
    <span class="delta ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '↑' : '↓'} ${Math.abs(d).toFixed(1)}% vs prev.</span>${spark(s)}</article>`; }).join('');
  $('#traffic-sub').textContent = `Last ${days} days · conversion rate ${(sum(cur, 'conv') / sum(cur, 'sessions') * 100).toFixed(2)}%`;

  const labels = cur.map(x => new Date(x.date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const traffic = { labels, datasets: [
    { data: cur.map(x => x.sessions), borderColor: '#121212', backgroundColor: 'rgba(18,18,18,.06)', fill: true, tension: .35, pointRadius: 0, borderWidth: 2, yAxisID: 'y' },
    { data: cur.map(x => x.conv), borderColor: '#ff5b1f', tension: .35, pointRadius: 0, borderWidth: 2, yAxisID: 'y1' }] };
  const r = rng(days), srcVals = [38 + r() * 6, 24 + r() * 5, 17 + r() * 4, 12 + r() * 3, 6 + r() * 2];
  const srcNames = ['Organic social', 'Paid social', 'Search', 'Email', 'Direct'], srcCols = ['#ff5b1f', '#121212', '#2f6fd6', '#2f9e6e', '#cfcac2'];
  const tot = srcVals.reduce((a, b) => a + b);
  $('#src-list').innerHTML = srcNames.map((n, i) => `<li><i style="background:${srcCols[i]}"></i>${n}<b>${(srcVals[i] / tot * 100).toFixed(1)}%</b></li>`).join('');
  const chEng = Object.entries(CH).map(([n, c]) => +(c.eng * (0.85 + r() * 0.3)).toFixed(2));

  if (!charts.traffic) {
    charts.traffic = new Chart($('#c-traffic'), { type: 'line', data: traffic, options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } }, y: { grid: { color: '#eeece8' }, ticks: { callback: nf } }, y1: { position: 'right', grid: { display: false } } } } });
    charts.sources = new Chart($('#c-sources'), { type: 'doughnut', data: { labels: srcNames, datasets: [{ data: srcVals, backgroundColor: srcCols, borderWidth: 0 }] }, options: { maintainAspectRatio: false, cutout: '72%' } });
    charts.channels = new Chart($('#c-channels'), { type: 'bar', data: { labels: Object.keys(CH), datasets: [{ data: chEng, backgroundColor: Object.values(CH).map(c => c.c), borderRadius: 6, barThickness: 22 }] },
      options: { maintainAspectRatio: false, indexAxis: 'y', scales: { x: { grid: { color: '#eeece8' }, ticks: { callback: v => v + '%' } }, y: { grid: { display: false } } } } });
  } else {
    charts.traffic.data = traffic; charts.traffic.update();
    charts.sources.data.datasets[0].data = srcVals; charts.sources.update();
    charts.channels.data.datasets[0].data = chEng; charts.channels.update();
  }

  const top = posts.filter(p => p.status === 'Published').map(p => { const rr = rng(p.title.length * 97 + p.date.charCodeAt(9)); return { ...p, reach: Math.round(4000 + rr() * 26000), eng: CH[p.channel].eng * (0.7 + rr() * 0.8) }; })
    .sort((a, b) => b.reach - a.reach).slice(0, 5);
  $('#top-posts').innerHTML = top.length ? top.map(p => `<tr><td>${esc(p.title)}</td><td><span class="ch" style="--c:${CH[p.channel].c}">${p.channel}</span></td><td class="r">${nf(p.reach)}</td><td class="r">${p.eng.toFixed(1)}%</td></tr>`).join('')
    : '<tr><td colspan="4" class="muted">No published posts yet.</td></tr>';
}

// ---------- Content calendar ----------
const KEY = 'marketflow-posts';
function seedPosts() {
  const t = new Date(), mk = (off, title, channel, status, time = '10:00') => { const d = new Date(t); d.setDate(t.getDate() + off); return { id: crypto.randomUUID(), date: iso(d), time, title, channel, status: off < 0 ? 'Published' : status, notes: '' }; };
  return [
    mk(-12, 'Behind the roast — reel', 'Instagram', 'Published'), mk(-10, 'Hiring: barista trainee', 'LinkedIn', 'Published', '09:00'),
    mk(-8, 'Latte art in 15 seconds', 'TikTok', 'Published', '19:00'), mk(-6, 'Monthly newsletter #11', 'Email', 'Published', '08:00'),
    mk(-4, 'Farm visit: Gayo highlands', 'YouTube', 'Published', '17:00'), mk(-3, 'Customer of the week', 'Instagram', 'Published'),
    mk(-1, 'Cold brew launch teaser', 'TikTok', 'Published', '19:30'), mk(0, 'Cold brew launch day', 'Instagram', 'Scheduled', '11:00'),
    mk(1, 'Launch recap carousel', 'Instagram', 'Scheduled'), mk(3, 'Brewing guide: V60', 'YouTube', 'Draft', '16:00'),
    mk(5, 'Q4 growth lessons', 'LinkedIn', 'Draft', '08:30'), mk(7, 'Weekend promo', 'Email', 'Scheduled', '07:00'),
    mk(9, 'Duet challenge', 'TikTok', 'Idea'), mk(14, 'Year-end favourites', 'Instagram', 'Idea'),
  ];
}
let posts = JSON.parse(localStorage.getItem(KEY) || 'null') || seedPosts();
const savePosts = () => localStorage.setItem(KEY, JSON.stringify(posts));
savePosts();
let view = new Date(); view.setDate(1);
const shown = new Set(Object.keys(CH));

$('#ch-filter').innerHTML = Object.entries(CH).map(([n, c]) => `<button class="chip" style="--c:${c.c}" data-ch="${n}" aria-pressed="true">${n}</button>`).join('');
$('#ch-filter').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  shown.has(b.dataset.ch) ? shown.delete(b.dataset.ch) : shown.add(b.dataset.ch);
  b.setAttribute('aria-pressed', shown.has(b.dataset.ch)); renderCalendar();
});
function renderCalendar() {
  $('#month').textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const start = new Date(view); start.setDate(1 - ((view.getDay() + 6) % 7)); // weeks start Monday
  const todayIso = iso(new Date()), cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const ds = iso(d), list = posts.filter(p => p.date === ds && shown.has(p.channel)).sort((a, b) => a.time.localeCompare(b.time));
    cells.push(`<div class="day ${d.getMonth() !== view.getMonth() ? 'out' : ''} ${ds === todayIso ? 'today' : ''}" data-date="${ds}" role="button" tabindex="0" aria-label="${d.toDateString()}, ${list.length} posts">
      <span class="n">${d.getDate()}</span>
      ${list.slice(0, 3).map(p => `<button class="post ${p.status === 'Published' ? 'pub' : ''}" style="--c:${CH[p.channel].c}" data-id="${p.id}" title="${esc(p.title)} · ${p.status}">${p.time} ${esc(p.title)}</button>`).join('')}
      ${list.length > 3 ? `<span class="more">+${list.length - 3} more</span>` : ''}</div>`);
  }
  $('#cal').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="dow">${d}</div>`).join('') + cells.join('');
}
$('#prev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); renderCalendar(); });
$('#next').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); renderCalendar(); });
$('#today-btn').addEventListener('click', () => { view = new Date(); view.setDate(1); renderCalendar(); });
$('#cal').addEventListener('click', e => {
  const p = e.target.closest('.post'); if (p) return openPost(posts.find(x => x.id === p.dataset.id));
  const d = e.target.closest('.day'); if (d) openPost(null, d.dataset.date);
});
$('#cal').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.day')) openPost(null, e.target.dataset.date); });

// ---------- Post dialog ----------
const dlg = $('#post-dlg'), pf = $('#post-form');
pf.channel.innerHTML = Object.keys(CH).map(c => `<option>${c}</option>`).join('');
let editing = null;
function openPost(p, date) {
  editing = p; pf.reset();
  pf.querySelectorAll('.fld').forEach(f => f.classList.remove('bad')); pf.querySelectorAll('.er').forEach(e => e.textContent = '');
  $('#pd-title').textContent = p ? 'Edit post' : 'New post'; $('#del-post').hidden = !p;
  pf.title.value = p?.title || ''; pf.date.value = p?.date || date || iso(new Date()); pf.time.value = p?.time || '10:00';
  pf.channel.value = p?.channel || 'Instagram'; pf.status.value = p?.status || 'Idea'; pf.notes.value = p?.notes || '';
  dlg.showModal(); pf.title.focus();
}
pf.addEventListener('submit', e => {
  e.preventDefault();
  const errs = { title: pf.title.value.trim().length < 3 ? 'Give the post a short title (3+ characters).' : '', date: !pf.date.value ? 'Pick a date.' : '' };
  let bad = false;
  for (const [k, m] of Object.entries(errs)) { const f = pf[k].closest('.fld'); f.classList.toggle('bad', !!m); f.querySelector('.er').textContent = m; if (m && !bad) { bad = true; pf[k].focus(); } }
  if (bad) return;
  const data = { title: pf.title.value.trim(), date: pf.date.value, time: pf.time.value || '10:00', channel: pf.channel.value, status: pf.status.value, notes: pf.notes.value.trim() };
  if (editing) Object.assign(editing, data); else posts.push({ id: crypto.randomUUID(), ...data });
  savePosts(); dlg.close(); toast(editing ? 'Post updated' : 'Post added to calendar');
  const d = new Date(data.date + 'T00:00'); view = new Date(d.getFullYear(), d.getMonth(), 1);
  if (location.hash !== '#calendar') location.hash = 'calendar'; else render();
});
$('#del-post').addEventListener('click', () => {
  if (!editing || !confirm(`Delete “${editing.title}”?`)) return;
  posts = posts.filter(p => p !== editing); savePosts(); dlg.close(); toast('Post deleted'); render();
});
dlg.addEventListener('click', e => { if (e.target.closest('[data-x]') || e.target === dlg) dlg.close(); });
$('#new-post').addEventListener('click', () => openPost(null));

// ---------- Campaigns ----------
const CAMPS = [
  { name: 'Cold Brew Launch', st: 'live', ch: 'Instagram', budget: 15e6, spent: 9.4e6, reach: 182000, ctr: 2.8 },
  { name: 'Barista Hiring', st: 'live', ch: 'LinkedIn', budget: 4e6, spent: 1.6e6, reach: 24000, ctr: 1.9 },
  { name: 'Latte Art Challenge', st: 'live', ch: 'TikTok', budget: 8e6, spent: 6.9e6, reach: 412000, ctr: 3.6 },
  { name: 'Newsletter Re-engagement', st: 'planned', ch: 'Email', budget: 1.5e6, spent: 0, reach: 0, ctr: 0 },
  { name: 'Gayo Origin Story', st: 'planned', ch: 'YouTube', budget: 10e6, spent: 0, reach: 0, ctr: 0 },
  { name: 'Ramadan Bundle', st: 'ended', ch: 'Instagram', budget: 12e6, spent: 11.8e6, reach: 265000, ctr: 3.1 },
];
function renderCampaigns() {
  $('#camps').innerHTML = CAMPS.map((c, i) => `<article class="camp" style="animation-delay:${i * 50}ms">
    <div class="camp-top"><div><h3>${c.name}</h3><span class="ch" style="--c:${CH[c.ch].c}">${c.ch}</span></div><span class="st ${c.st}">${c.st}</span></div>
    <dl><div><dt>Reach</dt><dd>${c.reach ? nf(c.reach) : '—'}</dd></div><div><dt>CTR</dt><dd>${c.ctr ? c.ctr + '%' : '—'}</dd></div><div><dt>Budget</dt><dd>${(c.budget / 1e6).toFixed(1)}M</dd></div></dl>
    <div><div class="prog"><i data-w="${c.spent / c.budget * 100}%"></i></div><div class="prog-l"><span>Spent Rp ${(c.spent / 1e6).toFixed(1)}M</span><span>${Math.round(c.spent / c.budget * 100)}%</span></div></div>
  </article>`).join('');
  requestAnimationFrame(() => document.querySelectorAll('.prog i').forEach(i => i.style.width = i.dataset.w));
}

// ---------- Routing & chrome ----------
const TITLES = { overview: ['Overview', 'Good morning, Rizkan'], calendar: ['Plan', 'Content calendar'], campaigns: ['Paid & organic', 'Campaigns'] };
function render() {
  const r = TITLES[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';
  document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('on', a.dataset.route === r));
  Object.keys(TITLES).forEach(k => $('#v-' + k).hidden = k !== r);
  [$('#crumb').textContent, $('#title').textContent] = TITLES[r];
  $('#range').hidden = r !== 'overview';
  document.title = `${TITLES[r][1] === TITLES.overview[1] ? 'Overview' : TITLES[r][1]} — MarketFlow`;
  $('#rail').classList.remove('open');
  if (r === 'overview') renderOverview(); else if (r === 'calendar') renderCalendar(); else renderCampaigns();
}
addEventListener('hashchange', render);
$('#range').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  days = +b.dataset.days; document.querySelectorAll('#range button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderOverview();
});
$('#menu-btn').addEventListener('click', () => { const o = $('#rail').classList.toggle('open'); $('#menu-btn').setAttribute('aria-expanded', o); });
$('#reset').addEventListener('click', () => { if (confirm('Reset calendar to demo posts?')) { posts = seedPosts(); savePosts(); render(); toast('Demo data restored'); } });
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
render();
