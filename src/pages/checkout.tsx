import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

const WP_BASE = (process.env.NEXT_PUBLIC_WP_BASE || "/tienda/wp").replace(/\/+$/, "");

const fmt = (v: string, symbol = "$") =>
  `${symbol}${(Number(v) / 100).toLocaleString("es-CL")}`;

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any>(null);
  const [placing, setPlacing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Datos mínimos
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address_1: "",
    city: "",
    state: "",
    postcode: "",
    country: "CL",
    payment_method: "bacs", // o "cod" según lo que actives en Woo
  });

  async function loadCart() {
    setLoading(true);
    const res = await fetch(`${WP_BASE}/wp-json/wc/store/cart`, { credentials: "include" });
    const data = await res.json();
    setCart(data);
    setLoading(false);
  }

  useEffect(() => { loadCart(); }, []);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;

    setPlacing(true);
    setMsg(null);

    const payload = {
      billing_address: { ...form },
      shipping_address: { ...form },
      payment_method: form.payment_method,
      payment_data: [], // gateways como MercadoPago podrían requerir aquí más datos
      extensions: {},
      // También puedes enviar 'customer_note' si corresponde
    };

    const res = await fetch(`${WP_BASE}/wp-json/wc/store/checkout`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (res.ok) {
      // Woo normalmente devuelve redirect_url a "Gracias por su pedido"
      if (data.redirect_url) {
        window.location.href = data.redirect_url;
      } else {
        setMsg("Pedido creado correctamente.");
        // Puedes redirigir a /tienda/wp/checkout/order-received/... si lo devuelve
      }
    } else {
      setMsg(data.message || "No fue posible procesar el pedido.");
    }
    setPlacing(false);
  }

  const totals = cart?.totals;

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-semibold mb-2">Checkout</h1>
      <p className="mb-6 text-sm opacity-80">Completa tus datos para continuar.</p>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] gap-6">
        {/* Formulario */}
        <section className="rounded-xl border p-4 md:p-6">
          <form onSubmit={placeOrder} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Nombre</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm mb-1">Apellido</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input type="email" className="w-full border rounded px-3 py-2"
                     value={form.email} onChange={e=>setForm({...form, email:e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm mb-1">Teléfono</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm mb-1">Dirección</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.address_1} onChange={e=>setForm({...form, address_1:e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm mb-1">Ciudad</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.city} onChange={e=>setForm({...form, city:e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm mb-1">Región/Estado</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.state} onChange={e=>setForm({...form, state:e.target.value})} />
            </div>
            <div>
              <label className="block text-sm mb-1">Código postal</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.postcode} onChange={e=>setForm({...form, postcode:e.target.value})} />
            </div>
            <div>
              <label className="block text-sm mb-1">País</label>
              <input className="w-full border rounded px-3 py-2"
                     value={form.country} onChange={e=>setForm({...form, country:e.target.value})} />
            </div>

            <div className="md:col-span-2 mt-2">
              <label className="block text-sm mb-1">Método de pago</label>
              <select
                className="w-full border rounded px-3 py-2"
                value={form.payment_method}
                onChange={(e)=>setForm({...form, payment_method:e.target.value})}
              >
                <option value="bacs">Transferencia bancaria</option>
                <option value="cod">Pago contra entrega</option>
                {/* Agrega aquí otros gateways habilitados en tu Woo */}
              </select>
            </div>

            {msg && <div className="md:col-span-2 text-red-600">{msg}</div>}

            <div className="md:col-span-2 mt-2 flex gap-3">
              <Link href="/carrito" className="px-4 py-2 border rounded">Volver al carrito</Link>
              <button
                type="submit"
                disabled={placing || !cart || cart.items.length === 0}
                className={`px-4 py-2 rounded text-white ${placing ? "bg-gray-400" : "bg-emerald-600 hover:bg-emerald-700"}`}
              >
                {placing ? "Procesando…" : "Confirmar pedido"}
              </button>
            </div>
          </form>
        </section>

        {/* Resumen */}
        <aside className="rounded-xl border p-4 md:p-6">
          <h2 className="text-lg font-semibold mb-4">Resumen</h2>
          {loading && <p>Cargando…</p>}
          {!loading && (!cart || cart.items.length === 0) && <p>No hay productos en el carrito.</p>}

          {cart && cart.items.length > 0 && (
            <>
              <ul className="space-y-2 mb-3">
                {cart.items.map((it:any)=>(
                  <li key={it.key} className="flex justify-between text-sm">
                    <span>{it.name} × {it.quantity}</span>
                    <span>{fmt(it.totals.line_total, cart.totals.currency_symbol)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between py-1"><span>Subtotal (neto)</span><span>{fmt(cart.totals.total_items, cart.totals.currency_symbol)}</span></div>
              <div className="flex justify-between py-1"><span>IVA (19%)</span><span>{fmt(cart.totals.total_tax, cart.totals.currency_symbol)}</span></div>
              <div className="flex justify-between py-2 mt-1 border-t font-semibold">
                <span>Total</span>
                <span>{fmt(cart.totals.total_price, cart.totals.currency_symbol)}</span>
              </div>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
