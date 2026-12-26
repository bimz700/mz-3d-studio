import crypto from 'node:crypto';
import {
  checkAdminEmail, emailSenderReady, hashOtp, readOtp, sendOtpEmail, writeOtp
} from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });
  const { email } = req.body || {};
  if (!checkAdminEmail(email)) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Email tidak terdaftar sebagai admin' });
  }
  if (!emailSenderReady()) {
    return res.status(503).json({
      error: 'Pengirim email OTP belum dipasang. Pasang integrasi Resend di Vercel atau tambahkan env RESEND_API_KEY, lalu coba lagi.'
    });
  }
  const existing = await readOtp();
  if (existing?.sentAt && Date.now() - existing.sentAt < 60 * 1000 && !existing.used) {
    return res.status(429).json({ error: 'OTP baru saja dikirim. Tunggu semenit sebelum minta lagi.' });
  }
  const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  try {
    await sendOtpEmail(process.env.ADMIN_EMAIL.trim(), otp);
  } catch (e) {
    return res.status(502).json({ error: 'Gagal mengirim email OTP: ' + (e?.message || 'tidak diketahui') });
  }
  await writeOtp({
    otpHash: hashOtp(otp),
    expiresAt: Date.now() + 10 * 60 * 1000,
    sentAt: Date.now(),
    attempts: 0,
    used: false
  });
  return res.status(200).json({ ok: true, message: 'Kode OTP terkirim ke email admin. Berlaku 10 menit.' });
}
