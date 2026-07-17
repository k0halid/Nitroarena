'use client';

import { useCallback, useState } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { supabase } from '@/lib/supabase/client';
import { v4 as uuid } from 'uuid';
import { toast } from 'sonner';
import Image from 'next/image';

async function getCroppedBlob(imageSrc: string, crop: Area): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = imageSrc;
  });
  const canvas = document.createElement('canvas');
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b as Blob), 'image/webp', 0.9));
}

export default function ImageUploader({
  currentUrl,
  onUploaded,
  folder = 'general',
  aspect = 1,
  label = 'الصورة',
}: {
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  folder?: string;
  aspect?: number;
  label?: string;
}) {
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [uploading, setUploading] = useState(false);

  const onCropComplete = useCallback((_: Area, pixels: Area) => setCroppedArea(pixels), []);

  function onFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawImage(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function confirmUpload() {
    if (!rawImage || !croppedArea) return;
    setUploading(true);
    try {
      const blob = await getCroppedBlob(rawImage, croppedArea);
      const path = `${folder}/${uuid()}.webp`;
      const { error } = await supabase.storage.from('site-images').upload(path, blob, {
        contentType: 'image/webp',
        upsert: true,
      });
      if (error) throw error;
      const { data } = supabase.storage.from('site-images').getPublicUrl(path);
      onUploaded(data.publicUrl);
      setRawImage(null);
      toast.success('تم رفع الصورة');
    } catch (err: any) {
      toast.error('فشل رفع الصورة: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function removeImage() {
    onUploaded('');
    toast.success('تم حذف الصورة');
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm text-white/70">{label}</label>

      {!rawImage && (
        <div className="flex items-center gap-3">
          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
            {currentUrl ? (
              <Image src={currentUrl} alt="" fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/30 text-xs">لا صورة</div>
            )}
          </div>
          <input type="file" accept="image/*" onChange={onFileSelect} className="text-sm" />
          {currentUrl && (
            <button type="button" onClick={removeImage} className="text-red-400 text-sm">
              حذف
            </button>
          )}
        </div>
      )}

      {rawImage && (
        <div className="flex flex-col gap-3">
          <div className="relative w-full h-64 bg-black rounded-lg overflow-hidden">
            <Cropper
              image={rawImage}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={confirmUpload}
              className="bg-neon-blue text-black font-bold rounded-lg px-4 py-1.5 text-sm disabled:opacity-50"
            >
              {uploading ? '...جاري الرفع' : 'قص ورفع'}
            </button>
            <button
              type="button"
              onClick={() => setRawImage(null)}
              className="bg-white/10 rounded-lg px-4 py-1.5 text-sm"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
