// /pages/admin/products.tsx
import { useEffect, useState } from 'react';
import type { GetServerSidePropsContext, GetServerSidePropsResult } from 'next';
import { requireAdmin } from '@/lib/adminGuard';

export const getServerSideProps = (ctx: GetServerSidePropsContext) =>
  requireAdmin(ctx, async (): Promise<GetServerSidePropsResult<Record<string, unknown>>> => ({ props: {} }));

type ProductRow = {
  id: number;
  name: string;
  price: number | string;
  stock: number;
  active: boolean;
};

export default function AdminProducts() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  useEffect(() => {
    fetch('/api/admin/products')
      .then(r => r.json())
      .then(setRows)
      .catch(console.error);
  }, []);
  async function del(id: number) {
    if (!confirm('¿Eliminar producto?')) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    if (res.ok) setRows(x => x.filter(r => r.id !== id));
  }
  return;
}
