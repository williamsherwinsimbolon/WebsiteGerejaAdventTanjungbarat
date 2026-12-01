import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = verifyAdminToken(req);
  if (!session) return res.status(401).json({ success: false, error: 'Unauthorized' });

  const supabase = getSupabaseAdmin();
  if (!supabase) return res.status(500).json({ success: false, error: 'Supabase belum terkonfigurasi.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { name, dataUrl } = body;
  const matches = String(dataUrl || '').match(/^data:(.+?);base64,(.+)$/);
  if (!matches) return res.status(400).json({ success: false, error: 'Format gambar tidak valid.' });

  const contentType = matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const cleanName = String(name || 'foto.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${Date.now()}-${cleanName}`;

  const { error } = await supabase.storage
    .from('uploads')
    .upload(filePath, buffer, { contentType, cacheControl: '31536000', upsert: false });

  if (error) return res.status(500).json({ success: false, error: error.message });

  const { data: pub } = supabase.storage.from('uploads').getPublicUrl(filePath);
  return res.status(200).json({ success: true, url: pub?.publicUrl });
}
