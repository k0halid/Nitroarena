'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';

const links = [
  { href: '/admin/dashboard', label: 'الرئيسية', icon: '🏠' },
  { href: '/admin/dashboard/products', label: 'المنتجات', icon: '🎮' },
  { href: '/admin/dashboard/categories', label: 'الأقسام', icon: '🗂' },
  { href: '/admin/dashboard/discounts', label: 'الخصومات', icon: '🏷' },
  { href: '/admin/dashboard/settings', label: 'الإعدادات العامة', icon: '⚙️' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await supabase.auth.signOut();
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen flex bg-bg text-white">
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between bg-bg-panel border-b border-white/10 px-4 py-3">
        <span className="font-bold">لوحة التحكم</span>
        <button onClick={() => setOpen(!open)} className="text-xl">☰</button>
      </div>

      <aside
        className={`fixed md:static z-30 top-0 right-0 h-full w-64 bg-bg-panel border-l border-white/10 p-4 flex flex-col gap-2 transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}
      >
        <h2 className="font-extrabold text-lg mb-4 mt-14 md:mt-0">لوحة تحكم الصالة</h2>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              pathname === l.href ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/50' : 'hover:bg-white/5'
            }`}
          >
            <span>{l.icon}</span>
            {l.label}
          </Link>
        ))}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-neon-gold hover:bg-white/5"
        >
          👀 معاينة الموقع
        </a>
        <button
          onClick={logout}
          className="mt-auto flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/10"
        >
          🚪 تسجيل الخروج
        </button>
      </aside>

      <main className="flex-1 p-4 md:p-8 mt-14 md:mt-0 overflow-x-hidden">{children}</main>
    </div>
  );
}
