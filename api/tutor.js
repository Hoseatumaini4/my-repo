// AI tutor endpoint: passcode protected, calls the Gemini API.
import { timingSafeEqual } from 'node:crypto';

const same = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const pass = process.env.LAB_PASSCODE;
  if (!pass || !same(String(req.headers['x-lab-pass'] || ''), pass))
    return res.status(401).json({ error: 'Enter the tutor passcode under "Tutor access and sync".' });

  const messages = req.body?.messages;
  const valid = Array.isArray(messages) && messages.length > 0 && messages.length <= 14 &&
    messages.every(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string') &&
    JSON.stringify(messages).length < 40000;
  if (!valid) return res.status(400).json({ error: 'The message is too long. Shorten it and retry.' });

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
