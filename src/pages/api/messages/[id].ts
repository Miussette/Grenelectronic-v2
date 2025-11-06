import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Message } from "@/models/Message";
import { requireAdmin } from "@/lib/auth-guards";
import { isValidObjectId } from "mongoose";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  if (req.method !== "PUT") {
    res.setHeader("Allow", ["PUT"]);
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const { id } = req.query;
  if (!isValidObjectId(String(id))) return res.status(400).json({ ok: false, error: "Invalid id" });

  const updated = await Message.findByIdAndUpdate(id, req.body, { new: true });
  res.status(200).json({ ok: true, message: updated });
}
