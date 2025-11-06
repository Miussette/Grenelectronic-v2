import type { NextApiRequest, NextApiResponse } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Product } from "@/models/Product";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  if (req.method === "GET") {
    const { q, category, active } = req.query;
    const filter: any = {};
    if (q) filter.name = { $regex: String(q), $options: "i" };
    if (category) filter.categories = String(category);
    if (active !== undefined) filter.active = active === "true";

    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.status(200).json({ ok: true, products });
  }

  if (req.method === "POST") {
    // Aplica auth/roles aquí
    const body = req.body;
    const created = await Product.create(body);
    return res.status(201).json({ ok: true, product: created });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ ok: false, error: "Method Not Allowed" });
}