import Head from "next/head";
import { useState, FormEvent } from "react";
import { supabase } from "../lib/supabaseClient"; // <-- agrega esto

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function RegistroPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) setError(error.message);
    else setOk(true);
  };

  return (
    <>
      <Head><title>Registro</title></Head>
      <Navbar />
      <main className="container mx-auto max-w-xl px-4 py-12">
        <h1 className="text-3xl font-bold">Crear cuenta</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <input className="border rounded-lg px-3 py-2 w-full" placeholder="Nombre completo" value={name} onChange={(e)=>setName(e.target.value)} required />
          <input className="border rounded-lg px-3 py-2 w-full" placeholder="Correo" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          <input className="border rounded-lg px-3 py-2 w-full" placeholder="Contraseña (mín. 6)" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} minLength={6} required />
          <button className="rounded-xl bg-emerald-600 text-white font-semibold px-4 py-2">Registrarme</button>
          {ok && <p className="text-emerald-700">✅ Revisa tu correo para confirmar la cuenta.</p>}
          {error && <p className="text-red-600">{error}</p>}
        </form>
      </main>
      <Footer />
    </>
  );
}
