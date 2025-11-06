import type { GetServerSideProps } from "next";
import Head from "next/head";
import Image from "next/image";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import supabaseAdmin from "../../../lib/supabaseAdmin";
import type { Product } from "../../../types/product";

type Props = { product: Product };

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  const slug = String(params?.slug || "");
  const { data, error } = await supabaseAdmin
    .from("products").select("*").eq("slug", slug).single();
  if (error || !data) return { notFound: true };
  return { props: { product: data } };
};

export default function ProductPage({ product }: Props) {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "https://grenelectronic.cl";
  const url = `${base}/tienda/producto/${product.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image_urls ?? [],
    description: product.description ?? "",
    offers: {
      "@type": "Offer",
      priceCurrency: "CLP",
      price: product.price ?? 0,
      availability:
        (product.stock ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url,
    },
  };

  return (
    <>
      <Head>
        <title>{product.name} | Grenelectronic</title>
        <meta name="description" content={product.description ?? product.name} />
        <link rel="canonical" href={url} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>

      <Navbar />

      <main className="bg-white text-neutral-900">
        <section className="py-12">
          <div className="container mx-auto max-w-6xl px-4 grid lg:grid-cols-2 gap-8">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              {product.image_urls?.[0] ? (
                <Image
                  src={product.image_urls[0]}
                  alt={product.name}
                  width={1200}
                  height={900}
                  className="w-full h-auto rounded-lg object-contain"
                  unoptimized
                />
              ) : (
                <div className="aspect-[4/3] bg-neutral-200 rounded-lg" />
              )}
            </div>

            <div>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              {product.price != null && (
                <p className="mt-3 text-2xl font-semibold text-emerald-700">
                  ${product.price.toLocaleString("es-CL")}
                </p>
              )}
              {product.description && (
                <p className="mt-4 text-neutral-700 whitespace-pre-line">{product.description}</p>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
