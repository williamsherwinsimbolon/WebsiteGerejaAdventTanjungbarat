import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defaultCMSData } from './cms-store.js';
import { signAdminToken, verifyAdminToken } from './api/_auth.js';
import votingHandler from './api/voting.js';

function loadLocalEnv() {
  try {
    const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    }
  } catch {}
}
loadLocalEnv();

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const CMS_FILE = path.join(DATA_DIR, 'cms-data.json');
const DOA_FILE = path.join(DATA_DIR, 'doa.json');
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');

// Ensure necessary directories exist
function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  if (!fs.existsSync(CMS_FILE)) {
    fs.writeFileSync(CMS_FILE, JSON.stringify(defaultCMSData, null, 2), 'utf-8');
  }
  if (!fs.existsSync(DOA_FILE)) {
    fs.writeFileSync(DOA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

ensureDirs();

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      // Protect from excessively large payloads (e.g. > 50MB)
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

export function localApiPlugin() {
  return {
    name: 'local-church-api-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // Rewrite /admin, /cms, and /vouter to their HTML files
        if (req.url === '/admin' || req.url === '/admin/' || req.url === '/cms' || req.url === '/cms/') {
          req.url = '/admin.html';
          return next();
        }
        if (req.url === '/vouter' || req.url === '/vouter/') {
          req.url = '/vouter.html';
          return next();
        }

        const parsedUrl = new URL(req.url, 'http://localhost');
        const pathname = parsedUrl.pathname;

        // Handle CORS preflight
        if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
          res.end();
          return;
        }

        // Only handle /api/*
        if (!pathname.startsWith('/api/')) {
          return next();
        }

        ensureDirs();

        try {
          // Voting API (/api/voting) -> delegasi langsung ke api/voting.js
          if (pathname === '/api/voting') {
            if (req.method === 'POST') {
              req.body = await readBody(req);
            }
            const wrappedRes = {
              status(code) {
                res.statusCode = code;
                return this;
              },
              setHeader(k, v) {
                res.setHeader(k, v);
              },
              json(data) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
              },
              end(data) {
                res.end(data);
              }
            };
            return await votingHandler(req, wrappedRes);
          }

          // 0. Admin Login (/api/admin-login)
          if (pathname === '/api/admin-login') {
            if (req.method === 'GET') {
              const session = verifyAdminToken(req);
              if (!session) return sendJSON(res, { authenticated: false }, 401);
              return sendJSON(res, { authenticated: true, username: session.u });
            }
            if (req.method === 'POST') {
              const body = await readBody(req);
              const expectedUser = process.env.ADMIN_USERNAME || 'admin';
              const expectedPass = process.env.ADMIN_PASSWORD || '';
              if (!expectedPass) {
                return sendJSON(res, { success: false, error: 'ADMIN_PASSWORD belum diset di .env' }, 500);
              }
              if (String(body.username || '').trim() === expectedUser && String(body.password || '').trim() === expectedPass) {
                const token = signAdminToken(expectedUser);
                return sendJSON(res, { success: true, token, username: expectedUser });
              }
              return sendJSON(res, { success: false, error: 'Username atau Password salah!' }, 401);
            }
          }

          // 1. Health check
          if (pathname === '/api/health' && req.method === 'GET') {
            return sendJSON(res, {
              status: 'ok',
              mode: 'local-database',
              message: 'Local Church Backend API berjalan dengan normal.'
            });
          }

          // 2. GET /api/cms - Ambil data CMS terpusat
          if (pathname === '/api/cms' && req.method === 'GET') {
            const content = fs.readFileSync(CMS_FILE, 'utf-8');
            const data = JSON.parse(content);
            return sendJSON(res, data);
          }

          // 3. POST /api/cms - Simpan data CMS terpusat
          if (pathname === '/api/cms' && req.method === 'POST') {
            const body = await readBody(req);
            if (!body || typeof body !== 'object') {
              return sendJSON(res, { success: false, error: 'Data tidak valid' }, 400);
            }
            fs.writeFileSync(CMS_FILE, JSON.stringify(body, null, 2), 'utf-8');
            return sendJSON(res, {
              success: true,
              message: 'Data CMS berhasil disimpan ke database lokal (data/cms-data.json)!'
            });
          }

          // 4. POST /api/cms/reset - Reset data CMS ke default
          if (pathname === '/api/cms/reset' && req.method === 'POST') {
            fs.writeFileSync(CMS_FILE, JSON.stringify(defaultCMSData, null, 2), 'utf-8');
            return sendJSON(res, {
              success: true,
              message: 'Data CMS berhasil direset ke nilai awal.',
              data: defaultCMSData
            });
          }

          // 5. POST /api/upload - Simpan foto file asli ke disk (bukan base64 di browser)
          if (pathname === '/api/upload' && req.method === 'POST') {
            const body = await readBody(req);
            const { name, dataUrl } = body;
            if (!dataUrl || !dataUrl.includes(';base64,')) {
              return sendJSON(res, { success: false, error: 'Format data gambar tidak valid' }, 400);
            }

            const matches = dataUrl.match(/^data:(.+?);base64,(.+)$/);
            if (!matches) {
              return sendJSON(res, { success: false, error: 'Gagal membaca format base64' }, 400);
            }

            const mime = matches[1];
            const base64Data = matches[2];
            const buffer = Buffer.from(base64Data, 'base64');

            let ext = '.jpg';
            if (mime.includes('png')) ext = '.png';
            else if (mime.includes('webp')) ext = '.webp';
            else if (mime.includes('gif')) ext = '.gif';
            else if (mime.includes('svg')) ext = '.svg';

            const cleanOriginalName = (name || 'foto')
              .replace(/\.[^/.]+$/, '')
              .replace(/[^a-zA-Z0-9-_]/g, '_');
            const fileName = `${Date.now()}-${cleanOriginalName}${ext}`;
            const targetPath = path.join(UPLOAD_DIR, fileName);

            fs.writeFileSync(targetPath, buffer);
            const publicUrl = `/uploads/${fileName}`;

            return sendJSON(res, {
              success: true,
              url: publicUrl,
              fileName,
              message: 'File gambar berhasil disimpan ke public/uploads/'
            });
          }

          // 6. GET /api/doa - Ambil daftar permohonan doa (untuk admin)
          if (pathname === '/api/doa' && req.method === 'GET') {
            const content = fs.readFileSync(DOA_FILE, 'utf-8');
            const data = JSON.parse(content || '[]');
            return sendJSON(res, data);
          }

          // 7. POST /api/doa - Kirim permohonan doa dari jemaat
          if (pathname === '/api/doa' && req.method === 'POST') {
            const body = await readBody(req);
            const { nama, pokokDoa, telepon } = body;
            if (!nama || !pokokDoa) {
              return sendJSON(res, { success: false, error: 'Nama dan Pokok Doa wajib diisi!' }, 400);
            }

            const content = fs.readFileSync(DOA_FILE, 'utf-8');
            const doaList = JSON.parse(content || '[]');
            const newItem = {
              id: Date.now(),
              nama: String(nama).trim(),
              pokokDoa: String(pokokDoa).trim(),
              telepon: telepon ? String(telepon).trim() : '-',
              tanggal: new Date().toLocaleString('id-ID', {
                dateStyle: 'full',
                timeStyle: 'short'
              })
            };

            doaList.unshift(newItem);
            fs.writeFileSync(DOA_FILE, JSON.stringify(doaList, null, 2), 'utf-8');

            return sendJSON(res, {
              success: true,
              message: 'Puji Tuhan, permohonan doa Anda telah berhasil dikirim dan tersimpan di server!'
            });
          }

          // 8. DELETE /api/doa - Hapus doa oleh admin
          if (pathname === '/api/doa' && req.method === 'DELETE') {
            const id = parsedUrl.searchParams.get('id');
            if (!id) {
              return sendJSON(res, { success: false, error: 'ID tidak diberikan' }, 400);
            }

            const content = fs.readFileSync(DOA_FILE, 'utf-8');
            const doaList = JSON.parse(content || '[]');
            const filtered = doaList.filter((item) => String(item.id) !== String(id));
            fs.writeFileSync(DOA_FILE, JSON.stringify(filtered, null, 2), 'utf-8');

            return sendJSON(res, { success: true, message: 'Permohonan doa berhasil dihapus' });
          }

          return sendJSON(res, { error: 'Endpoint tidak ditemukan' }, 404);
        } catch (err) {
          console.error('[Local API Error]:', err);
          return sendJSON(res, { error: 'Internal Server Error', details: err.message }, 500);
        }
      });
    }
  };
}

