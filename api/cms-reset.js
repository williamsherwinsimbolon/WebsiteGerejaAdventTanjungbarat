import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';
import { defaultCMSData } from '../cms-store.js';

const STORAGE_FALLBACK_PATH = '_db/cms-data.json';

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

  if (!error) {
    return res.status(200).json({ success: true, data: defaultCMSData });
  }

  // Fallback ke Supabase Storage JSON
  const blob = new Blob([JSON.stringify(defaultCMSData, null, 2)], { type: 'application/json' });
  const { error: storageErr } = await supabase.storage
    .from('uploads')
    .upload(STORAGE_FALLBACK_PATH, blob, { contentType: 'application/json', upsert: true });

  if (!storageErr) {
    return res.status(200).json({ success: true, data: defaultCMSData });
  }

  return res.status(500).json({ success: false, error: error.message || storageErr.message });
}
