import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';
import { defaultCMSData } from '../cms-store.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session = verifyAdminToken(req);
  if (!session) return res.status(401).json({ success: false, error: 'Unauthorized' });

  const supabase = getSupabaseAdmin();
  if (!supabase) return res.status(500).json({ success: false, error: 'Supabase belum terkonfigurasi.' });

  const { error } = await supabase
    .from('cms_data')
    .upsert({ id: 'main', data: defaultCMSData, updated_at: new Date().toISOString() }, { onConflict: 'id' });

  if (error) return res.status(500).json({ success: false, error: error.message });
  return res.status(200).json({ success: true, data: defaultCMSData });
}
