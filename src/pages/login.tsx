import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const nextUrl = typeof router.query.next === "string" ? router.query.next : null;

  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Si ya está logueado, decide a dónde enviarlo
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      // Si hay next, respetamos
      if (nextUrl) return router.replace(nextUrl);

      const { data: isAdmin } = await supabase.rpc("is_admin");
      router.replace(isAdmin ? "/admin/products" : "/tienda");
    });
  }, [router, nextUrl]);

  async function loginWithPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    setLoading(false);
    if (error) return setMsg(error.message);

    // Decide destino
    if (nextUrl) return router.replace(nextUrl);
    const { data: isAdmin } = await supabase.rpc("is_admin");
    router.replace(isAdmin ? "/admin/products" : "/tienda");
  }

  async function loginWithMagic(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/login${nextUrl ? `?next=${encodeURIComponent(nextUrl)}` : ""}` },
    });
    setLoading(false);
    if (error) return setMsg(error.message);
    setMsg("Te enviamos un link de acceso a tu correo.");
  }

  return (
  <main className="min-h-screen w-full flex items-center justify-center bg-white text-gray-900">
    <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white shadow-sm p-6">
      <h1 className="text-2xl font-semibold mb-4 text-gray-900">Iniciar sesión</h1>

      {msg && <p className="mb-3 text-sm text-red-600">{msg}</p>}

      <form className="space-y-3" onSubmit={loginWithPassword}>
        <input
          className="border border-gray-300 bg-white text-gray-900 placeholder-gray-400 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="border border-gray-300 bg-white text-gray-900 placeholder-gray-400 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Contraseña"
          type="password"
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          required
        />
        <button
          className="w-full rounded bg-emerald-600 text-white py-2 font-medium hover:bg-emerald-700 transition disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? "Ingresando..." : "Entrar"}
        </button>
      </form>

      <hr className="my-4 border-gray-200" />

      <form onSubmit={loginWithMagic} className="space-y-2">
        <p className="text-sm text-gray-600">¿Prefieres Magic Link?</p>
        <button
          className="w-full border border-gray-300 bg-white text-gray-900 rounded py-2 hover:bg-gray-50 transition disabled:opacity-60"
          type="submit"
          disabled={loading || !email}
          title="Ingresa tu email arriba"
        >
          Enviarme un link al correo
        </button>
      </form>
    </div>
  </main>
);
}