// src/components/AccountButton.tsx
import Link from "next/link";

const WP_BASE = process.env.NEXT_PUBLIC_WP_BASE || "https://tudominio.com";

export default function AccountButton() {
  return (
    <Link
      href={`${WP_BASE}/mi-cuenta/`}
      className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2"
      aria-label="Cuenta"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
        <path strokeWidth="1.8" d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Z" />
        <path strokeWidth="1.8" d="M20 21a8 8 0 0 0-16 0" />
      </svg>
      <span className="hidden sm:inline">Mi cuenta</span>
    </Link>
  );
}
