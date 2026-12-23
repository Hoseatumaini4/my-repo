// Editable code cells in lessons, and the Playground for your own data.
let sqlEngine;
async function sqlite() {
  sqlEngine = sqlEngine || await initSqlJs();
  return new sqlEngine.Database();
}

function showResult(box, r) {
  box.replaceChildren();
  if (r.error) box.append(el('p', 'The code stopped with an error. Change it and run again.', 'bad'), el('pre', r.error));
  if (r.table) box.append(table(r.table), el('p', `${r.table.values.length} row(s)${r.table.values.length > 100 ? ', first 100 shown' : ''}`, 'note'));
  if (r.out) box.append(el('pre', r.out));
  (r.plots || []).forEach(p => { const i = el('img'); i.src = 'data:image/png;base64,' + p; i.alt = 'Plot from your code'; i.style.maxWidth = '100%'; box.append(i); });
  if (!r.error && !r.table && !r.out && !(r.plots || []).length) box.append(el('p', 'It ran and printed nothing. Use print() to see a value.', 'note'));
}

async function runSqlOn(query, prepare) {
  let db;
  try {
    db = await sqlite();
    prepare(db);
    const all = db.exec(query);
    return { table: all[all.length - 1] || { columns: ['done'], values: [] } };
  } catch (e) {
    return { error: e.message || 'The SQL engine did not load. Check your connection.' };
  } finally {
    db?.close();
  }
}

// An example you can change and run again.
function codeCell(kind, original) {
  const box = el('div', null, 'cell'), code = el('textarea'), out = el('div'), bar = el('div', null, 'row');
  const run = el('button', 'Run', 'pri'), reset = el('button', 'Reset'), stop = el('button', 'Stop');
  code.value = original; code.spellcheck = false; code.setAttribute('autocapitalize', 'off'); code.setAttribute('aria-label', 'Editable ' + kind + ' example');
  const fit = () => code.rows = code.value.split('\n').length + 1;
  const go = async () => {
    if (run.disabled) return;
    run.disabled = true; stop.hidden = kind === 'sql'; out.replaceChildren(el('p', 'Starting…', 'note'));
    const r = kind === 'sql' ? await runSqlOn(code.value, db => { db.run(D.sqlset); fillDatabase(db); })
      : await runCode(kind, code.value, t => out.firstChild && (out.firstChild.textContent = t), files);
    run.disabled = false; stop.hidden = true; showResult(out, r);
    track_run(cur, !r.error);
  };
  fit(); stop.hidden = true;
  code.oninput = fit;
  code.onkeydown = e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); }
  };
  run.onclick = go; stop.onclick = () => stopCode();
  reset.onclick = () => { code.value = original; fit(); out.replaceChildren(); };
  const mine = el('button', 'Use my file');
  mine.onclick = () => { if (!chosen()) return noFile(); code.value = withMyFile(kind, code.value); fit(); code.focus(); };
  bar.append(run, stop, reset, mine, el('span', ({ python: 'Python', r: 'R', sql: 'SQL' })[kind] + ' · change it and run again', 'note'));
  box.append(code, bar, out);
  return box;
}

/* ---------- Playground ---------- */
let files = store.get('lab_files', {}), lang = store.get('lab_lang', 'python'), lastTable = null;

function separator(text, name) {
  const first = text.split('\n')[0];
  return /\.tsv$/i.test(name) || first.includes('\t') ? '\\t' : first.includes(';') && !first.includes(',') ? ';' : ',';
}
function parseTable(text, name) {
  if (/\.json$/i.test(name)) {
    let data = JSON.parse(text);
    if (!Array.isArray(data)) data = [data];
    const columns = [...new Set(data.flatMap(r => Object.keys(r)))];
    return { columns, values: data.map(r => columns.map(c => r[c] === undefined ? null : typeof r[c] === 'object' && r[c] !== null ? JSON.stringify(r[c]) : r[c])) };
  }
  const s = separator(text, name), sep = s === '\\t' ? '\t' : s;
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  const [columns, ...values] = rows.filter(r => r.length > 1 || r[0] !== '');
  return { columns: columns.map(c => c.trim()), values: values.map(r => columns.map((_, i) => r[i] === undefined || r[i] === '' ? null : r[i])) };
}
const tableName = file => file.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^(\d)/, 't_$1') || 'data';
// Table name for each file. It never takes the name of a lesson table.
function sqlNames() {
  const taken = new Set([...D.sqlset.matchAll(/create\s+table\s+(\w+)/gi)].map(m => m[1].toLowerCase())), names = {};
  for (const file of Object.keys(files)) {
    let n = tableName(file);
    while (taken.has(n)) n += '_mine';
    taken.add(n); names[file] = n;
  }
  return names;
}
function fillDatabase(db) {
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const table_for = sqlNames();
  for (const [file, text] of Object.entries(files)) {
    const t = parseTable(text, file);
    const seen = new Set(), names = t.columns.map((c, i) => { let n = c || 'column' + (i + 1); while (seen.has(n.toLowerCase())) n += '_'; seen.add(n.toLowerCase()); return n; });
    // A column is a number only if every filled value is one. Codes like 007 stay text.
    const numeric = names.map((_, i) => t.values.every(r => r[i] === null || /^-?(0|[1-9]\d*)(\.\d+)?$/.test(String(r[i]).trim())));
    db.run(`CREATE TABLE ${q(table_for[file])} (${names.map((n, i) => q(n) + (numeric[i] ? ' NUMERIC' : ' TEXT')).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${q(table_for[file])} VALUES (${names.map(() => '?').join(',')})`);
    t.values.forEach(r => ins.run(r.map(v => typeof v === 'boolean' ? Number(v) : v)));
    ins.free();
  }
}

