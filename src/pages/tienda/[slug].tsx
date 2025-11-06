import { GetServerSideProps } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
// import Image from "next/image";

/** Tipos mínimos **/
type WCImage = { id: number; src: string; alt?: string };
type WCAttribute = { id: number; name: string; slug: string; options?: string[] };
type WCProduct = {
  id: number;
  name: string;
  slug: string;
  type: "simple" | "variable" | string;
  price: string;
  regular_price?: string;
  sale_price?: string;
  images: WCImage[];
  attributes: WCAttribute[];
  permalink: string;
};
type WCVariation = {
  id: number;
  price: string;
  regular_price?: string;
  sale_price?: string;
  image?: WCImage;
  attributes: { id: number; name: string; option: string }[];
  in_stock?: boolean;
};
type Props = {
  product: WCProduct;
  variations: WCVariation[]; // vacío si simple
  wpBase: string; // para armar los links de comprar
};

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const slug = String(ctx.params!.slug);
  const { default: WooCommerceRestApi } = await import("@woocommerce/woocommerce-rest-api");

  const api = new WooCommerceRestApi({
    url: process.env.WC_URL!,
    consumerKey: process.env.WC_KEY!,
    consumerSecret: process.env.WC_SECRET!,
    version: "wc/v3",
  });

  try {
    // Buscar por slug
    const { data: list } = await api.get("products", { slug, status: "publish" });
    if (!list || !list.length) return { notFound: true };
    const product: WCProduct = list[0];

    let variations: WCVariation[] = [];
    if (product.type === "variable") {
      // Traer variaciones (paginado simple por si hay muchas)
      const { data: v1 } = await api.get(`products/${product.id}/variations`, { per_page: 100, page: 1 });
      variations = v1;
    }

    return {
      props: {
        product,
        variations,
        wpBase: process.env.NEXT_PUBLIC_WP_BASE || process.env.WC_URL || "",
      },
    };
  } catch (e) {
    console.error("Woo PDP error:", e);
    return { notFound: true };
  }
};

/** Util: convierte "Color" → "attribute_pa_color", "Talla" → "attribute_pa_talla" (slugifica) */
const toAttrKey = (nameOrSlug: string) => {
  const slug = nameOrSlug
    .toLowerCase()
    .normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "");
  return `attribute_pa_${slug}`;
};

/** Util: slug de opción (e.g., "Azul Oscuro" → "azul-oscuro") */
const toOptionSlug = (val: string) =>
  val
    .toLowerCase()
    .normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "");

export default function PDP({ product, variations, wpBase }: Props) {
  const [qty, setQty] = useState(1);

  // Estado de variaciones seleccionadas (clave => valor)
  const initialSel = useMemo(() => {
    const map: Record<string, string> = {};
    (product.attributes || []).forEach((a) => {
      if (a.options && a.options.length > 0) {
        map[toAttrKey(a.slug || a.name)] = toOptionSlug(a.options[0]);
      }
    });
    return map;
  }, [product.attributes]);

  const [selection, setSelection] = useState<Record<string, string>>(initialSel);

  // Encontrar variation_id si el producto es variable y la selección matchea
  const activeVariation = useMemo(() => {
    if (product.type !== "variable" || !variations?.length) return null;

    // Compara attributes normalizados
    const matches = (v: WCVariation) => {
      const kv = Object.fromEntries(
        v.attributes.map((x) => [toAttrKey(x.name), toOptionSlug(x.option)])
      );
      // todas las keys seleccionadas deben coincidir
      return Object.entries(selection).every(([k, val]) => kv[k] === val);
    };

    return variations.find(matches) || null;
  }, [product.type, variations, selection]);

  const priceToShow = activeVariation?.sale_price && activeVariation.sale_price !== "0.00"
    ? { sale: activeVariation.sale_price, regular: activeVariation.regular_price || product.regular_price }
    : product.sale_price && product.sale_price !== "0.00"
      ? { sale: product.sale_price, regular: product.regular_price }
      : { sale: null as string | null, regular: product.price };

  // Construir URL de comprar (add-to-cart)
  const buyHref = useMemo(() => {
    const base = wpBase?.replace(/\/+$/, "") || "";
    if (!base) return "#";

    const usp = new URLSearchParams();
    if (product.type === "variable" && activeVariation) {
      usp.set("add-to-cart", String(activeVariation.id));
      usp.set("variation_id", String(activeVariation.id));
      Object.entries(selection).forEach(([k, v]) => usp.set(k, v));
    } else {
      usp.set("add-to-cart", String(product.id));
    }
    usp.set("quantity", String(qty));

    // Puedes mandar al carrito:
    return `${base}/?${usp.toString()}`;

    // O directo al checkout:
    // return `${base}/checkout/?${usp.toString()}`;
  }, [wpBase, product, activeVariation, selection, qty]);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          {/* {product.images?.[0]?.src && (
            <Image src={product.images[0].src} alt={product.images[0].alt || product.name} width={900} height={900} className="w-full rounded-xl" />
          )} */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {product.images?.[0]?.src && (
            <img src={product.images[0].src} alt={product.images[0].alt || product.name} className="w-full rounded-xl" />
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{product.name}</h1>

          <div className="mt-3 text-xl">
            {priceToShow.sale ? (
              <>
                <span className="line-through opacity-60 mr-2">${priceToShow.regular}</span>
                <span className="font-bold">${priceToShow.sale}</span>
              </>
            ) : (
              <span className="font-bold">${priceToShow.regular}</span>
            )}
          </div>

          {/* Selectores de atributos si es variable */}
          {product.type === "variable" && product.attributes?.length > 0 && (
            <div className="mt-5 space-y-4">
              {product.attributes.map((a) => {
                const key = toAttrKey(a.slug || a.name);
                const opts = a.options || [];
                return (
                  <div key={key}>
                    <label className="block text-sm mb-1">{a.name}</label>
                    <select
                      className="border rounded px-3 py-2"
                      value={selection[key] ?? ""}
                      onChange={(e) => setSelection((s) => ({ ...s, [key]: e.target.value }))}
                    >
                      {opts.map((op) => {
                        const val = toOptionSlug(op);
                        return <option key={val} value={val}>{op}</option>;
                      })}
                    </select>
                  </div>
                );
              })}
            </div>
          )}

          {/* Cantidad */}
          <div className="mt-4">
            <label className="block text-sm mb-1">Cantidad</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value || "1")))}
              className="border rounded px-3 py-2 w-28"
            />
          </div>

          <div className="mt-6 flex gap-3">
            <Link href={buyHref} className="px-5 py-3 rounded-lg border shadow-sm">
              Agregar al carrito
            </Link>
            <Link
              href={buyHref.replace("/?", "/checkout/?")}
              className="px-5 py-3 rounded-lg border shadow-sm"
            >
              Comprar ahora
            </Link>
          </div>

          <div className="mt-6">
            <Link href="/tienda" className="text-sm underline">← Volver a la tienda</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
