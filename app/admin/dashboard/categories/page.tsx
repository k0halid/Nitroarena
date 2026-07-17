'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { logChange } from '@/lib/changeLog';
import { Category } from '@/lib/types';
import { toast } from 'sonner';

const emptyForm = {
  name: '',
  slug: '',
  pricing_mode: 'simple' as const,
  panel: 'bottom_left' as const,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    setCategories((data ?? []) as Category[]);
  }
  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!form.name.trim()) return toast.error('اسم القسم مطلوب');
    if (editingId) {
      const before = categories.find((c) => c.id === editingId);
      const { error } = await supabase.from('categories').update(form).eq('id', editingId);
      if (error) return toast.error(error.message);
      await logChange('categories', editingId, 'update', before, form);
      toast.success('تم تحديث القسم');
    } else {
      const slug = form.slug || form.name.replace(/\s+/g, '-');
      const maxOrder = Math.max(0, ...categories.map((c) => c.sort_order));
      const { data, error } = await supabase
        .from('categories')
        .insert({ ...form, slug, sort_order: maxOrder + 1 })
        .select()
        .single();
      if (error) return toast.error(error.message);
      await logChange('categories', data.id, 'insert', null, data);
      toast.success('تم إضافة القسم');
    }
    setForm(emptyForm);
    setEditingId(null);
    load();
  }

  async function remove(cat: Category) {
    if (!confirm(`حذف "${cat.name}"؟ سيتم حذف كل منتجاته أيضاً.`)) return;
    await supabase.from('categories').delete().eq('id', cat.id);
    await logChange('categories', cat.id, 'delete', cat, null);
    toast.success('تم الحذف');
    load();
  }

  async function toggleVisible(cat: Category) {
    await supabase.from('categories').update({ is_visible: !cat.is_visible }).eq('id', cat.id);
    load();
  }

  async function move(cat: Category, dir: -1 | 1) {
    const idx = categories.findIndex((c) => c.id === cat.id);
    const swap = categories[idx + dir];
    if (!swap) return;
    await supabase.from('categories').update({ sort_order: swap.sort_order }).eq('id', cat.id);
    await supabase.from('categories').update({ sort_order: cat.sort_order }).eq('id', swap.id);
    load();
  }

  function edit(cat: Category) {
    setEditingId(cat.id);
    setForm({ name: cat.name, slug: cat.slug, pricing_mode: cat.pricing_mode, panel: cat.panel });
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <h1 className="text-2xl font-extrabold">الأقسام</h1>

      <div className="bg-bg-panel border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
        <h2 className="font-bold">{editingId ? 'تعديل قسم' : 'إضافة قسم جديد'}</h2>
        <input
          placeholder="اسم القسم"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
        />
        <div className="flex gap-3 flex-wrap">
          <select
            value={form.pricing_mode}
            onChange={(e) => setForm({ ...form, pricing_mode: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 flex-1"
          >
            <option value="time">تسعير بالوقت (30/60 دقيقة)</option>
            <option value="coin">تسعير بالعملة (1/2/3)</option>
            <option value="simple">سعر واحد (مشروبات/تسالي)</option>
          </select>
          <select
            value={form.panel}
            onChange={(e) => setForm({ ...form, panel: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 flex-1"
          >
            <option value="left">يسار الصفحة</option>
            <option value="right">يمين الصفحة</option>
            <option value="bottom_left">أسفل يسار</option>
            <option value="bottom_right">أسفل يمين</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={save} className="bg-neon-blue text-black font-bold rounded-lg px-4 py-2 text-sm">
            {editingId ? 'حفظ التعديل' : 'إضافة'}
          </button>
          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="bg-white/10 rounded-lg px-4 py-2 text-sm"
            >
              إلغاء
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {categories.map((cat, i) => (
          <div
            key={cat.id}
            className={`flex items-center gap-3 bg-bg-panel border border-white/10 rounded-xl px-4 py-3 ${
              !cat.is_visible ? 'opacity-50' : ''
            }`}
          >
            <div className="flex flex-col">
              <button onClick={() => move(cat, -1)} disabled={i === 0} className="text-xs disabled:opacity-20">▲</button>
              <button onClick={() => move(cat, 1)} disabled={i === categories.length - 1} className="text-xs disabled:opacity-20">▼</button>
            </div>
            <div className="flex-1">
              <p className="font-bold">{cat.name}</p>
              <p className="text-xs text-white/50">{cat.pricing_mode} · {cat.panel}</p>
            </div>
            <button onClick={() => toggleVisible(cat)} className="text-sm">
              {cat.is_visible ? '👁 مرئي' : '🚫 مخفي'}
            </button>
            <button onClick={() => edit(cat)} className="text-sm text-neon-blue">تعديل</button>
            <button onClick={() => remove(cat)} className="text-sm text-red-400">حذف</button>
          </div>
        ))}
      </div>
    </div>
  );
}
