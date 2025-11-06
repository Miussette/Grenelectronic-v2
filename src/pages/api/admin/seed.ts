import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const emails = (process.env.ADMIN_EMAILS ?? '').split(',').map(s=>s.trim()).filter(Boolean);
  const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  for (const email of emails) {
    await svc.rpc('upsert_admin_by_email', { p_email: email });
  }
  res.json({ ok: true, admins: emails });
}
