// src/hooks/useAuthProfile.ts
import { useEffect, useState } from "react";


type Role = "admin" | "customer";
type ProfileRow = { role: Role } | null;

function isRole(v: unknown): v is Role {
  return v === "admin" || v === "customer";
}

export function useAuthProfile() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const { data } = await supabase.auth.getUser();
      const user = data?.user ?? null;
      if (!mounted) return;

      if (!user) {
        setUserId(null);
        setRole(null);
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single<ProfileRow>();

      if (!mounted) return;
      setRole(isRole(profile?.role) ? profile!.role : null);
      setLoading(false);
    }

    void load();

    // Suscripción a cambios de sesión
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;

      if (!u) {
        setUserId(null);
        setRole(null);
        return;
      }

      setUserId(u.id);
      supabase
        .from("profiles")
        .select("role")
        .eq("id", u.id)
        .single<ProfileRow>()
        .then(({ data }) => {
          setRole(isRole(data?.role) ? data!.role : null);
        });
    });

    return () => {
      mounted = false;
      sub?.subscription.unsubscribe();
    };
  }, []);

  return { loading, userId, role };
}
