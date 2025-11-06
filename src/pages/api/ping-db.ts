// pages/api/ping-db.ts
import { dbConnect } from "@/lib/mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  try {
    const conn = await dbConnect();
    res.status(200).json({ ok: true, host: conn.connection.host });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
}
