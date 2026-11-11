import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defaultCMSData } from './cms-store.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const CMS_FILE = path.join(DATA_DIR, 'cms-data.json');
const DOA_FILE = path.join(DATA_DIR, 'doa.json');
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');

// Inisialisasi folder dan database jika belum ada
function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(CMS_FILE)) fs.writeFileSync(CMS_FILE, JSON.stringify(defaultCMSData, null, 2), 'utf-8');
  if (!fs.existsSync(DOA_FILE)) fs.writeFileSync(DOA_FILE, JSON.stringify([], null, 2), 'utf-8');
}

ensureDirs();

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 50 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJSON(res, data, status = 200) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(data));
}

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mdx': 'text/plain; charset=UTF-8'
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.end();
  }

  // Rewrite /admin -> /admin.html
  if (pathname === '/admin' || pathname === '/admin/') {
    pathname = '/admin.html';
  }

  // --- API ROUTES ---
  if (pathname.startsWith('/api/')) {
    ensureDirs();

    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJSON(res, { status: 'ok', server: 'Local Church Server', version: '1.0.0' });
    }

    if (pathname === '/api/cms' && req.method === 'GET') {
      const content = fs.readFileSync(CMS_FILE, 'utf-8');
      return sendJSON(res, JSON.parse(content));
    }

    if (pathname === '/api/cms' && req.method === 'POST') {
      const body = await readBody(req);
      fs.writeFileSync(CMS_FILE, JSON.stringify(body, null, 2), 'utf-8');
      return sendJSON(res, { success: true, message: 'Data CMS tersimpan di database lokal!' });
    }

    if (pathname === '/api/cms/reset' && req.method === 'POST') {
      fs.writeFileSync(CMS_FILE, JSON.stringify(defaultCMSData, null, 2), 'utf-8');
      return sendJSON(res, { success: true, message: 'Data berhasil direset', data: defaultCMSData });
    }

    if (pathname === '/api/upload' && req.method === 'POST') {
      const body = await readBody(req);
      const { name, dataUrl } = body;
      const matches = (dataUrl || '').match(/^data:(.+?);base64,(.+)$/);
      if (!matches) return sendJSON(res, { error: 'Invalid base64 image' }, 400);

      const mime = matches[1];
      const buffer = Buffer.from(matches[2], 'base64');
      let ext = '.jpg';
      if (mime.includes('png')) ext = '.png';
      else if (mime.includes('webp')) ext = '.webp';
      else if (mime.includes('gif')) ext = '.gif';

      const fileName = `${Date.now()}-${(name || 'foto').replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '_')}${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, fileName), buffer);
      return sendJSON(res, { success: true, url: `/uploads/${fileName}` });
    }

    if (pathname === '/api/doa' && req.method === 'GET') {
      const content = fs.readFileSync(DOA_FILE, 'utf-8');
      return sendJSON(res, JSON.parse(content || '[]'));
    }

    if (pathname === '/api/doa' && req.method === 'POST') {
      const body = await readBody(req);
      const { nama, pokokDoa, telepon } = body;
      if (!nama || !pokokDoa) return sendJSON(res, { error: 'Nama dan Pokok Doa wajib diisi!' }, 400);

      const content = fs.readFileSync(DOA_FILE, 'utf-8');
      const doaList = JSON.parse(content || '[]');
      doaList.unshift({
        id: Date.now(),
        nama: String(nama).trim(),
        pokokDoa: String(pokokDoa).trim(),
        telepon: telepon || '-',
        tanggal: new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })
      });
      fs.writeFileSync(DOA_FILE, JSON.stringify(doaList, null, 2), 'utf-8');
      return sendJSON(res, { success: true, message: 'Permohonan doa tersimpan!' });
    }

    if (pathname === '/api/doa' && req.method === 'DELETE') {
      const id = parsedUrl.searchParams.get('id');
      const content = fs.readFileSync(DOA_FILE, 'utf-8');
      const doaList = JSON.parse(content || '[]');
      const filtered = doaList.filter(item => String(item.id) !== String(id));
      fs.writeFileSync(DOA_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
      return sendJSON(res, { success: true });
    }

    return sendJSON(res, { error: 'Endpoint tidak ditemukan' }, 404);
  }

  // --- STATIC FILE SERVING ---
  if (pathname === '/') pathname = '/index.html';

  // Urutan pencarian file: public/ -> dist/ -> root
  let filePath = path.join(__dirname, 'public', pathname);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(__dirname, 'dist', pathname);
  }
  if (!fs.existsSync(filePath)) {
    filePath = path.join(__dirname, pathname);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=UTF-8');
    res.end('<h1>404 Halaman Tidak Ditemukan</h1><p><a href="/">Kembali ke Beranda</a></p>');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`✝ GMAHK Tanjung Barat - Production Server Active`);
  console.log(`🌐 Port:        ${PORT} (0.0.0.0)`);
  console.log(`⚙️  Admin CMS:   /admin`);
  console.log(`💾 Database:    ${CMS_FILE}`);
  console.log(`======================================================\n`);
});

