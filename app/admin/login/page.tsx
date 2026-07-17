'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error('بيانات الدخول غير صحيحة');
      return;
    }
    toast.success('تم تسجيل الدخول');
    router.push('/admin/dashboard');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-bg-panel border border-neon-blue/40 shadow-neon-blue rounded-2xl p-8 flex flex-col gap-4"
      >
        <h1 className="text-xl font-extrabold text-center mb-2">لوحة تحكم الصالة</h1>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-white/70">البريد الإلكتروني / اسم المستخدم</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 outline-none focus:border-neon-blue"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-white/70">كلمة المرور</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 outline-none focus:border-neon-blue"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 bg-neon-blue text-black font-bold rounded-lg py-2 hover:brightness-110 disabled:opacity-50"
        >
          {loading ? '...جاري الدخول' : 'تسجيل الدخول'}
        </button>
      </form>
    </div>
  );
}
