// Runs Python (Pyodide) and R (webR) in the browser.
const PY_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const R_URL = 'https://webr.r-wasm.org/v0.6.1/webr.mjs';

// Some examples need a real machine: Spark, servers, schedulers, app frameworks.
const NEEDS_WORKSPACE = /\b(pyspark|fastapi|streamlit|airflow|boto3)\b|library\(shiny\)/;

window.runKind = e => {
  const lang = e.book ? e.lang : { SQL: 'sql', Python: 'python', R: 'r', Hadoop: 'python', Cloud: 'python' }[e.track];
  if (lang === 'sql') return 'sql';
  if (lang !== 'python' && lang !== 'r') return null;
  if (e.book && !e.run) return null;
  const text = [e.code, e.sol, e.setup].join('\n');
  if (NEEDS_WORKSPACE.test(text)) return null;
  // Practice exercises in other tracks count only if they are clearly Python.
  if (!e.book && (e.track === 'Hadoop' || e.track === 'Cloud') && !/^(import |from |def |for )|print\(/m.test(e.sol)) return null;
  return lang;
};

const PY_WORKER = `
import { loadPyodide } from '${PY_URL}pyodide.mjs';
let ready;
const boot = () => ready || (ready = loadPyodide({ indexURL: '${PY_URL}' }));
onmessage = async ({ data: { code, files } }) => {
  let out = '';
  try {
    postMessage({ status: 'Loading Python (the first run takes a while)…' });
    const py = await boot();
    py.setStdout({ batched: s => out += s + '\\n' });
    py.setStderr({ batched: () => {} });
    postMessage({ status: 'Loading packages…' });
    await py.loadPackagesFromImports(code, { messageCallback: () => {} });
    await py.runPythonAsync("import os; os.environ['MPLBACKEND']='Agg'");
    postMessage({ status: 'Running…' });
    for (const [name, text] of Object.entries(files || {})) py.FS.writeFile(name, text);
    const ns = py.globals.get('dict')();
    ns.set('__name__', '__main__');
    await py.runPythonAsync(code, { globals: ns });
    const plots = await py.runPythonAsync(\`
import sys, io, base64
_p = []
if 'matplotlib.pyplot' in sys.modules:
    import matplotlib.pyplot as plt
    for n in plt.get_fignums():
        b = io.BytesIO(); plt.figure(n).savefig(b, format='png'); _p.append(base64.b64encode(b.getvalue()).decode())
    plt.close('all')
"|".join(_p)\`);
    postMessage({ done: true, out, plots: plots ? plots.split('|') : [] });
  } catch (e) {
    const all = String(e.message || e), at = all.indexOf('  File "<exec>"');
    postMessage({ done: true, out, error: at < 0 ? all : 'Traceback:\\n' + all.slice(at) });
  }
};`;

let pyWorker, webR, rReady, stopCurrent;

function runPython(code, status, files) {
  return new Promise(resolve => {
    pyWorker = pyWorker || new Worker(URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' })), { type: 'module' });
    const end = r => { stopCurrent = null; resolve(r); };
    const kill = error => { pyWorker.terminate(); pyWorker = null; end({ out: '', plots: [], error }); };
    stopCurrent = () => kill('Stopped.');
    pyWorker.onmessage = ({ data }) => data.done ? end({ plots: [], ...data }) : status(data.status);
    pyWorker.onerror = () => kill('Python did not load. Check your connection and run again.');
    pyWorker.postMessage({ code, files });
  });
}

async function runR(code, status, files) {
  let stopped;
  const stop = new Promise((_, reject) => {
    stopCurrent = () => { stopped = true; webR?.close(); webR = rReady = null; reject(new Error('Stopped.')); };
  });
  const job = (async () => {
    status('Loading R (the first run takes a while)…');
    rReady = rReady || (async () => {
      const { WebR } = await import(R_URL);
      webR = new WebR();
      await webR.init();
    })().catch(e => { rReady = null; throw e; });
    await rReady;
    const wanted = [...code.matchAll(/(?:library|require)\(\s*["']?([\w.]+)|([\w.]+)::/g)]
      .map(m => m[1] || m[2]).filter(p => !['base', 'stats', 'utils', 'graphics', 'grDevices', 'methods'].includes(p));
    if (wanted.length) {
      status('Installing R packages…');
      await webR.installPackages([...new Set(wanted)], { quiet: true });
    }
    for (const [name, text] of Object.entries(files || {}))
      await webR.FS.writeFile('/home/web_user/' + name, new TextEncoder().encode(text));
    status('Running…');
    const shelter = await new webR.Shelter();
    try {
      const r = await shelter.captureR(code, { withAutoprint: true, captureConditions: false, captureStreams: true });
      const out = r.output.filter(o => o.type === 'stdout').map(o => o.data).join('\n');
      const plots = (r.images || []).map(img => {
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        return c.toDataURL('image/png').split(',')[1];
      });
      return { out, plots };
    } finally {
      await shelter.purge();
    }
  })();
  try {
    return await Promise.race([job, stop]);
  } catch (e) {
    return { out: '', plots: [], error: stopped ? 'Stopped.' : String(e.message || e) };
  } finally {
    stopCurrent = null;
  }
}

// One run at a time: a second Run waits for the first to finish.
let queue = Promise.resolve();
window.runCode = (kind, code, status, files) => {
  const next = queue.then(() => (kind === 'python' ? runPython : runR)(code, status, files));
  queue = next.catch(() => {});
  return next;
};
window.stopCode = () => stopCurrent?.();
window.sameOutput = (a, b) => {
  const tidy = s => String(s).split('\n').map(l => l.trimEnd()).join('\n').trim();
  return tidy(a) === tidy(b);
};
