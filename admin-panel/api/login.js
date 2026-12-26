import { checkAdminEmail, checkPasswordAsync, makeToken } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });
  const { email, password } = req.body || {};
  const emailOk = checkAdminEmail(email);
  const passwordOk = await checkPasswordAsync(password);
  if (!emailOk || !passwordOk) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Email atau kata sandi salah' });
  }
  res.setHeader('Set-Cookie',
    `mz3d_admin=${encodeURIComponent(makeToken())}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`);
  res.status(200).json({ ok: true });
}
