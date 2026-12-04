import { verifyAdminToken, verifyVoterToken, signVoterToken, getSupabaseAdmin, setCors } from './_auth.js';

const VOTING_STORAGE_PATH = '_db/voting-data.json';
const MAX_VOTERS = 30;

export const defaultVotingData = {
  title: 'Pemilihan Pegawai Jemaat 2026–2027',
  subtitle: 'GMAHK Tanjung Barat • Sidang Pemilihan Jemaat',
  verse: '"Sebab itu, saudara-saudara, pilihlah tujuh orang dari antaramu, yang terkenal baik, dan yang penuh Roh dan hikmat..." — Kisah Para Rasul 6:3',
  isOpen: true,
  maxVoters: MAX_VOTERS,
  positions: [
    {
      id: 'pos-ketua',
      title: 'Ketua Jemaat',
      desc: 'Pemimpin rohani dan koordinator pelayanan jemaat bersama pendeta.',
      candidates: [
        { id: 'c-ketua-1', name: 'Kandidat Ketua 1', photo: 'rudianto.png', bio: 'Melayani aktif dalam penggembalaan dan pembinaan jemaat.', votes: 0 },
        { id: 'c-ketua-2', name: 'Kandidat Ketua 2', photo: 'octav.png', bio: 'Aktif dalam pelayanan Sekolah Sabat dan penginjilan.', votes: 0 },
        { id: 'c-ketua-3', name: 'Kandidat Ketua 3', photo: 'jufari.png', bio: 'Berpengalaman dalam koordinasi majelis dan kegiatan jemaat.', votes: 0 },
        { id: 'c-ketua-4', name: 'Kandidat Ketua 4', photo: 'octav.png', bio: 'Aktif dalam pelayanan doa dan visitasi keluarga.', votes: 0 },
        { id: 'c-ketua-5', name: 'Kandidat Ketua 5', photo: 'jufari.png', bio: 'Melayani di bidang pemuda dan kesaksian jemaat.', votes: 0 }
      ]
    },
    {
      id: 'pos-sekretaris',
      title: 'Sekretaris Jemaat',
      desc: 'Mengelola administrasi keanggotaan, surat-menyurat, dan notulen majelis.',
      candidates: [
        { id: 'c-sek-1', name: 'Kandidat Sekretaris 1', photo: 'octav.png', bio: 'Tertib administrasi dan pencatatan data jemaat.', votes: 0 },
        { id: 'c-sek-2', name: 'Kandidat Sekretaris 2', photo: 'jufari.png', bio: 'Aktif dalam dokumentasi pelayanan dan komunikasi gereja.', votes: 0 },
        { id: 'c-sek-3', name: 'Kandidat Sekretaris 3', photo: 'octav.png', bio: 'Berpengalaman dalam kesekretariatan organisasi gereja.', votes: 0 }
      ]
    },
    {
      id: 'pos-bendahara',
      title: 'Bendahara Jemaat',
      desc: 'Mengelola persepuluhan, persembahan, dan laporan keuangan jemaat secara transparan.',
      candidates: [
        { id: 'c-ben-1', name: 'Kandidat Bendahara 1', photo: 'jufari.png', bio: 'Berintegritas dan berpengalaman dalam pelaporan keuangan.', votes: 0 },
        { id: 'c-ben-2', name: 'Kandidat Bendahara 2', photo: 'octav.png', bio: 'Teliti dalam pengelolaan anggaran dan kas pembangunan.', votes: 0 },
        { id: 'c-ben-3', name: 'Kandidat Bendahara 3', photo: 'jufari.png', bio: 'Siap melayani dengan transparansi dan akuntabilitas.', votes: 0 }
      ]
    },
    {
      id: 'pos-diakon',
      title: 'Ketua Diakon',
      desc: 'Melayani tata tertib ibadah, pemeliharaan gedung, dan pelayanan diakonia.',
      candidates: [
        { id: 'c-dk-1', name: 'Kandidat Diakon 1', photo: 'octav.png', bio: 'Setia dalam pelayanan tata tertib Sabat dan perlengkapan.', votes: 0 },
        { id: 'c-dk-2', name: 'Kandidat Diakon 2', photo: 'jufari.png', bio: 'Aktif dalam pemeliharaan gedung gereja dan sosial.', votes: 0 }
      ]
    },
    {
      id: 'pos-diakones',
      title: 'Ketua Diakones',
      desc: 'Melayani perjamuan kudus, pelayanan kasih, dan penyambutan tamu jemaat.',
      candidates: [
        { id: 'c-dks-1', name: 'Kandidat Diakones 1', photo: 'octav.png', bio: 'Melayani penuh kasih dalam diakonia dan kunjungan jemaat.', votes: 0 },
        { id: 'c-dks-2', name: 'Kandidat Diakones 2', photo: 'jufari.png', bio: 'Aktif mempersiapkan pelayanan baptisan dan perjamuan kudus.', votes: 0 }
      ]
    }
  ],
  voters: []
};

