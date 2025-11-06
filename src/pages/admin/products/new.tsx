import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/router';

export default function NewProduct() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);
  const router = useRouter();

  async function save() {
    let image_url: string | undefined;
    if (file) {
      const path = `p-${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from('product-images').upload(path, file);
      if (upErr) return alert(upErr.message);
      const { data: pub } = supabase.storage.from('product-images').getPublicUrl(path);
      image_url = pub.publicUrl;
    }
    const { error } = await supabase.from('products').insert({ name, slug: name.toLowerCase().replace(/\s+/g,'-'), price, image_url, active: true });
    if (error) return alert(error.message);
    router.push('/admin/products');
  }

  return (
    <main className="max-w-lg mx-auto p-6 space-y-3">
      <h1 className="text-xl font-semibold">Nuevo Producto</h1>
      <input className="border p-2 w-full" placeholder="Nombre" value={name} onChange={e=>setName(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Precio" type="number" value={price} onChange={e=>setPrice(Number(e.target.value))} />
      <input type="file" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
      <button className="bg-emerald-600 text-white px-4 py-2 rounded" onClick={save}>Guardar</button>
    </main>
  );
}
