import { checkAdminEmail, readOtp, setPassword, verifyOtp, writeOtp } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });
  const { email, otp, password, confirm } = req.body || {};
  if (!checkAdminEmail(email)) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Email tidak terdaftar sebagai admin' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter' });
  }
  if (password !== confirm) {
    return res.status(400).json({ error: 'Konfirmasi kata sandi tidak sama' });
  }
  const stored = await readOtp();
  if (!stored || stored.used) {
    return res.status(400).json({ error: 'Belum ada OTP aktif. Minta kode OTP dulu.' });
  }
  if (Date.now() > stored.expiresAt) {
    return res.status(400).json({ error: 'Kode OTP sudah kedaluwarsa. Minta kode baru.' });
  }
  if ((stored.attempts || 0) >= 5) {
    return res.status(429).json({ error: 'Terlalu banyak percobaan. Minta kode OTP baru.' });
  }
  if (!verifyOtp(otp, stored.otpHash)) {
    await writeOtp({ ...stored, attempts: (stored.attempts || 0) + 1 });
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Kode OTP salah' });
  }
  try {
    await setPassword(password);
    await writeOtp({ ...stored, used: true, usedAt: Date.now() });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menyimpan kata sandi baru' });
  }
  return res.status(200).json({ ok: true });
}
