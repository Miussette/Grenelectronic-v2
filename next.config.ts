/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.hostingersite.com" },
      { protocol: "https", hostname: "**", pathname: "/wp-content/uploads/**" },
    ],
  },
  async rewrites() {
    // Cambia la URL por tu WP/Hostinger temporal o definitivo
    const WP = "https://mediumpurple-dotterel-725437.hostingersite.com";

    return [
      // Proxy general de la tienda bajo /tienda/wp/*
      { source: "/tienda/wp/wp-admin/:path*", destination: `${WP}/wp-admin/:path*` },
      { source: "/tienda/wp/wp-content/:path*", destination: `${WP}/wp-content/:path*` },
      { source: "/tienda/wp/wp-includes/:path*", destination: `${WP}/wp-includes/:path*` },
      { source: "/tienda/wp/:path*", destination: `${WP}/:path*` },

      // Si quisieras exponer la REST del WP bajo tu dominio (opcional):
      // { source: "/wp-json/:path*", destination: `${WP}/wp-json/:path*` },
    ];
  },
};

module.exports = nextConfig;
