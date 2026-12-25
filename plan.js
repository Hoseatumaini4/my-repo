// Study plan: planned time per lesson, time left, target dates, participation grade and written feedback.
const MINUTES = { SQL: 90, Python: 90, R: 100, Spark: 120, Hadoop: 90, Cloud: 100, 'App development': 150, 'Machine learning': 150, Statistics: 150 };
const ORDER = ['Python', 'SQL', 'R', 'Statistics', 'Machine learning', 'Spark', 'Hadoop', 'Cloud', 'App development'];
let spentBy = {};

const goal = () => ({ minutes: 120, days: 6, ...prog.goal });
const perDay = () => goal().minutes * goal().days / 7;      // average minutes per calendar day
const dur = m => clock(Math.round(m) * 60);
const nice = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

function lessonList() {
  const rank = c => { const i = ORDER.indexOf(c.name); return c.kind === 'Books' ? (i < 0 ? 50 : i) : 100; };
  return [...courses()].sort((a, b) => rank(a) - rank(b)).map(c => ({
    name: c.kind === 'Books' ? c.name : c.name + ' (extra practice)',
    items: c.items.flatMap(e => [
      { id: e.id, title: e.title, plan: c.kind === 'Books' ? (MINUTES[c.name] || 90) + 10 * ((e.level || 1) - 1) : 30 },
      ...(e.practices || []).map((p, i) => ({ id: e.id + 'p' + (i + 1), title: `${e.title} · Practice ${i + 1}`, plan: 20 }))]),
  }));
}
function itemState(it) {
  const done = !!prog[it.id]?.done, spent = (spentBy[it.id] || 0) / 60;
  // An unfinished lesson keeps at least 10 minutes, even after its planned time is used up.
  return { ...it, done, spent, left: done ? 0 : Math.max(it.plan - spent, 10) };
}
function planState() {
  let ahead = 0;
  const today0 = new Date(), dateAfter = m => addDays(today0, Math.max(0, Math.ceil(m / perDay()) - 1));
  const list = lessonList().map(c => {
    const items = c.items.map(itemState);
    items.forEach(i => { if (!i.done) { ahead += i.left; i.target = dateAfter(ahead); } });
    const sum = k => items.reduce((a, i) => a + i[k], 0);
    const donePlan = items.filter(i => i.done).reduce((a, i) => a + i.plan, 0);
    return { name: c.name, items, plan: sum('plan'), left: sum('left'), spent: sum('spent'), donePlan, finish: sum('left') ? dateAfter(ahead) : null };
  });
  const sum = k => list.reduce((a, c) => a + c[k], 0);
  return { list, plan: sum('plan'), left: sum('left'), spent: sum('spent'), donePlan: sum('donePlan'), finish: sum('left') ? dateAfter(ahead) : null };
}
async function loadAll() {
  const all = await fetchRange('all');
  spentBy = {};
  all.items.forEach(i => spentBy[i.item_id] = (spentBy[i.item_id] || 0) + i.seconds);
  return all;
}

