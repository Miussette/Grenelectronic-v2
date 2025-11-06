import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Quote } from "@/models/Quote";
import { requireAdmin, requireAuth } from "@/lib/auth-guards";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  if (req.method === "GET") {
    // Solo admin ve todas las cotizaciones
    const session = await requireAdmin(req, res);
    if (!session) return;
    const quotes = await Quote.find({}).sort({ createdAt: -1 }).limit(200);
    return res.status(200).json({ ok: true, quotes });
  }

  if (req.method === "POST") {
    // Cliente crea su cotización
    const session = await requireAuth(req, res);
    if (!session) return;

    const payload = req.body; // { items, note, totals? }
    const q = await Quote.create({
      customerId: (session.user as any).id,
      items: payload.items || [],
      note: payload.note || "",
      totals: payload.totals || {},
    });
    return res.status(201).json({ ok: true, quote: q });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).json({ ok: false, error: "Method Not Allowed" });
}
