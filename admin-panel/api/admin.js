import { checkAuth, readConfig, writeConfig } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!checkAuth(req)) return res.status(401).json({ error: 'Belum masuk' });
  if (req.method === 'GET') {
    return res.status(200).json(await readConfig());
  }
  if (req.method === 'POST') {
    try {
      const saved = await writeConfig(req.body || {});
      return res.status(200).json({ ok: true, config: saved });
    } catch (e) {
      return res.status(500).json({ error: 'Gagal menyimpan: ' + (e?.message || 'tidak diketahui') });
    }
  }
  return res.status(405).json({ error: 'Method tidak diizinkan' });
}