// Participation in one period: 50% study time, 25% days active, 25% work finished.
function score(all, from, to) {
  const now = today(), first = all.visits.map(v => v.day).sort()[0] || now;
  const a = today(from) > first ? today(from) : first, b = today(to) < now ? today(to) : now;
  if (a > b) return null;                                  // before the first day of study
  const days = Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5) + 1;
  const inside = d => d >= a && d <= b;
  const visits = all.visits.filter(v => inside(v.day)), acts = all.items.filter(i => inside(i.day) && i.course !== 'App pages');
  const minutes = visits.reduce((t, v) => t + v.seconds, 0) / 60, active = new Set(visits.map(v => v.day)).size;
  const expected = days === 1 ? goal().minutes : days * perDay(), expectedDays = days === 1 ? 1 : days * goal().days / 7;
  const finished = lessonList().flatMap(c => c.items).filter(i => prog[i.id]?.done && prog[i.id].doneAt && inside(prog[i.id].doneAt));
  const worked = finished.reduce((t, i) => t + i.plan, 0);
  const points = Math.round(50 * Math.min(1, minutes / expected) + 25 * Math.min(1, active / expectedDays) + 25 * Math.min(1, worked / expected));
  const grade = points >= 80 ? 'A' : points >= 70 ? 'B' : points >= 60 ? 'C' : points >= 50 ? 'D' : 'E';
  return { a, b, days, minutes, active, expected, expectedDays, finished, worked, points, grade, acts,
    runs: acts.reduce((t, i) => t + (i.runs || 0), 0), passed: acts.reduce((t, i) => t + (i.passed || 0), 0) };
}
function feedback(s, prev, plan, over) {
  const out = [], share = pct(s.minutes, s.expected);
  out.push(!s.minutes ? `No study was recorded. ${over ? 'Start' : 'You can still start'} with one short lesson.`
    : share >= 100 ? `Time goal met: ${dur(s.minutes)} of ${dur(s.expected)} (${share}%).`
    : `You studied ${dur(s.minutes)} of ${dur(s.expected)} (${share}%), so ${dur(s.expected - s.minutes)} ${over ? 'was missed' : 'is still to do'}.`);
  if (s.days > 1) out.push(`You were active on ${s.active} of ${s.days} day(s). The goal is about ${Math.max(1, Math.round(s.expectedDays))}.`);
  out.push(s.finished.length ? `Finished: ${s.finished.length} lesson(s) or practice(s), worth ${dur(s.worked)} of the plan.` : 'Nothing was marked as finished. Finish one task before starting another.');
  if (s.runs) out.push(`${pct(s.passed, s.runs)}% of your ${s.runs} code run(s) were correct.` + (s.passed / s.runs < 0.5 ? ' Read the hint and the common mistakes before running again.' : ''));
  else if (s.minutes) out.push('You ran no code. Type the worked example and run it, not only read it.');
  const top = group(s.acts, 'course')[0];
  if (top) out.push(`Most time went to ${top.course} (${dur(top.seconds / 60)}).`);
  if (prev) {
    const d = s.minutes - prev.minutes;
    out.push(Math.abs(d) < 5 ? 'Study time is about the same as the period before.' : `${dur(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than the period before (grade then: ${prev.grade}).`);
  }
  const next = plan.list.flatMap(c => c.items.map(i => ({ ...i, course: c.name }))).find(i => !i.done);
  if (next) out.push(`Next step: ${next.course}, ${next.title} (about ${dur(next.left)}).`);
  return out;
}
function meter(value) { const t = el('div', null, 'track'), i = el('i'); i.style.width = Math.min(100, value) + '%'; t.append(i); return t; }
const PERIOD = { today: 'today', yesterday: 'yesterday', week: 'this week', lastweek: 'last week', month: 'this month', lastmonth: 'last month', all: 'all time' };
const BEFORE = { today: 'yesterday', week: 'lastweek', month: 'lastmonth' };

