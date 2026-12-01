import { verifyAdminToken, getSupabaseAdmin, setCors } from './_auth.js';

const DOA_STORAGE_PATH = '_db/doa.json';

async function readDoaFromStorage(supabase) {
  try {
    const { data, error } = await supabase.storage.from('uploads').download(DOA_STORAGE_PATH);
    if (error || !data) return [];
    return JSON.parse(await data.text()) || [];
  } catch {
    return [];
  }
}

async function writeDoaToStorage(supabase, list) {
  const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
  const { error } = await supabase.storage
    .from('uploads')
    .upload(DOA_STORAGE_PATH, blob, { contentType: 'application/json', upsert: true });
  return { error };
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const supabase = getSupabaseAdmin();
  if (!supabase) return res.status(500).json({ error: 'Supabase belum terkonfigurasi.' });

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const nama = String(body.nama || '').trim();
    const pokokDoa = String(body.pokokDoa || '').trim();
    const telepon = String(body.telepon || '-').trim();

    if (!nama || !pokokDoa) {
      return res.status(400).json({ error: 'Nama dan Pokok Doa wajib diisi!' });
    }

    const { error } = await supabase
      .from('doa')
      .insert([{ nama, pokok_doa: pokokDoa, telepon }]);

    if (!error) {
      return res.status(200).json({ success: true, message: 'Permohonan doa tersimpan!' });
    }

    // Fallback ke Supabase Storage JSON jika tabel PostgreSQL belum dibuat
    const list = await readDoaFromStorage(supabase);
    list.unshift({
      id: Date.now(),
      nama,
      pokokDoa,
      telepon,
      tanggal: new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })
    });
    const { error: storageErr } = await writeDoaToStorage(supabase, list);
    if (!storageErr) {
      return res.status(200).json({ success: true, message: 'Permohonan doa tersimpan!' });
    }

    return res.status(500).json({ error: error.message || storageErr.message });
  }

  // GET & DELETE hanya untuk admin yang login
  const session = verifyAdminToken(req);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    const { data, error } = await supabase
      .from('doa')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      const list = (data || []).map((row) => ({
        id: row.id,
        nama: row.nama,
        pokokDoa: row.pokok_doa,
        telepon: row.telepon,
        tanggal: row.created_at
          ? new Date(row.created_at).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })
          : '-'
      }));
      return res.status(200).json(list);
    }

    const stored = await readDoaFromStorage(supabase);
    return res.status(200).json(stored);
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id || new URL(req.url, 'http://localhost').searchParams.get('id');
    if (!id) return res.status(400).json({ error: 'ID wajib diberikan.' });

    const { error } = await supabase.from('doa').delete().eq('id', id);
    if (!error) return res.status(200).json({ success: true });

    const list = await readDoaFromStorage(supabase);
    const filtered = list.filter((item) => String(item.id) !== String(id));
    const { error: storageErr } = await writeDoaToStorage(supabase, filtered);
    if (!storageErr) return res.status(200).json({ success: true });

    return res.status(500).json({ error: error.message || storageErr.message });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
