// AI tutor endpoint: only the signed-in lab owner may use it. Calls the Gemini API.
const SUPABASE_URL = 'https://zduclsouzylvwwmxgelw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_O9_AMU5kLA_oZKg3DfviTQ_q2pTdp8w';

async function mayAsk(token) {
  if (!token) return null;
  // The database checks the sign-in and counts the question.
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/lab_tutor_take`, {
    method: 'POST', headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: '{}',
  });
  return r.ok ? r.json() : null;
}

export default async function handler(req, res) {
  // Health check: asks Google whether the key and model are accepted. It uses no tutor questions.
  if (req.method === 'GET') {
    const key = process.env.GEMINI_API_KEY, model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    if (!key) return res.status(503).json({ ready: false, reason: 'no key' });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}`, { headers: { 'x-goog-api-key': key } });
    return res.status(200).json({ ready: r.ok, model, google: r.status });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
  const messages = req.body?.messages;
  const valid = Array.isArray(messages) && messages.length > 0 && messages.length <= 14 &&
    messages.every(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string') &&
    JSON.stringify(messages).length < 40000;
  if (!valid) return res.status(400).json({ error: 'The message is too long. Shorten it and retry.' });

  const allowed = await mayAsk(token);
  if (allowed === null) return res.status(401).json({ error: 'Sign in again to use the tutor.' });
  if (!allowed) return res.status(429).json({ error: 'You have used the tutor questions for today. Try again tomorrow.' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'Add GEMINI_API_KEY to this Vercel project, then redeploy.' });

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 4000 },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('gemini', r.status, String(j.error?.message || '').slice(0, 300));
    return res.status(502).json({ error: r.status === 429
      ? 'Gemini usage limit reached. Try again later.'
      : `Gemini refused the request (${r.status}). Check the key and model.` });
  }
  const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
  if (!text) return res.status(502).json({ error: 'Gemini returned an empty answer. Try asking again.' });
  return res.status(200).json({ text });
}
