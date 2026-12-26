import { checkClaimCode, hashPassword, readAuth, writeAuth } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });
  const { code, password, confirm } = req.body || {};
  if (!checkClaimCode(code)) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Kode klaim salah' });
  }
  const existing = await readAuth();
  if (existing?.claimUsed) {
    return res.status(410).json({ error: 'Kode klaim sudah dipakai' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter' });
  }
  if (password !== confirm) {
    return res.status(400).json({ error: 'Konfirmasi kata sandi tidak sama' });
  }
  try {
    await writeAuth({
      passwordHash: hashPassword(password),
      claimUsed: true,
      claimedAt: new Date().toISOString()
    });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menyimpan kata sandi baru' });
  }
  return res.status(200).json({ ok: true });
}
