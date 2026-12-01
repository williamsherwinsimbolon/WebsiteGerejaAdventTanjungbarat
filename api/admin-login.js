import { signAdminToken, verifyAdminToken, setCors } from './_auth.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    const session = verifyAdminToken(req);
    if (!session) return res.status(401).json({ authenticated: false });
    return res.status(200).json({ authenticated: true, username: session.u });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return res.status(500).json({ error: 'ADMIN_USERNAME / ADMIN_PASSWORD belum diset di Environment Variables.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const username = String(body.username || '').trim();
  const password = String(body.password || '').trim();

  if (username === expectedUser && password === expectedPass) {
    const token = signAdminToken(username);
    return res.status(200).json({ success: true, token, username });
  }

  return res.status(401).json({ success: false, error: 'Username atau Password salah!' });
}
