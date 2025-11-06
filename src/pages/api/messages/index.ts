import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Message } from "@/models/Message";
import { requireAdmin, requireAuth } from "@/lib/auth-guards";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  if (req.method === "GET") {
    const session = await requireAdmin(req, res);
    if (!session) return;
    const msgs = await Message.find({}).sort({ createdAt: -1 }).limit(200);
    return res.status(200).json({ ok: true, messages: msgs });
  }

  if (req.method === "POST") {
    // Puede venir desde un formulario público o usuario autenticado
    const { subject, body, quoteId, fromEmail, name } = req.body || {};

    let fromUserId: string | undefined;
    const session = await requireAuth(req, res);
    if (session) fromUserId = (session.user as any).id;

    const msg = await Message.create({
      fromUserId,
      fromEmail: fromEmail || null,
      name: name || null,
      subject,
      body,
      quoteId: quoteId || null,
    });
    return res.status(201).json({ ok: true, message: msg });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).json({ ok: false, error: "Method Not Allowed" });
}
