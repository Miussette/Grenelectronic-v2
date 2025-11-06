import { GetServerSideProps } from "next";
import Link from "next/link";
// import Image from "next/image";

type WCImage = { id: number; src: string; alt?: string };
type WCProduct = {
  id: number;
  name: string;
  slug: string;
  price: string;
  regular_price?: string;
  sale_price?: string;
  images: WCImage[];
  permalink: string; // <- lo trae Woo, útil si quieres abrir la ficha nativa
};

type Props = {
  products: WCProduct[];
  page: number;
  totalPages: number;
  q?: string;
  cat?: string;
  min?: string;
  max?: string;
};

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { default: WooCommerceRestApi } = await import("@woocommerce/woocommerce-rest-api");

  const page = Number(ctx.query.page ?? 1) || 1;
  const per_page = 12;

  const api = new WooCommerceRestApi({
    url: process.env.WC_URL!,
    consumerKey: process.env.WC_KEY!,
    consumerSecret: process.env.WC_SECRET!,
    version: "wc/v3",
  });

  const params: Record<string, any> = {
    per_page,
    page,
    status: "publish",
  };
  if (ctx.query.q) params.search = String(ctx.query.q);
  if (ctx.query.cat) params.category = String(ctx.query.cat);
  if (ctx.query.min) params.min_price = String(ctx.query.min);
  if (ctx.query.max) params.max_price = String(ctx.query.max);
  if (ctx.query.orderby) params.orderby = String(ctx.query.orderby);

  try {
    const resp = await api.get("products", params);
    const products: WCProduct[] = resp.data;
    const totalPages = Number(resp.headers["x-wp-totalpages"] ?? 1) || 1;

    const props: Props = { products, page, totalPages };
    if (ctx.query.q) props.q = String(ctx.query.q);
    if (ctx.query.cat) props.cat = String(ctx.query.cat);
    if (ctx.query.min) props.min = String(ctx.query.min);
    if (ctx.query.max) props.max = String(ctx.query.max);

    return { props };
  } catch (e) {
    console.error("Woo list error:", e);
    return { props: { products: [], page: 1, totalPages: 1 } };
  }
};

export default function TiendaIndex({ products, page, totalPages }: Props) {
  // Prefijo proxy hacia WP (lo servimos bajo el mismo dominio)
  const wpBase =
    (process.env.NEXT_PUBLIC_WP_BASE || "/tienda/wp").toString().replace(/\/+$/, "");

  // CTA directo a checkout/cart nativo de WP pero bajo nuestro dominio
  const buyUrl = (productId: number, qty = 1) => {
    const usp = new URLSearchParams({
      "add-to-cart": String(productId),
      quantity: String(qty),
    });
    return `${wpBase}/checkout/?${usp.toString()}`; // o `${wpBase}/?${usp.toString()}` para enviar al carrito
  };

  const qs = (overrides: Record<string, string | number | undefined> = {}) => {
    const search =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();

    Object.entries(overrides).forEach(([k, v]) => {
      if (v === undefined || v === "" || v === null) search.delete(k);
      else search.set(k, String(v));
    });

    const query = search.toString();
    return query ? `/tienda?${query}` : "/tienda";
  };

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-semibold mb-4">Tienda</h1>

      {/* Filtros mínimos */}
      <form method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <input name="q" placeholder="Buscar..." className="border rounded px-3 py-2" />
        <input name="min" placeholder="Precio mín." className="border rounded px-3 py-2" />
        <input name="max" placeholder="Precio máx." className="border rounded px-3 py-2" />
        <button className="border rounded px-3 py-2">Filtrar</button>
      </form>

      {products.length === 0 && <p>No hay productos publicados.</p>}

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((p) => (
          <li key={p.slug} className="border rounded-xl p-4 shadow-sm">
            {/* Card: abre PDP en Next (tu front) */}
            <Link href={`/tienda/${p.slug}`} className="block">
              {/* {p.images?.[0]?.src && (
                <Image
                  src={p.images[0].src}
                  alt={p.images[0].alt || p.name}
                  width={600}
                  height={450}
                  className="w-full h-56 object-cover rounded-lg mb-3"
                />
              )} */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.images?.[0]?.src && (
                <img
                  src={p.images[0].src}
                  alt={p.images[0].alt || p.name}
                  className="w-full h-56 object-cover rounded-lg mb-3"
                />
              )}
              <h2 className="font-medium line-clamp-2 min-h-[3.5rem]">{p.name}</h2>
              <div className="mt-2 text-lg font-semibold">
                {p.sale_price && p.sale_price !== "0.00" ? (
                  <>
                    <span className="line-through opacity-60 mr-2">
                      ${p.regular_price}
                    </span>
                    <span>${p.sale_price}</span>
                  </>
                ) : (
                  <span>${p.price}</span>
                )}
              </div>
            </Link>

            {/* CTAs hacia WP bajo el mismo dominio */}
            <div className="mt-3 flex gap-2">
              {/* Ficha nativa de WP proxyeada: /tienda/wp/product/slug */}
              <a href={`${wpBase}/product/${p.slug}`} className="px-3 py-2 border rounded">
                Ver en tienda
              </a>
              {/* Compra directa (ideal para productos simples) */}
              <a href={buyUrl(p.id, 1)} className="px-3 py-2 border rounded">
                Comprar ahora
              </a>
            </div>
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          {page > 1 && (
            <Link className="px-3 py-2 border rounded" href={qs({ page: page - 1 })}>
              Anterior
            </Link>
          )}
          <span className="px-3 py-2">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <Link className="px-3 py-2 border rounded" href={qs({ page: page + 1 })}>
              Siguiente
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
