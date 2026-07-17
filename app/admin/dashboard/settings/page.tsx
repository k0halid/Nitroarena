'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { logChange } from '@/lib/changeLog';
import { SiteSettings } from '@/lib/types';
import ImageUploader from '@/components/admin/ImageUploader';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from('site_settings').select('*').single();
    setSettings(data as SiteSettings);
  }
  useEffect(() => {
    load();
  }, []);

  function set(k: keyof SiteSettings, v: any) {
    setSettings((s) => (s ? { ...s, [k]: v } : s));
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    const before = await supabase.from('site_settings').select('*').single();
    const { error } = await supabase.from('site_settings').update(settings).eq('id', 1);
    setSaving(false);
    if (error) return toast.error(error.message);
    await logChange('site_settings', '1' as any, 'update', before.data, settings);
    toast.success('تم حفظ الإعدادات — سيظهر التغيير على الموقع خلال ثوانٍ');
  }

  if (!settings) return <p className="text-white/50">...جاري التحميل</p>;

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-extrabold">الإعدادات العامة</h1>

      <div className="bg-bg-panel border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
        <ImageUploader
          label="الشعار / الصورة المركزية (داخل الإطار النيون)"
          currentUrl={settings.hero_frame_url}
          onUploaded={(url) => set('hero_frame_url', url)}
          folder="settings"
          aspect={1}
        />
        <ImageUploader
          label="خلفية الموقع"
          currentUrl={settings.background_url}
          onUploaded={(url) => set('background_url', url)}
          folder="settings"
          aspect={16 / 9}
        />

        <div>
          <label className="text-sm text-white/70">عنوان الموقع</label>
          <input
            value={settings.site_title}
            onChange={(e) => set('site_title', e.target.value)}
            className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-white/70">رابط الموقع (www.)</label>
          <input
            value={settings.website_label ?? ''}
            onChange={(e) => set('website_label', e.target.value)}
            className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-white/70">سناب شات</label>
            <input
              value={settings.snapchat_handle ?? ''}
              onChange={(e) => set('snapchat_handle', e.target.value)}
              className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-white/70">تيك توك</label>
            <input
              value={settings.tiktok_handle ?? ''}
              onChange={(e) => set('tiktok_handle', e.target.value)}
              className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-white/70">نص العد التنازلي</label>
          <input
            value={settings.countdown_label ?? ''}
            onChange={(e) => set('countdown_label', e.target.value)}
            className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
          />
        </div>
        <div>
          <label className="text-sm text-white/70">تاريخ ووقت انتهاء العرض (اتركه فارغاً لإخفاء العداد)</label>
          <input
            type="datetime-local"
            value={settings.countdown_target ? settings.countdown_target.slice(0, 16) : ''}
            onChange={(e) => set('countdown_target', e.target.value ? new Date(e.target.value).toISOString() : null)}
            className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2 mt-1"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={settings.dark_mode} onChange={(e) => set('dark_mode', e.target.checked)} />
          الوضع الليلي (Dark Mode)
        </label>

        <button
          onClick={save}
          disabled={saving}
          className="bg-neon-blue text-black font-bold rounded-lg px-4 py-2 text-sm disabled:opacity-50 self-start"
        >
          {saving ? '...جاري الحفظ' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  );
}
