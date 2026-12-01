import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';
import { defaultCMSData } from '../cms-store.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
    if (!supabase) return res.status(200).json(defaultCMSData);
    const { data, error } = await supabase
      .from('cms_data')
      .select('data')
      .eq('id', 'main')
      .maybeSingle();

    if (error || !data?.data) {
      return res.status(200).json(defaultCMSData);
    }
    return res.status(200).json({ ...defaultCMSData, ...data.data });
  }

  if (req.method === 'POST') {
    const session = verifyAdminToken(req);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login ulang.' });
    }
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Konfigurasi server Supabase belum lengkap.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ success: false, error: 'Data tidak valid.' });
    }

    const { error } = await supabase
      .from('cms_data')
      .upsert({ id: 'main', data: body, updated_at: new Date().toISOString() }, { onConflict: 'id' });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true, message: 'Data CMS berhasil disimpan ke Supabase!' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
