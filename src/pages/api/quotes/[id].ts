import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Quote } from "@/models/Quote";
import { requireAdmin } from "@/lib/auth-guards";
import { isValidObjectId } from "mongoose";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  const { id } = req.query;
  if (!isValidObjectId(String(id))) return res.status(400).json({ ok: false, error: "Invalid id" });

  if (req.method === "PUT") {
    const session = await requireAdmin(req, res);
    if (!session) return;
    const updated = await Quote.findByIdAndUpdate(id, req.body, { new: true });
    return res.status(200).json({ ok: true, quote: updated });
  }

  if (req.method === "GET") {
    const session = await requireAdmin(req, res);
    if (!session) return;
    const quote = await Quote.findById(id);
    if (!quote) return res.status(404).json({ ok: false, error: "Not found" });
    return res.status(200).json({ ok: true, quote });
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  res.status(405).json({ ok: false, error: "Method Not Allowed" });
}
