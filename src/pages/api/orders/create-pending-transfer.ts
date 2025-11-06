import type { NextApiRequest, NextApiResponse } from "next";


type Item = { id: string | number; name: string; price: number; qty: number };
type Body = {
  orderId: string;
  amount: number;
  email: string;
  nombre?: string;
  telefono?: string;
  items?: Item[];
};

type Ok = { ok: true; orderId: string };
type Err = { error: string };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Ok | Err>
) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const { orderId, amount, email, nombre, telefono, items = [] } = req.body as Body;

    if (!orderId || !Number.isFinite(Number(amount)) || !email) {
      return res.status(400).json({ error: "Parámetros inválidos" });
    }

    const supabase = getSupabaseAdmin();

    // 1) Orden como pendiente por transferencia
    const { data: orderRow, error: orderErr } = await supabase
      .from("orders")
      .upsert({
        commerce_order: orderId,
        user_email: email,
        user_name: nombre ?? null,
        user_phone: telefono ?? null,
        amount_clp: Math.round(Number(amount)),
        payment_method: "transferencia",
        status: "pending_transfer",
      }, { onConflict: "commerce_order" })
      .select("id")
      .single();

    if (orderErr || !orderRow) {
      return res.status(500).json({ error: `DB upsert order: ${orderErr?.message ?? "unknown"}` });
    }

    // 2) Items
    if (Array.isArray(items) && items.length > 0) {
      await supabase.from("order_items").delete().eq("order_id", orderRow.id);
      const orderItems = items.map((it) => ({
        order_id: orderRow.id,
        item_id: String(it.id),
        item_name: it.name,
        unit_price: Math.round(Number(it.price)),
        qty: Number(it.qty),
      }));
      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
      if (itemsErr) return res.status(500).json({ error: `DB insert items: ${itemsErr.message}` });
    }

    // 3) Payment pendiente
    const { error: payErr } = await supabase.from("payments").insert({
      order_id: orderRow.id,
      provider: "transferencia",
      status: "pending",
      raw_payload: { note: "Awaiting bank transfer and manual verification" },
    });
    if (payErr) return res.status(500).json({ error: `DB insert payment: ${payErr.message}` });

    return res.status(200).json({ ok: true, orderId });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Transfer create error";
    console.error("[orders/create-pending-transfer] ", msg);
    return res.status(500).json({ error: msg });
  }
}
