import { checkAuth, checkPasswordAsync, setPassword } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });
  if (!checkAuth(req)) return res.status(401).json({ error: 'Belum masuk' });
  const { oldPassword, password, confirm } = req.body || {};
  if (!(await checkPasswordAsync(oldPassword))) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Kata sandi lama salah' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter' });
  }
  if (password !== confirm) {
    return res.status(400).json({ error: 'Konfirmasi kata sandi tidak sama' });
  }
  try {
    await setPassword(password);
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menyimpan kata sandi baru' });
  }
  return res.status(200).json({ ok: true });
}
