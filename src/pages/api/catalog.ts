import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSupabase } from "@/lib/supabaseServer";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = getServerSupabase(req, res);

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}
