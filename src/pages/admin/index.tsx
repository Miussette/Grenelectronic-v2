import type { GetServerSidePropsContext } from "next";
import { getServerSupabase } from "../../../lib/supabaseServer"; // ✅ ruta corregida

export async function getServerSideProps(ctx: GetServerSidePropsContext) {
  const supabase = getServerSupabase(ctx.req, ctx.res);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      redirect: { destination: "/login", permanent: false },
    };
  }

  return {
    redirect: { destination: "/admin/products", permanent: false },
  };
}

export default function AdminIndex() {
  return null;
}
