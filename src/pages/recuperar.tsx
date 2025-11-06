import Head from "next/head";
import { useState, FormEvent } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "../lib/supabaseClient"; // <-- agrega esto

export default function RecuperarPage() {
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/reset` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) setError(error.message);
    else setOk(true);
  };

  return (
    <>
      <Head><title>Recuperar contraseña</title></Head>
      <Navbar />
      <main className="container mx-auto max-w-xl px-4 py-12">
        <h1 className="text-3xl font-bold">Recuperar contraseña</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <input className="border rounded-lg px-3 py-2 w-full" placeholder="Correo" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          <button className="rounded-xl bg-emerald-600 text-white font-semibold px-4 py-2">Enviar enlace</button>
          {ok && <p className="text-emerald-700">Te enviamos un enlace para restablecer.</p>}
          {error && <p className="text-red-600">{error}</p>}
        </form>
      </main>
      <Footer />
    </>
  );
}
