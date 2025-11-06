import type { GetServerSideProps } from "next";
import Head from "next/head";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/shop/ProductCard";
import supabaseAdmin from "../../../lib/supabaseAdmin";
import type { Category, Product } from "../../../types/product";

type Props = { cat: Category; prods: Product[]; page: number };

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, query }) => {
  const slug = String(params?.slug ?? "");
  const page = Number(query?.page ?? 1);
  const pageSize = 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: cat, error: e1 } = await supabaseAdmin
    .from("categories").select("*").eq("slug", slug).single();
  if (e1 || !cat) return { notFound: true };

  const { data: prods } = await supabaseAdmin
    .from("products")
    .select("id,name,slug,price,image_urls")
    .eq("status", "publish")
    .eq("category_id", cat.id)
    .range(from, to);

  return { props: { cat, prods: (prods ?? []) as Product[], page } };
};
export default function CatPage({ cat, prods }: Props) {
  return (
    <>
      <Head><title>{cat.name} | Tienda</title></Head>
      <Navbar />
      <main className="bg-white text-neutral-900">
        <section className="py-12">
          <div className="container mx-auto max-w-6xl px-4">
            <h1 className="text-3xl font-bold">{cat.name}</h1>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {prods.map(p => (
                <ProductCard
                  key={p.id}
                  title={p.name}
                  price={p.price}
                  href={`/tienda/producto/${p.slug}`}
                  image={p.image_urls?.[0] ?? null}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
