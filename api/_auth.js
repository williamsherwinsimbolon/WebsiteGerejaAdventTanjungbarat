import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

function getSigningSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SECRET_KEY || process.env.ADMIN_PASSWORD || 'fallback-dev-secret';
}

export function signAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      u: username,
      exp: Date.now() + 24 * 60 * 60 * 1000 // 24 jam
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function signVoterToken(voterId, username) {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'voter',
      vid: voterId,
      u: username,
      exp: Date.now() + 12 * 60 * 60 * 1000 // 12 jam
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function decodeAndVerifyToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  const match = String(auth).match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  const parts = match[1].split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function verifyAdminToken(req) {
  const parsed = decodeAndVerifyToken(req);
  if (!parsed) return null;
  if (parsed.role && parsed.role !== 'admin') return null;
  return parsed;
}

export function verifyVoterToken(req) {
  const parsed = decodeAndVerifyToken(req);
  if (!parsed || parsed.role !== 'voter' || !parsed.vid) return null;
  return parsed;
}

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}