async function readVotingData(supabase) {
  if (!supabase) return structuredClone(defaultVotingData);
  try {
    const { data, error } = await supabase.storage.from('uploads').download(VOTING_STORAGE_PATH);
    if (error || !data) return structuredClone(defaultVotingData);
    const parsed = JSON.parse(await data.text());
    return { ...structuredClone(defaultVotingData), ...parsed };
  } catch {
    return structuredClone(defaultVotingData);
  }
}

async function writeVotingData(supabase, payload) {
  if (!supabase) return { error: new Error('Supabase belum terkonfigurasi') };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const { error } = await supabase.storage
    .from('uploads')
    .upload(VOTING_STORAGE_PATH, blob, { contentType: 'application/json', upsert: true });
  return { error };
}

export function sanitizeForVoter(votingData, voter) {
  const activePositions = (votingData.positions || []).filter((pos) => pos.enabled !== false);
  const votedPositions = voter.votedPositions || {};
  const hasVotedAllActive = activePositions.length > 0 && activePositions.every((p) => Boolean(votedPositions[p.id]));

  return {
    title: votingData.title,
    subtitle: votingData.subtitle,
    verse: votingData.verse,
    isOpen: votingData.isOpen,
    voter: {
      id: voter.id,
      name: voter.name,
      username: voter.username,
      hasVoted: hasVotedAllActive,
      votedAt: voter.votedAt || null,
      votedPositions
    },
    positions: activePositions.map((pos) => ({
      id: pos.id,
      title: pos.title,
      desc: pos.desc,
      candidates: (pos.candidates || []).map((c) => ({
        id: c.id,
        name: c.name,
        photo: c.photo,
        bio: c.bio
      }))
    }))
  };
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const parsedUrl = new URL(req.url, 'http://localhost');
  const action = req.query?.action || parsedUrl.searchParams.get('action') || '';
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET' && action === 'voter-session') {
    const vSession = verifyVoterToken(req);
    if (!vSession) return res.status(401).json({ authenticated: false });

    const data = await readVotingData(supabase);
    const voter = (data.voters || []).find((v) => v.id === vSession.vid);
    if (!voter) return res.status(401).json({ authenticated: false });

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).json({ authenticated: true, ...sanitizeForVoter(data, voter) });
  }

  if (req.method === 'POST' && action === 'voter-login') {
    const username = String(body.username || '').trim();
    const password = String(body.password || '').trim();
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username dan Password wajib diisi!' });
    }

    const data = await readVotingData(supabase);
    const voter = (data.voters || []).find(
      (v) => String(v.username).trim().toLowerCase() === username.toLowerCase() && String(v.password).trim() === password
    );

    if (!voter) {
      return res.status(401).json({ success: false, error: 'Kode akses / username atau password pemilih tidak sesuai.' });
    }

    const token = signVoterToken(voter.id, voter.username);
    return res.status(200).json({
      success: true,
      token,
      ...sanitizeForVoter(data, voter)
    });
  }

  if (req.method === 'POST' && action === 'submit-position-vote') {
    const vSession = verifyVoterToken(req);
    if (!vSession) {
      return res.status(401).json({ success: false, error: 'Sesi pemilih tidak valid. Silakan login ulang.' });
    }

    const data = await readVotingData(supabase);
    if (!data.isOpen) {
      return res.status(403).json({ success: false, error: 'Pemilihan saat ini sedang ditutup oleh panitia.' });
    }

    const voterIdx = (data.voters || []).findIndex((v) => v.id === vSession.vid);
    if (voterIdx === -1) {
      return res.status(404).json({ success: false, error: 'Data pemilih tidak ditemukan.' });
    }

    const voter = data.voters[voterIdx];
    if (!voter.votedPositions) voter.votedPositions = {};

    const positionId = String(body.positionId || '').trim();
    const candidateId = String(body.candidateId || '').trim();
    const pos = (data.positions || []).find((p) => p.id === positionId);
    if (!pos) {
      return res.status(404).json({ success: false, error: 'Jabatan tidak ditemukan.' });
    }
    if (pos.enabled === false) {
      return res.status(403).json({ success: false, error: `Kategori jabatan ${pos.title} sedang dinonaktifkan.` });
    }
    if (voter.votedPositions[positionId]) {
      return res.status(409).json({ success: false, error: `Anda sudah menyimpan pilihan untuk jabatan ${pos.title}.` });
    }

    const cand = (pos.candidates || []).find((c) => c.id === candidateId);
    if (!cand) {
      return res.status(400).json({ success: false, error: 'Kandidat tidak valid.' });
    }

    const nowText = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
    cand.votes = (Number(cand.votes) || 0) + 1;
    voter.votedPositions[positionId] = { candidateId, votedAt: nowText };

    const activePositions = (data.positions || []).filter((p) => p.enabled !== false);
    const allDone = activePositions.length > 0 && activePositions.every((p) => Boolean(voter.votedPositions[p.id]));
    if (allDone) {
      voter.hasVoted = true;
      voter.votedAt = nowText;
    }

    const { error } = await writeVotingData(supabase, data);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    return res.status(200).json({
      success: true,
      message: `Pilihan untuk ${pos.title} berhasil disimpan!`,
      ...sanitizeForVoter(data, voter)
    });
  }

  if (req.method === 'POST' && action === 'submit-vote') {
    const vSession = verifyVoterToken(req);
    if (!vSession) {
      return res.status(401).json({ success: false, error: 'Sesi pemilih tidak valid. Silakan login ulang.' });
    }

    const data = await readVotingData(supabase);
    if (!data.isOpen) {
      return res.status(403).json({ success: false, error: 'Pemilihan saat ini sedang ditutup oleh panitia.' });
    }

    const voterIdx = (data.voters || []).findIndex((v) => v.id === vSession.vid);
    if (voterIdx === -1) {
      return res.status(404).json({ success: false, error: 'Data pemilih tidak ditemukan.' });
    }
    const voter = data.voters[voterIdx];
    if (!voter.votedPositions) voter.votedPositions = {};

    const selections = body.selections || {};
    const activePositions = (data.positions || []).filter((pos) => pos.enabled !== false);
    const remainingPositions = activePositions.filter((pos) => !voter.votedPositions[pos.id]);

    if (remainingPositions.length === 0) {
      return res.status(409).json({ success: false, error: 'Anda sudah menggunakan hak suara Anda untuk semua jabatan aktif.' });
    }

    // Validasi setiap jabatan yang belum disimpan harus dipilih dengan kandidat yang sah
    for (const pos of remainingPositions) {
      const selectedCandidateId = selections[pos.id];
      const valid = (pos.candidates || []).some((c) => c.id === selectedCandidateId);
      if (!valid) {
        return res.status(400).json({
          success: false,
          error: `Mohon pilih satu kandidat untuk jabatan: ${pos.title}`
        });
      }
    }

    const nowText = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

    // Catat suara untuk jabatan tersisa
    for (const pos of remainingPositions) {
      const selectedCandidateId = selections[pos.id];
      const cand = (pos.candidates || []).find((c) => c.id === selectedCandidateId);
      if (cand) {
        cand.votes = (Number(cand.votes) || 0) + 1;
        voter.votedPositions[pos.id] = { candidateId: selectedCandidateId, votedAt: nowText };
      }
    }

    voter.hasVoted = true;
    voter.votedAt = nowText;

    const { error } = await writeVotingData(supabase, data);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    return res.status(200).json({
      success: true,
      message: 'Terima kasih! Suara Anda berhasil disimpan.',
      ...sanitizeForVoter(data, data.voters[voterIdx])
    });
  }

  // --- ADMIN ENDPOINTS ---
  const adminSession = verifyAdminToken(req);
  if (!adminSession) {
    return res.status(401).json({ success: false, error: 'Unauthorized (Admin only)' });
  }

  if (req.method === 'GET' && action === 'admin-data') {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    const data = await readVotingData(supabase);
    return res.status(200).json(data);
  }

  if (req.method === 'POST' && action === 'admin-save') {
    const existing = await readVotingData(supabase);
    const incomingVoters = Array.isArray(body.voters) ? body.voters : existing.voters;

    if (incomingVoters.length > MAX_VOTERS) {
      return res.status(400).json({
        success: false,
        error: `Maksimal jumlah pemilih dibatasi ${MAX_VOTERS} orang!`
      });
    }

    // Pertahankan jumlah suara (votes) existing jika kandidat sama, agar tidak ter-reset tidak sengaja
    const existingVotesMap = new Map();
    for (const pos of existing.positions || []) {
      for (const c of pos.candidates || []) {
        existingVotesMap.set(c.id, Number(c.votes) || 0);
      }
    }

    const mergedPositions = (Array.isArray(body.positions) ? body.positions : existing.positions).map((pos) => ({
      ...pos,
      candidates: (pos.candidates || []).map((c) => ({
        ...c,
        votes: typeof c.votes === 'number' ? c.votes : (existingVotesMap.get(c.id) || 0)
      }))
    }));

    const nextData = {
      title: String(body.title ?? existing.title),
      subtitle: String(body.subtitle ?? existing.subtitle),
      verse: String(body.verse ?? existing.verse),
      isOpen: typeof body.isOpen === 'boolean' ? body.isOpen : existing.isOpen,
      maxVoters: MAX_VOTERS,
      positions: mergedPositions,
      voters: incomingVoters
    };

    const { error } = await writeVotingData(supabase, nextData);
    if (error) return res.status(500).json({ success: false, error: error.message });
    return res.status(200).json({ success: true, data: nextData });
  }

  if (req.method === 'POST' && action === 'admin-reset-votes') {
    const data = await readVotingData(supabase);
    data.positions = (data.positions || []).map((pos) => ({
      ...pos,
      candidates: (pos.candidates || []).map((c) => ({ ...c, votes: 0 }))
    }));
    data.voters = (data.voters || []).map((v) => ({
      ...v,
      hasVoted: false,
      votedAt: null,
      votedPositions: {}
    }));

    const { error } = await writeVotingData(supabase, data);
    if (error) return res.status(500).json({ success: false, error: error.message });
    return res.status(200).json({ success: true, data });
  }

  return res.status(400).json({ error: 'Action tidak valid' });
}
