// /pages/admin/products.tsx
import { useEffect, useState } from "react";
import type { GetServerSidePropsContext, GetServerSidePropsResult } from "next";
import { requireAdmin } from '../../lib/adminGuard';
export const getServerSideProps = (ctx: GetServerSidePropsContext) =>
  requireAdmin(
    ctx,
    async (): Promise<GetServerSidePropsResult<Record<string, unknown>>> => ({ props: {} })
  );

type ProductRow = {
  id: number;
  name: string;
  price: number | string;
  stock: number;
  active: boolean;
};

export default function AdminProducts() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/admin/products");
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error al cargar productos");
        setRows(j);
      } catch (e: any) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function del(id: number) {
    if (!confirm("¿Eliminar producto?")) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) setRows((x) => x.filter((r) => r.id !== id));
  }

  return (
    <main className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Productos</h1>
        <a
          className="bg-emerald-600 text-white rounded px-4 py-2"
          href="/admin/products-new"
        >
          + Nuevo
        </a>
      </div>

      {loading && <p>Cargando…</p>}
      {err && <p className="text-red-600">{err}</p>}

      {!loading && !err && (
        <table className="w-full text-sm border">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-2 text-left">Nombre</th>
              <th className="p-2">Precio</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Activo</th>
              <th className="p-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.name}</td>
                <td className="p-2">${Number(r.price).toFixed(0)}</td>
                <td className="p-2">{r.stock}</td>
                <td className="p-2">{r.active ? "Sí" : "No"}</td>
                <td className="p-2">
                  <button
                    onClick={() => del(r.id)}
                    className="text-red-600 underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className="p-4 text-center text-gray-500" colSpan={5}>
                  No hay productos aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}
