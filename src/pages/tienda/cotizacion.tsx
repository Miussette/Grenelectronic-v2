// src/pages/tienda/cotizacion.tsx
import Head from "next/head";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";


export default function CotizacionPage() {
  const inputBase =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 " +
    "placeholder-neutral-400 text-neutral-900 " +
    "focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/40 outline-none";

  type FormState = {
    nombre: string;
    email: string;
    telefono: string;
    empresa: string;
    direccion: string; // obligatorio
    rut: string;       // obligatorio
    tipo: string;
    fecha: string;
    mensaje: string;
  };

  const [form, setForm] = useState<FormState>({
    nombre: "",
    email: "",
    telefono: "",
    empresa: "",
    direccion: "",
    rut: "",
    tipo: "Señalética LED",
    fecha: "",
    mensaje: "",
  });

  // Modal + folio desde DB
  const [showModal, setShowModal] = useState(false);
  const [folio, setFolio] = useState<string>("");

  const todayStr = useMemo(() => {
    const d = new Date();
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  }, []);

  // ======= SUBMIT: inserta en DB, genera PDF, sube a Storage y abre modal =======
  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();

    // 1) exigir login
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (!user) {
      window.location.href = "/login";
      return;
    }

    // 2) crear cotización en DB (folio se autogenera por trigger)
    const createRes = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_id: user.id,
        company: form.empresa || null,
        contact_email: form.email,
        contact_phone: form.telefono,
        rut: form.rut,
        address: form.direccion,
        type: form.tipo,
        target_date: form.fecha || null,
        message: form.mensaje,
      }),
    });

    const created = await createRes.json();
    if (!createRes.ok) {
      alert(created.error || "No se pudo crear la cotización");
      return;
    }
    const { id: quoteId, folio: folioDb } = created;

    // 3) generar PDF
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold"); doc.setFontSize(16);
    doc.text("Solicitud de Cotización", 14, 18);

    doc.setFontSize(11); doc.setFont("helvetica", "normal");
    doc.text(`Folio: ${folioDb}`, 14, 26);
    doc.text(`Fecha: ${todayStr}`, 100, 26);

    let y = 38; const L = 20;
    doc.setFont("helvetica","bold"); doc.text("Datos del solicitante",14,y); y+=8;
    doc.setFont("helvetica","normal");
    doc.text(`Nombre: ${form.nombre}`, L, y); y+=7;
    doc.text(`Email: ${form.email}`, L, y); y+=7;
    doc.text(`Teléfono: ${form.telefono}`, L, y); y+=7;
    if (form.empresa) { doc.text(`Empresa: ${form.empresa}`, L, y); y+=7; }
    doc.text(`RUT: ${form.rut}`, L, y); y+=7;
    doc.text(`Dirección: ${form.direccion}`, L, y); y+=10;

    doc.setFont("helvetica","bold"); doc.text("Requerimiento",14,y); y+=8;
    doc.setFont("helvetica","normal");
    doc.text(`Tipo: ${form.tipo}`, L, y); y+=7;
    if (form.fecha) { doc.text(`Fecha objetivo: ${form.fecha}`, L, y); y+=7; }
    const msgLines = doc.splitTextToSize(`Detalle: ${form.mensaje}`, 175);
    doc.text(msgLines, L, y);
    y = Math.max(y + 7 + msgLines.length * 6, 260);
    doc.setDrawColor(200); doc.line(14, y, 196, y);
    doc.setFontSize(9);
    doc.text("Grene Electronic · Cotización referencial sujeta a confirmación de stock y tiempos.", 14, y+6);

    // 3a) descarga local inmediata
    doc.save(`cotizacion_${folioDb}.pdf`);

    // 3b) subir al bucket privado (como base64)
    const pdfBase64 = btoa(
      Array.from(new Uint8Array(doc.output("arraybuffer")))
        .map((b) => String.fromCharCode(b))
        .join("")
    );
    void fetch("/api/quotes/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId, pdfBase64 }),
    });

    // 4) abrir modal con folio real de la BD
    setFolio(folioDb);
    setShowModal(true);
  };

  const handleDownloadPDF = () => {
    // Descarga otra copia local (el PDF ya se descargó al enviar)
    const doc = new jsPDF();

    // Encabezado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Solicitud de Cotización", 14, 18);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Folio: ${folio}`, 14, 26);
    doc.text(`Fecha: ${todayStr}`, 100, 26);

    // Datos de contacto
    let y = 38;
    doc.setFont("helvetica", "bold");
    doc.text("Datos del solicitante", 14, y);
    doc.setFont("helvetica", "normal");
    y += 8;
    const L = 20;
    doc.text(`Nombre: ${form.nombre}`, L, y); y += 7;
    doc.text(`Email: ${form.email}`, L, y); y += 7;
    doc.text(`Teléfono: ${form.telefono}`, L, y); y += 7;
    if (form.empresa) { doc.text(`Empresa: ${form.empresa}`, L, y); y += 7; }
    doc.text(`RUT: ${form.rut}`, L, y); y += 7;
    doc.text(`Dirección: ${form.direccion}`, L, y); y += 10;

    // Requerimiento
    doc.setFont("helvetica", "bold");
    doc.text("Requerimiento", 14, y); y += 8;
    doc.setFont("helvetica", "normal");
    doc.text(`Tipo: ${form.tipo}`, L, y); y += 7;
    if (form.fecha) { doc.text(`Fecha objetivo: ${form.fecha}`, L, y); y += 7; }

    const text = doc.splitTextToSize(`Detalle: ${form.mensaje}`, 175);
    doc.text(text, L, y);
    y += 7 + text.length * 6;

    y = Math.max(y + 6, 260);
    doc.setDrawColor(200);
    doc.line(14, y, 196, y);
    doc.setFontSize(9);
    doc.text(
      "Grene Electronic · Cotización referencial sujeta a confirmación de stock y tiempos.",
      14,
      y + 6
    );

    doc.save(`cotizacion_${folio}.pdf`);
  };

  return (
    <>
      <Head>
        <title>Solicitar cotización | Tienda</title>
        <meta
          name="description"
          content="Solicita una cotización para tus productos o proyectos."
        />
      </Head>

      <Navbar />

      {/* 👇 Toda la página en estilo claro de tienda */}
      <main className="bg-white text-neutral-900">
        {/* Encabezado claro */}
        <section className="py-12 border-b border-neutral-200">
          <div className="container mx-auto max-w-6xl px-4">
            <span className="inline-block h-1.5 w-14 rounded bg-emerald-600 mb-5" />
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Solicitar cotización
            </h1>
            <p className="mt-3 text-neutral-600 max-w-3xl">
              Cuéntanos tu necesidad y te responderemos con alternativas, precios y tiempos.
            </p>
          </div>
        </section>

        {/* Formulario en tarjeta blanca */}
        <section className="py-10">
          <div className="container mx-auto max-w-4xl px-4">
            <form
              className="rounded-2xl bg-white ring-1 ring-black/5 border border-neutral-200 p-6 md:p-8 shadow-sm"
              onSubmit={handleSubmit}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  className={inputBase}
                  placeholder="Nombre"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
                <input
                  type="email"
                  className={inputBase}
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />

                {/* Teléfono (obligatorio) */}
                <label htmlFor="telefono" className="sr-only">
                  Teléfono
                </label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  className={inputBase}
                  placeholder="Teléfono"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  pattern="^\+?56[\\s-]?9[\\s-]?[0-9]{8}$"
                  title="Ingresa un teléfono válido (ej. +56 9 12345678)"
                  onInvalid={(e) =>
                    (e.currentTarget as HTMLInputElement).setCustomValidity(
                      "Este campo es obligatorio. Ingresa un teléfono válido."
                    )
                  }
                  onInput={(e) =>
                    (e.currentTarget as HTMLInputElement).setCustomValidity("")
                  }
                />

                <input
                  className={inputBase}
                  placeholder="Empresa (opcional)"
                  value={form.empresa}
                  onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                />

                {/* Dirección (obligatoria) */}
                <input
                  className={inputBase}
                  placeholder="Dirección"
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  required
                />

                {/* RUT (obligatorio) */}
                <input
                  className={inputBase}
                  placeholder="RUT (ej. 12.345.678-9)"
                  value={form.rut}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      rut: e.target.value.replace(/[^\d.\-]/g, ""),
                    })
                  }
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={12}
                  pattern="^[0-9.\-]+$"
                  title="Solo números, puntos y guion (ej. 12.345.678-9)"
                  required
                />

                <select
                  className={inputBase}
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  <option>Señalética LED</option>
                  <option>Electrónica</option>
                  <option>Electricidad</option>
                  <option>Ferretería</option>
                  <option>Otro</option>
                </select>

                <input
                  type="date"
                  className={inputBase}
                  placeholder="Fecha objetivo (opcional)"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                />
              </div>

              <textarea
                className={`${inputBase} mt-4 min-h-[140px]`}
                placeholder="Describe brevemente lo que necesitas (medidas, cantidades, ubicación, etc.)"
                value={form.mensaje}
                onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
                required
              />

              {/* Botón verde de tienda */}
              <button
                type="submit"
                className="mt-6 w-full inline-flex items-center justify-center rounded-xl px-5 py-3
                           font-semibold text-white bg-emerald-600 hover:bg-emerald-700
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600
                           focus-visible:ring-offset-2 focus-visible:ring-offset-white transition"
              >
                Enviar solicitud
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Modal de confirmación */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-neutral-900">
              ¡Solicitud enviada con éxito!
            </h2>
            <p className="mt-2 text-neutral-700">
              Hemos recibido tu solicitud de cotización. Tu número de seguimiento es{" "}
              <span className="font-semibold text-emerald-700">{folio}</span>. Te contactaremos
              pronto con alternativas y tiempos de entrega.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="inline-flex items-center justify-center rounded-xl px-4 py-2 font-semibold
                           bg-neutral-200 text-neutral-900 hover:bg-neutral-300"
              >
                Cerrar
              </button>
              <button
                onClick={handleDownloadPDF}
                className="inline-flex items-center justify-center rounded-xl px-4 py-2 font-semibold
                           text-white bg-emerald-600 hover:bg-emerald-700"
              >
                Descargar PDF
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
