import Link from "next/link";

type CardProps = {
  slug: string;
  name: string;
  image?: { sourceUrl?: string; altText?: string | null };
};

export function ProductCard({ slug, name, image }: CardProps) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white shadow-sm overflow-hidden">
      <div className="aspect-[4/3] bg-gray-100">
        {image?.sourceUrl ? (
          // puedes cambiar por next/image si quieres
          <img
            src={image.sourceUrl}
            alt={image.altText ?? name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-gray-400 text-sm">
            Sin imagen
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 font-semibold text-black">{name}</h3>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/tienda/${slug}`}
            className="rounded-xl border px-3 py-2 text-sm hover:bg-black/5"
          >
            Leer más
          </Link>

          <Link
            href="/tienda/cotizacion"
            className="ml-auto inline-flex items-center rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Solicitar cotización
          </Link>
        </div>
      </div>
    </div>
  );
}
