import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSupabase } from "../../lib/supabaseServer";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = getServerSupabase(req, res);
  if (req.method !== "GET") return res.status(405).end();

  const { data, error } = await supabase
    .from("products")
    .select("id,name,slug,price,image_url,stock,category_id,active")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  return res.status(200).json(data ?? []);
}
