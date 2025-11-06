import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type CartItem = {
  key: string;
  id: number;
  name: string;
  quantity: number;
  images?: { src: string }[];
  totals: {
    line_subtotal: string;
    line_total: string;
  };
  variation?: { attribute: string; value: string }[];
};

type Cart = {
  items: CartItem[];
  totals: {
    total_items: string;        // subtotal sin impuestos
    total_tax: string;          // impuestos
    total_price: string;        // total con impuestos
    currency_minor_unit: number;
    currency_symbol: string;
  };
};

const WP_BASE = (process.env.NEXT_PUBLIC_WP_BASE || "/tienda/wp").replace(/\/+$/, "");

const fmt = (v: string, symbol = "$") =>
  `${symbol}${(Number(v) / 100).toLocaleString("es-CL")}`;

export default function CarritoPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchCart() {
    setLoading(true);
    const res = await fetch(`${WP_BASE}/wp-json/wc/store/cart`, { credentials: "include" });
    const data = await res.json();
    setCart(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchCart();
  }, []);

  async function updateQty(key: string, qty: number) {
    if (qty < 1) qty = 1;
    await fetch(`${WP_BASE}/wp-json/wc/store/cart/update-item`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, quantity: qty }),
    });
    fetchCart();
  }

  async function removeItem(key: string) {
    await fetch(`${WP_BASE}/wp-json/wc/store/cart/remove-item`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    fetchCart();
  }

  const isEmpty = !loading && (!cart || cart.items.length === 0);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-semibold mb-2">Carrito de compras</h1>
      <p className="mb-6 text-sm opacity-80">Revisa tus productos.</p>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] gap-6">
        {/* Columna izquierda */}
        <section className="rounded-xl border p-4 md:p-6">
          {loading && <p>Cargando carrito…</p>}

          {isEmpty && (
            <div className="flex flex-col items-start gap-4">
              <p>Tu carrito está vacío.</p>
              <Link href="/tienda" className="px-4 py-2 rounded bg-emerald-600 text-white">
                Ir a la tienda
              </Link>
            </div>
          )}

          {!isEmpty && cart?.items.map((it) => (
            <div key={it.key} className="flex items-center gap-4 py-4 border-b last:border-b-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {it.images?.[0]?.src && (
                <img src={it.images[0].src} alt={it.name} className="w-20 h-20 object-cover rounded" />
              )}

              <div className="flex-1">
                <div className="font-medium">{it.name}</div>
                {it.variation && it.variation.length > 0 && (
                  <div className="text-sm opacity-70">
                    {it.variation.map(v => `${v.attribute}: ${v.value}`).join(" · ")}
                  </div>
                )}

                <div className="mt-2 flex items-center gap-3">
                  <button onClick={() => updateQty(it.key, it.quantity - 1)} className="px-2 py-1 border rounded">-</button>
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => updateQty(it.key, Number(e.target.value || 1))}
                    className="w-16 border rounded px-2 py-1 text-center"
                  />
                  <button onClick={() => updateQty(it.key, it.quantity + 1)} className="px-2 py-1 border rounded">+</button>

                  <button onClick={() => removeItem(it.key)} className="ml-4 text-red-600">
                    Quitar
                  </button>
                </div>
              </div>

              <div className="text-right min-w-[100px]">
                <div className="font-semibold">{fmt(cart!.totals.currency_minor_unit ? it.totals.line_total : it.totals.line_total, cart?.totals.currency_symbol)}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Resumen */}
        <aside className="rounded-xl border p-4 md:p-6">
          <h2 className="text-lg font-semibold mb-4">Resumen</h2>

          <div className="flex justify-between py-1">
            <span>Subtotal (neto)</span>
            <span>{cart ? fmt(cart.totals.total_items, cart.totals.currency_symbol) : "$0"}</span>
          </div>
          <div className="flex justify-between py-1">
            <span>IVA (19%)</span>
            <span>{cart ? fmt(cart.totals.total_tax, cart.totals.currency_symbol) : "$0"}</span>
          </div>
          <div className="flex justify-between py-2 mt-1 border-t font-semibold">
            <span>Total</span>
            <span>{cart ? fmt(cart.totals.total_price, cart.totals.currency_symbol) : "$0"}</span>
          </div>

          <Link
            href="/checkout"
            className={`mt-4 inline-flex w-full items-center justify-center rounded px-4 py-3 text-white ${isEmpty ? "bg-gray-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700"}`}
            aria-disabled={isEmpty}
          >
            Continuar con el pedido
          </Link>

          <p className="mt-3 text-xs opacity-70">
            Los valores publicados son referenciales. El total definitivo podría variar por despacho/instalación y será confirmado en la cotización formal.
          </p>
        </aside>
      </div>
    </main>
  );
}
