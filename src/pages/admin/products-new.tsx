// src/pages/admin/products-new.tsx
import { useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "@/lib/supabaseClient";
import { requireAdmin } from "@/lib/adminGuard";

import type { GetServerSidePropsContext, GetServerSidePropsResult } from "next";
export const getServerSideProps = (ctx: GetServerSidePropsContext) =>
  requireAdmin(ctx, async (): Promise<GetServerSidePropsResult<Record<string, unknown>>> => ({ props: {} }));

export default function NewProduct() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setSaving(true); setErr(null);
    let image_url: string | undefined;

    try {
      if (file) {
        const path = `p-${Date.now()}-${file.name}`;
        const { error: upErr } = await supabase.storage.from("product-images").upload(path, file);
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("product-images").getPublicUrl(path);
        image_url = data.publicUrl;
      }

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price, stock, image_url, active: true }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Error al crear");
      router.push("/admin/products");
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="max-w-lg mx-auto p-6 space-y-3">
      <h1 className="text-xl font-semibold">Nuevo Producto</h1>
      {err && <p className="text-red-600 text-sm">{err}</p>}

      <input className="border p-2 w-full" placeholder="Nombre" value={name} onChange={e=>setName(e.target.value)} />
      <input className="border p-2 w-full" type="number" placeholder="Precio" value={price} onChange={e=>setPrice(Number(e.target.value))} />
      <input className="border p-2 w-full" type="number" placeholder="Stock" value={stock} onChange={e=>setStock(Number(e.target.value))} />
      <input type="file" onChange={e=>setFile(e.target.files?.[0] ?? null)} />

      <button className="bg-emerald-600 text-white px-4 py-2 rounded disabled:opacity-60" onClick={save} disabled={saving}>
        {saving ? "Guardando..." : "Guardar"}
      </button>
    </main>
  );
}