const SAMPLE = `order_id,city,product,qty,price,order_date
1,Nairobi,Rice 5kg,2,8.5,2026-01-05
2,Dar es Salaam,Phone,1,120,2026-01-09
3,Arusha,Cooking oil,3,4,2026-01-20
4,Nairobi,Headphones,2,15,2026-02-02
5,Kampala,Rice 5kg,5,8.5,2026-02-11
6, nairobi ,Blender,1,35,2026-02-18
7,Arusha,Kettle,,18,2026-03-07
8,Kampala,Cooking oil,4,4,2026-03-15
`;
function starter() {
  const file = Object.keys(files)[0];
  if (!file) return { python: 'print("Import a file, or load the sample data.")\n', r: 'print("Import a file, or load the sample data.")\n', sql: "SELECT 'Import a file, or load the sample data.' AS message;\n" }[lang];
  const json = /\.json$/i.test(file), sep = separator(files[file], file);
  if (lang === 'sql') return `SELECT * FROM ${sqlNames()[file]} LIMIT 10;\n`;
  if (lang === 'r') return json ? `# JSON is easiest in Python or SQL\nprint(readLines("${file}", n = 5))\n`
    : `df <- read.csv("${file}", sep = "${sep}")\nprint(head(df))\nstr(df)\nprint(colSums(is.na(df)))\n`;
  return `import pandas as pd\n\ndf = pd.read_${json ? 'json' : 'csv'}("${file}"${sep === ',' || json ? '' : `, sep="${sep}"`})\nprint(df.head())\nprint(df.dtypes)\nprint(df.isna().sum())\n`;
}
const draftKey = () => 'lab_draft_' + lang;
function saveFiles() {
  try { localStorage.setItem('lab_files', JSON.stringify(files)); note(''); }
  catch { note('This data is too big to keep. It stays only until you close the app.'); }
}
function addFile(name, text) {
  name = name.replace(/[^\w.\-]+/g, '_');
  if (!/\.(csv|tsv|txt|json)$/i.test(name)) name += '.csv';
  try { if (!parseTable(text, name).columns.length) throw 0; }
  catch { note(`${name} could not be read as a table. Use CSV, TSV or JSON.`); return; }
  const first = !Object.keys(files).length;
  files[name] = text; myFile = name; saveFiles();
  if (first) ['python', 'r', 'sql'].forEach(l => store.del('lab_draft_' + l));
  playground(); myData();
}
function playground() {
  $('p-files').replaceChildren(...Object.entries(files).map(([name, text]) => {
    const d = el('details'), t = parseTable(text, name), head = el('summary', `${name}: ${t.values.length} rows, ${t.columns.length} columns · SQL table "${sqlNames()[name]}"`);
    const remove = el('button', 'Remove');
    remove.onclick = () => { delete files[name]; saveFiles(); playground(); myData(); };
    d.append(head, table({ columns: t.columns, values: t.values.slice(0, 5) }), remove);
    return d;
  }));
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  $('p-code').value = store.get(draftKey(), null) ?? starter();
}
async function playRun() {
  if ($('p-run').disabled) return;
  const out = $('p-out'), code = $('p-code').value, kind = lang;
  $('p-run').disabled = true; $('p-stop').hidden = kind === 'sql'; lastTable = null; $('p-save').hidden = true;
  out.replaceChildren(el('p', 'Starting…', 'note'));
  const r = kind === 'sql' ? await runSqlOn(code, fillDatabase)
    : await runCode(kind, code, t => out.firstChild && (out.firstChild.textContent = t), files);
  $('p-run').disabled = false; $('p-stop').hidden = true; showResult(out, r);
  lastTable = r.table || null;
  $('p-save').hidden = !(r.table || r.out);
  $('p-save').onclick = () => {
    const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    download_text(lastTable ? 'result.csv' : 'result.txt', lastTable ? [lastTable.columns, ...lastTable.values].map(row => row.map(cell).join(',')).join('\n') : r.out);
  };
  track_run({ id: 'play', track: 'Playground', title: 'My own data' }, !r.error);
}
function download_text(name, text) {
  const a = el('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click();
}
async function importFiles(e) {
  for (const f of e.target.files) {
    if (f.size > 5e6) note(`${f.name} is over 5 MB. Use a smaller file or the Codespaces environment.`);
    else addFile(f.name, (await f.text()).replace(/^\uFEFF/, ''));
  }
  e.target.value = '';
}

/* ---------- Your data inside the lessons ---------- */
let myFile = null;
function note(msg) { $('p-note').textContent = msg; $('md-note').textContent = msg; }
const chosen = () => files[myFile] !== undefined ? myFile : Object.keys(files)[0];
function myData() {
  const names = Object.keys(files), pick = $('md-file');
  $('mydata').hidden = $('md-use').hidden = !(cur && runKind(cur));
  pick.replaceChildren(...names.map(n => { const o = el('option', n); o.value = n; return o; }));
  if (names.length) pick.value = chosen();
  pick.hidden = !names.length;
  $('md-hint').textContent = names.length
    ? 'Press “Use my file” under any code box.' + (runKind(cur) === 'sql' ? ` SQL table name: ${sqlNames()[chosen()]}.` : '')
    : 'Import a file to practise this lesson on your own data.';
}
// Code that loads the chosen file, in the language of the code box.
function loadCode(kind, file) {
  const json = /\.json$/i.test(file), sep = separator(files[file], file);
  if (kind === 'sql') return `SELECT * FROM ${sqlNames()[file]} LIMIT 10;`;
  if (kind === 'r') return json ? `print(readLines("${file}", n = 5))` : `my_data <- read.csv("${file}", sep = "${sep}")\nprint(head(my_data))`;
  return json ? `import json\nwith open("${file}") as f:\n    my_data = json.load(f)\nprint(my_data[:3])`
    : `import csv\nwith open("${file}", newline="") as f:\n    my_data = list(csv.DictReader(f, delimiter="${sep}"))\nprint(len(my_data), "rows")\nprint(my_data[:3])`;
}
function withMyFile(kind, code) {
  let start = code.replace(/\s+$/, '');
  if (kind === 'sql' && start && !start.endsWith(';')) start += '\n;';
  return (start ? start + '\n\n' : '') + loadCode(kind, chosen()) + '\n';
}
// True when the code reads an imported file, so there is no expected answer to compare with.
function usesMine(kind, code) {
  return kind === 'sql' ? Object.values(sqlNames()).some(n => new RegExp(`\\b${n}\\b`, 'i').test(code))
    : Object.keys(files).some(f => code.includes(`"${f}"`) || code.includes(`'${f}'`));
}
const noFile = () => { note('Import a file first.'); $('ld').open = true; $('mydata').scrollIntoView({ block: 'center' }); };

function wirePlayground() {
  $('p-file').onchange = $('md-import').onchange = importFiles;
  $('md-file').onchange = e => { myFile = e.target.value; myData(); };
  $('md-use').onclick = () => {
    if (!chosen()) return noFile();
    if (mode !== 'own') setMode('own');
    $('code').value = withMyFile(runKind(cur), $('code').value); edited(); $('code').focus();
  };
  $('p-sample').onclick = () => addFile('sales.csv', SAMPLE);
  $('p-link').onsubmit = async e => {
    e.preventDefault();
    const url = $('p-url').value.trim();
    $('p-note').textContent = 'Loading…';
    try {
      const r = await fetch(url);
      if (!r.ok) throw 0;
      const text = await r.text();
      if (text.length > 5e6) { $('p-note').textContent = 'That file is over 5 MB.'; return; }
      $('p-note').textContent = '';
      addFile(decodeURIComponent(new URL(url).pathname.split('/').pop()) || 'data.csv', text);
    } catch { $('p-note').textContent = 'Could not load that link. Download the file and import it instead.'; }
  };
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; store.set('lab_lang', lang); $('p-out').replaceChildren(); $('p-save').hidden = true; playground(); });
  $('p-code').oninput = () => store.set(draftKey(), $('p-code').value);
  $('p-code').onkeydown = e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); playRun(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); e.target.setRangeText('    ', e.target.selectionStart, e.target.selectionEnd, 'end'); store.set(draftKey(), e.target.value); }
  };
  $('p-run').onclick = playRun;
  $('p-stop').onclick = () => stopCode();
  $('p-clear').onclick = () => { $('p-code').value = ''; store.set(draftKey(), ''); $('p-code').focus(); };
  $('p-start').onclick = () => { store.del(draftKey()); playground(); };
  $('p-dl').onclick = () => download_text('my_code.' + ({ python: 'py', r: 'R', sql: 'sql' })[lang], $('p-code').value);
}
