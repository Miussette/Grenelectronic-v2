import type { GetServerSidePropsContext, GetServerSidePropsResult } from "next";
import { getServerSupabase } from "./supabaseServer";

export async function requireAdmin<T>(
  ctx: GetServerSidePropsContext,
  handler: (ctx: GetServerSidePropsContext) => Promise<GetServerSidePropsResult<T>>
): Promise<GetServerSidePropsResult<T>> {
  const supabase = getServerSupabase(ctx.req, ctx.res);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const next = encodeURIComponent(ctx.resolvedUrl || "/admin/products");
    return { redirect: { destination: `/login?next=${next}`, permanent: false } };
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return { notFound: true };

  return handler(ctx);
}
