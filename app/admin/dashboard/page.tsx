'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { undoLastChange } from '@/lib/changeLog';
import { toast } from 'sonner';
import Link from 'next/link';

export default function DashboardHome() {
  const [stats, setStats] = useState({ products: 0, categories: 0, discounts: 0 });

  useEffect(() => {
    (async () => {
      const [p, c, d] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('categories').select('id', { count: 'exact', head: true }),
        supabase.from('discounts').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
      ]);
      setStats({ products: p.count ?? 0, categories: c.count ?? 0, discounts: d.count ?? 0 });
    })();
  }, []);

  async function handleUndo() {
    const res = await undoLastChange();
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  const cards = [
    { label: 'المنتجات', value: stats.products, href: '/admin/dashboard/products' },
    { label: 'الأقسام', value: stats.categories, href: '/admin/dashboard/categories' },
    { label: 'الخصومات الفعالة', value: stats.discounts, href: '/admin/dashboard/discounts' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold">نظرة عامة</h1>
        <button
          onClick={handleUndo}
          className="bg-white/10 hover:bg-white/20 rounded-lg px-4 py-2 text-sm font-semibold"
        >
          ↩️ تراجع عن آخر تغيير
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="bg-bg-panel border border-white/10 rounded-2xl p-6 hover:border-neon-blue/50 transition"
          >
            <p className="text-white/60 text-sm">{c.label}</p>
            <p className="text-3xl font-extrabold text-neon-blue mt-2">{c.value}</p>
          </Link>
        ))}
      </div>

      <p className="text-white/50 text-sm">
        كل تعديل تقوم به على المنتجات أو الأقسام أو الخصومات يظهر مباشرة على الموقع خلال ثوانٍ.
      </p>
    </div>
  );
}
