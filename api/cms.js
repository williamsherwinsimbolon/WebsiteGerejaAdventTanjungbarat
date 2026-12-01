import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';
import { defaultCMSData } from '../cms-store.js';

const STORAGE_FALLBACK_PATH = '_db/cms-data.json';

async function readFromStorage(supabase) {
  try {
    const { data, error } = await supabase.storage.from('uploads').download(STORAGE_FALLBACK_PATH);
    if (error || !data) return null;
    const text = await data.text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function writeToStorage(supabase, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const { error } = await supabase.storage
    .from('uploads')
    .upload(STORAGE_FALLBACK_PATH, blob, { contentType: 'application/json', upsert: true });
  return { error };
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    if (!supabase) return res.status(200).json(defaultCMSData);

    const { data, error } = await supabase
      .from('cms_data')
      .select('data')
      .eq('id', 'main')
      .maybeSingle();

    if (!error && data?.data) {
      return res.status(200).json({ ...defaultCMSData, ...data.data });
    }

    // Fallback ke Supabase Storage JSON jika tabel PostgreSQL belum dibuat
    const stored = await readFromStorage(supabase);
    if (stored) {
      return res.status(200).json({ ...defaultCMSData, ...stored });
    }
    return res.status(200).json(defaultCMSData);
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

    if (!error) {
      return res.status(200).json({ success: true, source: 'postgres', message: 'Data CMS berhasil disimpan ke database Supabase!' });
    }

    // Fallback ke Supabase Storage JSON jika tabel PostgreSQL belum dibuat
    const { error: storageErr } = await writeToStorage(supabase, body);
    if (!storageErr) {
      return res.status(200).json({ success: true, source: 'storage', message: 'Data CMS berhasil disimpan ke Supabase Storage!' });
    }

    return res.status(500).json({ success: false, error: error.message || storageErr.message });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
