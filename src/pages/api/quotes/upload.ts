// src/pages/api/quotes/upload.ts
import type { NextApiRequest, NextApiResponse } from "next";

type Body = { quoteId: string; pdfBase64: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    const { quoteId, pdfBase64 } = req.body as Body;

    if (!quoteId || !pdfBase64) {
      return res.status(400).json({ error: "Missing fields: quoteId, pdfBase64" });
    }

    // Valida UUID v4 simple (ajústalo si usas otro formato)
    const uuidV4 =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidV4.test(quoteId)) {
      return res.status(400).json({ error: "Invalid quoteId format" });
    }

    // Quita prefijo data URL si vino incluido
    const base64 = pdfBase64.replace(/^data:application\/pdf;base64,/, "");

    // Convierte a Buffer
    const buffer = Buffer.from(base64, "base64");
    if (buffer.length === 0) {
      return res.status(400).json({ error: "Empty PDF payload" });
    }

    const path = `quotes/${quoteId}.pdf`;

    const { error } = await supabaseAdmin
      .storage
      .from("cotizaciones")
      .upload(path, buffer, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: true, // reemplaza si ya existía
      });

    if (error) return res.status(400).json({ error: error.message });

    return res.status(200).json({ ok: true, path, size: buffer.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error";
    return res.status(500).json({ error: msg });
  }
}
