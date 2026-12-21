// AI tutor endpoint: passcode protected, calls Vercel AI Gateway.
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

  const token = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'anthropic/claude-haiku-5.5', max_tokens: 900, messages }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('gateway', r.status, JSON.stringify(j.error || j).slice(0, 500));
    return res.status(502).json({ error: `The AI service refused the request (${r.status}). Check AI Gateway in your Vercel dashboard.` });
  }
  return res.status(200).json({ text: j.choices?.[0]?.message?.content || '' });
}
