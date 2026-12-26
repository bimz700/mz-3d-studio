import { list, put } from '@vercel/blob';
import crypto from 'node:crypto';

export const DEFAULT_CONFIG = {
  app: 'Mz 3D Studio',
  update: {
    latestVersion: '1.0.0',
    downloadUrl: '',
    changelog: '',
    minVersion: '1.0.0'
  },
  announcement: {
    enabled: false,
    title: '',
    message: ''
  },
  maintenance: {
    enabled: false,
    message: 'Mz 3D Studio sedang perawatan. Coba lagi nanti ya.'
  },
  updatedAt: null
};

export async function readConfig() {
  try {
    const { blobs } = await list({ prefix: 'config.json', limit: 10 });
    const blob = blobs.find((b) => b.pathname === 'config.json');
    if (!blob) return structuredClone(DEFAULT_CONFIG);
    const res = await fetch(`${blob.url}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return structuredClone(DEFAULT_CONFIG);
    const data = await res.json();
    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...data,
      update: { ...DEFAULT_CONFIG.update, ...(data.update || {}) },
      announcement: { ...DEFAULT_CONFIG.announcement, ...(data.announcement || {}) },
      maintenance: { ...DEFAULT_CONFIG.maintenance, ...(data.maintenance || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

export async function writeConfig(config) {
  const clean = {
    app: 'Mz 3D Studio',
    update: {
      latestVersion: String(config?.update?.latestVersion || '').slice(0, 32),
      downloadUrl: String(config?.update?.downloadUrl || '').slice(0, 500),
      changelog: String(config?.update?.changelog || '').slice(0, 2000),
      minVersion: String(config?.update?.minVersion || '').slice(0, 32)
    },
    announcement: {
      enabled: Boolean(config?.announcement?.enabled),
      title: String(config?.announcement?.title || '').slice(0, 120),
      message: String(config?.announcement?.message || '').slice(0, 1000)
    },
    maintenance: {
      enabled: Boolean(config?.maintenance?.enabled),
      message: String(config?.maintenance?.message || '').slice(0, 500)
    },
    updatedAt: new Date().toISOString()
  };
  await put('config.json', JSON.stringify(clean, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0
  });
  return clean;
}

function sign(exp) {
  return crypto.createHmac('sha256', process.env.ADMIN_PASSWORD || '')
    .update(String(exp)).digest('hex');
}

export function makeToken() {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  return `${exp}.${sign(exp)}`;
}

export function checkAuth(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)mz3d_admin=([^;]+)/);
  if (!match) return false;
  const [exp, sig] = decodeURIComponent(match[1]).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function checkPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || typeof password !== 'string') return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---- Klaim kata sandi satu kali ----
// Hash kata sandi hasil klaim disimpan di Blob dengan nama file acak
// (addRandomSuffix) supaya URL-nya tidak bisa ditebak; daftar blob hanya
// bisa dibaca server memakai token Blob.
export async function readAuth() {
  try {
    const { blobs } = await list({ prefix: 'auth-', limit: 100 });
    if (!blobs.length) return null;
    const blob = blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0];
    const res = await fetch(`${blob.url}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function writeAuth(auth) {
  await put('auth.json', JSON.stringify(auth), {
    access: 'public',
    addRandomSuffix: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0
  });
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPasswordHash(password, stored) {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'),
      expected.length, { N: Number(n), r: Number(r), p: Number(p) });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// Sesudah klaim berhasil hanya kata sandi baru yang berlaku;
// sebelum itu kata sandi lama dari env ADMIN_PASSWORD tetap jalan.
export async function checkPasswordAsync(password) {
  if (typeof password !== 'string' || !password) return false;
  const auth = await readAuth();
  if (auth?.passwordHash) return verifyPasswordHash(password, auth.passwordHash);
  return checkPassword(password);
}

export function checkClaimCode(code) {
  const expected = (process.env.CLAIM_CODE_HASH || '').toLowerCase();
  if (!expected || typeof code !== 'string' || !code) return false;
  const actual = crypto.createHash('sha256').update(code.trim()).digest('hex');
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---- Login email + reset OTP + ganti kata sandi ----
export function checkAdminEmail(email) {
  const expected = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!expected || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === expected;
}

// Ganti kata sandi (reset OTP / menu ganti sandi) tanpa membuka lagi
// alur klaim: flag claimUsed yang sudah ada dipertahankan, dan sesudah
// kata sandi ditetapkan lewat jalur mana pun klaim dianggap terpakai.
export async function setPassword(password) {
  const existing = (await readAuth()) || {};
  await writeAuth({
    ...existing,
    passwordHash: hashPassword(password),
    claimUsed: true,
    passwordChangedAt: new Date().toISOString()
  });
}

// OTP disimpan sebagai hash di Blob nama acak, sama seperti auth.
export async function readOtp() {
  try {
    const { blobs } = await list({ prefix: 'otp-', limit: 100 });
    if (!blobs.length) return null;
    const blob = blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0];
    const res = await fetch(`${blob.url}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function writeOtp(otp) {
  await put('otp.json', JSON.stringify(otp), {
    access: 'public',
    addRandomSuffix: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0
  });
}

export function hashOtp(otp) {
  return crypto.createHash('sha256')
    .update(`mz3d-otp:${process.env.ADMIN_PASSWORD || ''}:${otp}`).digest('hex');
}

export function verifyOtp(otp, storedHash) {
  if (typeof otp !== 'string' || !storedHash) return false;
  const a = Buffer.from(hashOtp(otp.trim()));
  const b = Buffer.from(storedHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Pengirim email OTP lewat Resend. Butuh env RESEND_API_KEY
// (pasang integrasi Resend di Vercel Marketplace atau buat API key di
// resend.com lalu tambahkan sebagai env var proyek). EMAIL_FROM opsional;
// bawaan onboarding@resend.dev hanya bisa mengirim ke email pemilik akun
// Resend, jadi daftar Resend memakai email admin yang sama.
export function emailSenderReady() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendOtpEmail(to, otp) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'Mz 3D Studio <onboarding@resend.dev>',
      to: [to],
      subject: 'Kode OTP reset kata sandi Panel Admin Mz 3D Studio',
      text: `Kode OTP kamu: ${otp}\n\nKode ini berlaku 10 menit dan hanya bisa dipakai sekali buat menetapkan kata sandi baru panel admin Mz 3D Studio. Kalau kamu tidak meminta reset, abaikan email ini.`
    })
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Pengirim email menolak (${res.status}) ${detail.slice(0, 200)}`);
  }
}
