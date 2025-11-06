import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.headers['x-seed-secret'] !== process.env.SEED_SECRET) return res.status(401).end();
  const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const emails = (process.env.ADMIN_EMAILS ?? '').split(',').map(s=>s.trim()).filter(Boolean);
  for (const email of emails) {
    await svc.rpc('upsert_admin_by_email', { p_email: email });
  }
  res.json({ ok: true, admins: emails });
}