async function planReport(box, name) {
  let all;
  try { all = await loadAll(); } catch { box.append(el('p', 'The plan needs a connection.', 'bad')); return; }
  if (name !== range) return;
  const plan = planState();
  let [from, to] = bounds(name);
  if (!from) from = all.visits.length ? new Date(all.visits[0].day + 'T00:00') : new Date();
  const s = score(all, from, to), over = today(to) < today();
  const prevBounds = BEFORE[name] ? bounds(BEFORE[name]) : name === 'all' ? null
    : name === 'lastmonth' ? [new Date(from.getFullYear(), from.getMonth() - 1, 1), addDays(from, -1)]
    : [addDays(from, name === 'lastweek' ? -7 : -1), addDays(from, -1)];
  const prev = prevBounds && score(all, ...prevBounds);

  const fb = el('section');
  fb.append(el('h3', `Grade and feedback: ${PERIOD[name]}${over || name === 'all' ? '' : ' (so far)'}`));
  if (!s) fb.append(el('p', 'You had not started studying in this period.'));
  else {
    fb.append(el('p', `Participation grade ${s.grade} · ${s.points} out of 100`, 'grade'));
    const ul = el('ul');
    feedback(s, prev, plan, over).forEach(t => ul.append(el('li', t)));
    fb.append(ul, el('p', 'Grade = study time 50, days active 25, work finished 25. A from 80, B from 70, C from 60, D from 50, E below 50.', 'note'));
  }

  const g = goal(), set = el('section'), row = el('div', null, 'row');
  const field = (label, key, min, max) => {
    const l = el('label', label + ' '), i = el('input'); i.type = 'number'; i.min = min; i.max = max; i.value = g[key]; i.className = 'num';
    i.onchange = () => { prog.goal = { ...goal(), [key]: Math.min(max, Math.max(min, Math.round(+i.value) || g[key])) }; persist('goal'); report(); };
    l.append(i); return l;
  };
  row.append(field('Minutes a day', 'minutes', 10, 720), field('Days a week', 'days', 1, 7));
  set.append(el('h3', 'Your study goal'), row);

  const overall = el('section');
  overall.append(el('h3', 'Whole course'), el('p', `${pct(plan.donePlan, plan.plan)}% finished · ${dur(plan.left)} left of ${dur(plan.plan)}`), meter(pct(plan.donePlan, plan.plan)),
    el('p', plan.finish ? `At your goal you finish about ${nice(plan.finish)}. Extra revision and your own projects are not counted.` : 'You have finished everything.', 'note'));

  const sections = el('section');
  sections.append(el('h3', 'Timeline for each subject and section'), el('p', 'Subjects are in roadmap order. Open one to see every lesson.', 'note'));
  plan.list.forEach(c => {
    const d = el('details');
    d.append(el('summary', `${c.name}: ${pct(c.donePlan, c.plan)}% · ${c.left ? dur(c.left) + ' left · finish by ' + nice(c.finish) : 'finished'}`), meter(pct(c.donePlan, c.plan)),
      grid(['Section', 'Planned', 'Studied', 'Left', 'Target date'], c.items.map(i => [i.title, dur(i.plan), dur(i.spent), i.done ? '✓ done' : dur(i.left), i.done ? '' : nice(i.target)])));
    sections.append(d);
  });

  const days = el('section'), rows = [];
  for (let day = to > new Date() ? new Date() : to; today(day) >= today(from) && rows.length < 31; day = addDays(day, -1)) {
    const k = today(day), x = score(all, day, day);
    if (!x || k > today()) continue;
    rows.push([nice(day), dur(x.minutes), pct(x.minutes, g.minutes) + '%', x.grade]);
  }
  days.append(el('h3', 'Daily study percent'), rows.length ? grid(['Day', 'Studied', 'Of daily goal', 'Grade'], rows) : el('p', 'No days to show yet.'));

  const work = el('div', null, 'work'); work.append(fb, overall, set, days, sections); box.append(work);
}

async function planHome() {
  const box = $('h-plan');
  let all;
  try { all = await loadAll(); } catch { box.hidden = true; return; }
  const now = new Date(), t = score(all, now, now), plan = planState(), share = pct(t.minutes, goal().minutes);
  box.hidden = false;
  box.replaceChildren(el('h3', `Today: ${share}% of your ${dur(goal().minutes)} goal`), meter(share),
    el('p', `Whole course: ${pct(plan.donePlan, plan.plan)}% finished, ${dur(plan.left)} left.`, 'note'));
  const row = el('div', null, 'row');
  for (const [name, label] of [['yesterday', 'Yesterday'], ['lastweek', 'Last week'], ['lastmonth', 'Last month']]) {
    const s = score(all, ...bounds(name));
    if (!s) continue;
    const b = el('button', `${label}: grade ${s.grade}. Read feedback`);
    b.onclick = () => { range = name; go('reports'); };
    row.append(b);
  }
  if (row.children.length) box.append(row);
}
function planLesson(e) {
  const course = lessonList().flatMap(c => c.items).find(i => i.id === e.id);
  if (!course) return;
  const s = itemState(course);
  $('meta').textContent += ` · planned ${dur(s.plan)}` + (s.done ? ' · done' : ` · about ${dur(s.left)} left`);
}
