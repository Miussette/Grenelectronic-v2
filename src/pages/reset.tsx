import Head from "next/head";
import { useEffect, useState, FormEvent } from "react";
import { supabase } from "../lib/supabaseClient"; // <-- agrega esto

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Supabase abrirá esta página con una sesión temporal (tipo recovery)
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    // En muchos casos ya viene autenticado
    supabase.auth.getUser().then(() => setReady(true));
    return () => sub.subscription.unsubscribe();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setError(error.message);
    else {
      setOk(true);
      setTimeout(() => (window.location.href = "/login"), 1500);
    }
  };

  return (
    <>
      <Head><title>Nueva contraseña</title></Head>
      <Navbar />
      <main className="container mx-auto max-w-xl px-4 py-12">
        <h1 className="text-3xl font-bold">Define tu nueva contraseña</h1>
        {!ready ? (
          <p className="mt-6">Preparando formulario…</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-3">
            <input className="border rounded-lg px-3 py-2 w-full" placeholder="Nueva contraseña (mín. 6)" type="password" minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} required />
            <button className="rounded-xl bg-emerald-600 text-white font-semibold px-4 py-2">Guardar</button>
            {ok && <p className="text-emerald-700">Contraseña actualizada. Redirigiendo…</p>}
            {error && <p className="text-red-600">{error}</p>}
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
