import { useEffect, useState } from "react";
import Head from "next/head";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Quote = {
  id: string;
  folio: string;
  created_at: string;
  status: "pendiente" | "en_proceso" | "enviada" | "aprobada" | "rechazada";
  total: number | null;
};

export default function MiCuenta() {
  const [loading, setLoading] = useState(true);
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth?.user;
      if (!user) {
        window.location.replace("/login");
        return;
      }

      // RLS hará que solo veas tus cotizaciones
      const { data } = await supabase
        .from("quotes")
        .select("id, folio, created_at, status, total")
        .order("created_at", { ascending: false });

      setQuotes(data ?? []);
      setLoading(false);
    })();
  }, []);

  const downloadPdf = async (quoteId: string, folio: string) => {
    // Descarga directa desde el bucket PRIVADO (autenticación del usuario + Storage policy)
    const { data, error } = await supabase
      .storage.from("cotizaciones")
      .download(`quotes/${quoteId}.pdf`);

    if (error || !data) {
      alert(error?.message ?? "No se pudo descargar el PDF (aún no subido).");
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cotizacion_${folio}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Head><title>Mi cuenta | Mis cotizaciones</title></Head>
      <Navbar />

      <main className="min-h-screen bg-white text-neutral-900">
        <section className="py-12 border-b border-neutral-200">
          <div className="container mx-auto max-w-6xl px-4">
            <span className="inline-block h-1.5 w-14 rounded bg-emerald-600 mb-5" />
            <h1 className="text-4xl font-extrabold tracking-tight">Mis cotizaciones</h1>
            <p className="mt-3 text-neutral-600">Revisa y descarga tus solicitudes.</p>
          </div>
        </section>

        <section className="py-10">
          <div className="container mx-auto max-w-6xl px-4">
            {loading ? (
              <p>Cargando…</p>
            ) : quotes.length === 0 ? (
              <p>No tienes cotizaciones aún.</p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50 text-neutral-600">
                    <tr>
                      <th className="text-left px-4 py-3">Folio</th>
                      <th className="text-left px-4 py-3">Fecha</th>
                      <th className="text-left px-4 py-3">Estado</th>
                      <th className="text-left px-4 py-3">Total</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {quotes.map((q) => (
                      <tr key={q.id} className="border-t">
                        <td className="px-4 py-3 font-semibold">{q.folio}</td>
                        <td className="px-4 py-3">
                          {new Date(q.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">{q.status}</td>
                        <td className="px-4 py-3">
                          {q.total != null ? `$${Number(q.total).toFixed(0)}` : "-"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => downloadPdf(q.id, q.folio)}
                            className="rounded-lg px-3 py-1.5 bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            Descargar PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
