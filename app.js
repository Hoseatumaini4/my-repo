// Sign-in, navigation, progress sync, time tracking and reports.
const SESSION = 'lab_session';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
let session = store.get(SESSION, null), page = 'home', range = 'week';

/* ---------- account ---------- */
async function auth(grant, body) {
  const r = await fetch(`${CFG.url}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: CFG.key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error_description || j.msg || 'Sign-in failed.'), { status: r.status });
  save(j);
}
async function register(body) {
  const r = await fetch(`${CFG.url}/auth/v1/signup`, {
    method: 'POST', headers: { apikey: CFG.key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const known = /already/i.test(j.msg || j.error_code || '');
    throw Object.assign(new Error(known ? 'That email already has an account. Sign in instead.' : j.msg || 'Could not create the account.'), { status: r.status });
  }
  if (!j.access_token) return false;          // the project asks for email confirmation
  save(j);
  return true;
}
function save(j) {
  session = { token: j.access_token, refresh: j.refresh_token, until: Date.now() + (j.expires_in - 60) * 1000, email: j.user.email };
  store.set(SESSION, session);
}
let renewing;
async function token() {
  if (!session) throw new Error('Signed out');
  if (Date.now() > session.until) {
    renewing = renewing || auth('refresh_token', { refresh_token: session.refresh }).finally(() => renewing = null);
    try { await renewing; } catch (e) { if (e.status === 400 || e.status === 401) signOut(); throw e; }
  }
  return session.token;
}
async function api(path, opts = {}) {
  const r = await fetch(CFG.url + '/rest/v1/' + path, { ...opts,
    headers: { apikey: CFG.key, authorization: 'Bearer ' + await token(), 'content-type': 'application/json', ...opts.headers } });
  if (!r.ok) throw new Error(r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
function signOut() {
  flush();
  [SESSION, 'lab', 'lab_queue', 'lab_dirty', 'lab_last', 'lab_visit', 'lab_files', 'lab_draft_python', 'lab_draft_r', 'lab_draft_sql'].forEach(store.del);
  location.reload();
}

/* ---------- progress ---------- */
async function loadProgress() {
  const dirty = store.get('lab_dirty', {});
  for (const [id, d] of Object.entries(dirty)) await dbDoc(id).set(d);
  (await api('lab_user_progress?select=item_id,data')).forEach(r => { if (timers[r.item_id] === undefined) prog[r.item_id] = r.data; });
  local();
}

/* ---------- time tracking ---------- */
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let lastInput = Date.now(), pending = null, lastTick = Date.now();
['pointerdown', 'keydown', 'scroll', 'pointermove', 'touchstart'].forEach(n => addEventListener(n, () => lastInput = Date.now(), { passive: true, capture: true }));
function visitId() {
  let v = store.get('lab_visit', null);
  if (!v || Date.now() - v.seen > 30 * 60000) v = { id: crypto.randomUUID() };   // 30 minutes away starts a new visit
  v.seen = Date.now(); store.set('lab_visit', v);
  return v.id;
}
function here() {
  if (page === 'learn' && cur) return { p_item: cur.id, p_course: cur.track, p_title: cur.title };
  if (page === 'play') return { p_item: 'play', p_course: 'Playground', p_title: 'My own data' };
  const name = { home: 'Home', job: 'Job tickets', reports: 'Reports' }[page] || 'Home';
  return { p_item: page, p_course: 'App pages', p_title: name };
}
function flush() {
  if (pending && pending.p_seconds >= 1) {
    const q = store.get('lab_queue', []); q.push({ ...pending, p_seconds: Math.round(pending.p_seconds) });
    store.set('lab_queue', q.slice(-300));
  }
  pending = null;
  return send();
}
let sending;
function send() {
  return sending = sending || (async () => {
    let q;
    while (session && (q = store.get('lab_queue', [])).length) {
      await api('rpc/lab_ping', { method: 'POST', body: JSON.stringify(q[0]), keepalive: true });
      store.set('lab_queue', store.get('lab_queue', []).slice(1));
    }
  })().catch(() => {}).finally(() => sending = null);
}
function tick() {
  const now = Date.now(), gap = Math.min((now - lastTick) / 1000, 6);
  lastTick = now;
  // Count only while the page is on screen and used in the last 3 minutes.
  if (!session || document.visibilityState !== 'visible' || now - lastInput > 180000) return;
  const at = here();
  if (pending && (pending.p_item !== at.p_item || pending.p_seconds >= 30)) flush();
  pending = pending || { p_visit: visitId(), p_day: today(), ...at, p_seconds: 0 };
  pending.p_seconds += gap;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else lastTick = Date.now(); });

/* ---------- code runs ---------- */
function track_run(e, ok) {
  if (!session) return;
  api('rpc/lab_run', { method: 'POST', body: JSON.stringify({ p_day: today(), p_item: e.id, p_course: e.track, p_title: e.title, p_ok: ok }) }).catch(() => {});
}

/* ---------- navigation and home ---------- */
const clock = s => s < 60 ? `${Math.round(s)} sec` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
function go(v) {
  flush(); page = v;
  ['home', 'learn', 'play', 'job', 'reports'].forEach(n => $('v-' + n).hidden = n !== v);
  document.querySelectorAll('.tabs button').forEach(b => b.toggleAttribute('aria-current', false));
  document.querySelector(`.tabs [data-v="${v}"]`).setAttribute('aria-current', 'page');
  if (v === 'home') home();
  if (v === 'reports') report();
  if (v === 'play') playground();
  if (v === 'learn') ghost();
  scrollTo(0, 0);
}
const HUES = { SQL: '#2563eb', Python: '#d97706', R: '#7c3aed', Spark: '#ea580c', Hadoop: '#ca8a04', Cloud: '#0891b2',
  'App development': '#db2777', 'Machine learning': '#059669', Projects: '#e11d48', Statistics: '#4f46e5' };
const SHORT = { SQL: 'SQL', Python: 'Py', R: 'R', Spark: 'Sp', Hadoop: 'Hd', Cloud: 'Cl', 'App development': 'App', 'Machine learning': 'ML', Projects: 'Pr', Statistics: 'St' };
function courses() {
  return [...BOOKS.map(b => ({ key: 'book:' + b.id, name: b.title, items: b.chapters, kind: 'Books' })),
    ...TR.map(t => ({ key: t, name: t, items: D.ex.filter(e => e.track === t), kind: 'Extra practice' }))];
}
function openCourse(c) {
  track = c.key; $('skill').value = 'All';
  go('learn');
  open(c.items.find(e => !prog[e.id]?.done) || c.items[0]);
}
function home() {
  for (const [kind, box] of [['Books', 'h-books'], ['Extra practice', 'h-extra']])
    $(box).replaceChildren(...courses().filter(c => c.kind === kind).map(c => {
      const n = c.items.filter(e => prog[e.id]?.done).length;
      const total = c.items.reduce((t, e) => t + (e.practices?.length || 0), 0);
      const solved = c.items.reduce((t, e) => t + (e.practices || []).filter((p, i) => prog[e.id + 'p' + (i + 1)]?.done).length, 0);
      const b = el('button', null, 'card course');
      b.style.setProperty('--c', HUES[c.name] || '#4f46e5');
      const bar = el('div', null, 'track'), fill = el('i'); fill.style.width = 100 * n / c.items.length + '%'; bar.append(fill);
      b.append(el('span', SHORT[c.name] || c.name.slice(0, 2), 'badge'), el('h3', c.name), bar, el('span', `${n} of ${c.items.length} done`, 'note'));
      if (total) b.append(el('span', `${solved} of ${total} practices solved`, 'note'));
      b.onclick = () => openCourse(c);
      return b;
    }));
  const last = store.get('lab_last', null), all = courses().flatMap(c => c.items.flatMap(e => [e, ...(e.practices || []).map((p, i) => practiceItem(e, i))].map(x => ({ c, e: x }))));
  const hit = all.find(x => x.e.id === last) || all[0];
  if (hit) {
    $('resume-title').textContent = `${hit.c.name}: ${hit.e.title}`;
    $('resume').onclick = () => { track = hit.c.key; $('skill').value = 'All'; go('learn'); open(hit.e); };
  }
  planHome();
  fetchRange('week').then(d => $('h-week').textContent = `This week: ${clock(sum(d.visits))} studied over ${new Set(d.visits.map(v => v.day)).size} day(s).`)
    .catch(() => $('h-week').textContent = '');
}

/* ---------- reports ---------- */
const sum = rows => rows.reduce((a, r) => a + r.seconds, 0);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function bounds(name) {
  const now = new Date(), monday = addDays(now, -((now.getDay() + 6) % 7)), month = new Date(now.getFullYear(), now.getMonth(), 1);
  if (name === 'today') return [now, now];
  if (name === 'yesterday') return [addDays(now, -1), addDays(now, -1)];
  if (name === 'week') return [monday, addDays(monday, 6)];
  if (name === 'lastweek') return [addDays(monday, -7), addDays(monday, -1)];
  if (name === 'month') return [month, new Date(now.getFullYear(), now.getMonth() + 1, 0)];
  if (name === 'lastmonth') return [new Date(now.getFullYear(), now.getMonth() - 1, 1), addDays(month, -1)];
  return [null, now];
}
async function pages(path) {          // the database returns at most 1000 rows at a time
  let all = [], got;
  do { got = await api(`${path}&limit=1000&offset=${all.length}`); all = all.concat(got); } while (got.length === 1000);
  return all;
}
async function fetchRange(name) {
  await flush();
  const [from, to] = bounds(name), q = (from ? `&day=gte.${today(from)}` : '') + `&day=lte.${today(to)}`;
  const [visits, items] = await Promise.all([
    pages('lab_visits?select=day,seconds,started_at&order=started_at' + q),
    pages('lab_activity?select=day,item_id,course,title,seconds,runs,passed&order=day,item_id' + q)]);
  return { visits, items, from: from || (visits[0] ? new Date(visits[0].day + 'T00:00') : new Date()), to };
}
function group(rows, key) {
  const m = new Map();
  rows.forEach(r => { const g = m.get(r[key]) || { ...r, seconds: 0, runs: 0, passed: 0 }; g.seconds += r.seconds; g.runs += r.runs || 0; g.passed += r.passed || 0; m.set(r[key], g); });
  return [...m.values()].sort((a, b) => b.seconds - a.seconds);
}
function grid(head, rows) {
  const w = el('div', null, 'tw'), t = el('table', null, 'full'), h = el('tr');
  head.forEach(c => h.append(el('th', c))); t.append(h);
  rows.forEach(r => { const tr = el('tr'); r.forEach(c => tr.append(el('td', c))); t.append(tr); });
  w.append(t);
  return w;
}
let shownReport = null;
async function report() {
  const box = $('r-body'), name = range;
  document.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === name));
  box.replaceChildren(el('p', 'Loading your report…', 'note'));
  let d;
  try { d = await fetchRange(name); } catch { box.replaceChildren(el('p', 'The report needs a connection. Try again when you are online.', 'bad')); return; }
  if (name !== range) return;
  shownReport = d;
  const first = today(d.from), last = today(d.to);
  const finished = Object.entries(prog).filter(([, p]) => p.done && p.doneAt && p.doneAt >= first && p.doneAt <= last);
  const solved = finished.filter(([id]) => /p\d$/.test(id)).length, done = finished.length - solved;
  const runs = d.items.reduce((a, i) => a + (i.runs || 0), 0), passed = d.items.reduce((a, i) => a + (i.passed || 0), 0);
  const days = new Set(d.visits.map(v => v.day)).size;
  const tiles = el('div', null, 'grid');
  [[clock(sum(d.visits)), 'time studied'], [d.visits.length, 'visits'], [days, 'days active'], [done, 'lessons completed'], [solved, 'practices solved'], [runs, 'code runs'], [passed, 'correct runs']].forEach(([v, l]) => {
    const t = el('div', null, 'card tile'); t.append(el('b', v), el('span', l)); tiles.append(t);
  });
  box.replaceChildren(el('p', `${d.from.toDateString()} to ${d.to.toDateString()}`, 'note'), tiles);
  const planBox = el('div'); box.append(planBox); planReport(planBox, name);
  if (!d.visits.length) { box.append(el('p', 'No study time recorded in this period yet.')); return; }

  // One bar per day; long ranges are grouped by month.
  const byMonth = (d.to - d.from) / 864e5 > 62, points = [];
  for (let day = d.from; day <= d.to; day = byMonth ? new Date(day.getFullYear(), day.getMonth() + 1, 1) : addDays(day, 1)) {
    const k = today(day).slice(0, byMonth ? 7 : 10);
    points.push({ label: byMonth ? day.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      seconds: sum(d.visits.filter(v => v.day.startsWith(k))) });
  }
  const max = Math.max(...points.map(p => p.seconds), 1), chart = el('div', null, 'chart'), card = el('section');
  points.forEach(p => {
    const c = el('div'), bar = el('i'); c.tabIndex = 0; c.dataset.tip = `${p.label}: ${clock(p.seconds)}`; c.setAttribute('aria-label', c.dataset.tip);
    bar.style.height = p.seconds ? Math.max(2, 100 * p.seconds / max) + '%' : '0'; c.append(bar); chart.append(c);
  });
  const axis = el('div', null, 'axis'); axis.append(el('span', points[0].label), el('span', `tallest bar: ${clock(max)}`), el('span', points.at(-1).label));
  const tableView = el('details'); tableView.append(el('summary', 'Show as a table'), grid([byMonth ? 'Month' : 'Day', 'Time'], points.map(p => [p.label, clock(p.seconds)])));
  card.append(el('h3', byMonth ? 'Time per month' : 'Time per day'), chart, axis, tableView);

  const by = el('section'); by.append(el('h3', 'Time per course'), grid(['Course', 'Time'], group(d.items, 'course').map(g => [g.course, clock(g.seconds)])));
  const lessons = d.items.filter(i => i.course !== 'App pages');
  const top = el('section'); top.append(el('h3', 'Lessons you spent most time on'),
    grid(['Lesson', 'Course', 'Time', 'Runs', 'Correct'], group(lessons, 'item_id').slice(0, 15).map(g => [g.title, g.course, clock(g.seconds), g.runs, g.passed])));
  const log = el('section');
  log.append(el('h3', 'Your activity, day by day'), grid(['Day', 'What you did', 'Time', 'Runs'],
    [...lessons].sort((x, y) => y.day.localeCompare(x.day)).slice(0, 40).map(i => [i.day, `${i.course}: ${i.title}${prog[i.item_id]?.done ? ' ✓' : ''}`, clock(i.seconds), i.runs || 0])));
  const work = el('div', null, 'work'); work.append(card, by, top, log); box.append(work);
}
function download() {
  if (!shownReport) return;
  const cell = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = ['day,course,lesson,minutes', ...shownReport.items.map(i => [i.day, i.course, i.title, (i.seconds / 60).toFixed(1)].map(cell).join(','))].join('\n');
  const a = el('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `study_report_${range}_${today()}.csv`; a.click();
}

/* ---------- start ---------- */
async function start() {
  $('login').hidden = true; $('app').hidden = false; $('who').textContent = session.email;
  go('home');
  setInterval(tick, 5000);
  try {
    await api('rpc/lab_join', { method: 'POST', body: '{}' });
    await loadProgress();
    $('save').textContent = 'Synced with your account.';
  } catch { $('save').textContent = 'Offline: progress is kept on this device and syncs later.'; }
  open(cur); if (page === 'home') home();
}
function wire() {
  dbDoc = id => ({ set: async d => {
    const dirty = store.get('lab_dirty', {});
    dirty[id] = d; store.set('lab_dirty', dirty);          // kept until the database has it
    await api('lab_user_progress', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ item_id: id, data: d, updated_at: new Date().toISOString() }) });
    const now = store.get('lab_dirty', {}); delete now[id]; store.set('lab_dirty', now);
  } });
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { range = b.dataset.r; report(); });
  $('r-csv').onclick = download;
  $('out-btn').onclick = async () => { await flush(); signOut(); };
  let creating = false;
  $('swap').onclick = () => {
    creating = !creating;
    $('login-sub').textContent = creating ? 'Create your free account. Your progress and study time are saved to it.' : 'Sign in to keep your progress and study reports.';
    $('login-btn').textContent = creating ? 'Create account' : 'Sign in';
    $('swap').textContent = creating ? 'I already have an account' : 'New here? Create an account';
    $('password').autocomplete = creating ? 'new-password' : 'current-password';
    $('password').minLength = creating ? 8 : 0;
    $('login-note').textContent = '';
  };
  $('login-form').onsubmit = async e => {
    e.preventDefault();
    const note = $('login-note'), btn = $('login-btn');
    note.textContent = ''; btn.disabled = true;
    try {
      const body = { email: $('email').value.trim(), password: $('password').value };
      if (creating && !await register(body)) note.textContent = 'Check your email to confirm the account, then sign in.';
      else {
        if (!creating) await auth('password', body);
        $('password').value = ''; start();
      }
    } catch (err) {
      note.textContent = creating && err.status ? err.message
        : err.status === 400 ? 'Email or password is not right.' : 'Could not connect. Check your connection and try again.';
    }
    btn.disabled = false;
  };
}
