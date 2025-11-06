import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Quote } from "@/models/Quote";
import { requireAuth } from "@/lib/auth-guards";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const session = await requireAuth(req, res);
  if (!session) return;

  const customerId = (session.user as any).id;
  const quotes = await Quote.find({ customerId }).sort({ createdAt: -1 }).limit(100);
  res.status(200).json({ ok: true, quotes });
}
