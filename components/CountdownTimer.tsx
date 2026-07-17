'use client';

import { useEffect, useState } from 'react';

function getRemaining(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    d: Math.floor(diff / (1000 * 60 * 60 * 24)),
    h: Math.floor((diff / (1000 * 60 * 60)) % 24),
    m: Math.floor((diff / (1000 * 60)) % 60),
    s: Math.floor((diff / 1000) % 60),
    done: diff <= 0,
  };
}

export default function CountdownTimer({
  target,
  label,
}: {
  target: string | null;
  label?: string | null;
}) {
  const [time, setTime] = useState(() => (target ? getRemaining(new Date(target)) : null));

  useEffect(() => {
    if (!target) return;
    const t = new Date(target);
    const id = setInterval(() => setTime(getRemaining(t)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!target || !time || time.done) return null;

  const units = [
    { v: time.d, l: 'يوم' },
    { v: time.h, l: 'ساعة' },
    { v: time.m, l: 'دقيقة' },
    { v: time.s, l: 'ثانية' },
  ];

  return (
    <div className="flex flex-col items-center gap-2">
      {label && <p className="text-neon-gold text-sm font-bold tracking-wide">{label}</p>}
      <div className="flex gap-2 dir-ltr" style={{ direction: 'ltr' }}>
        {units.map((u) => (
          <div
            key={u.l}
            className="flex flex-col items-center bg-bg-card border border-neon-blue/60 rounded-lg px-3 py-2 shadow-neon-blue min-w-[56px]"
          >
            <span className="text-xl font-extrabold text-white tabular-nums">
              {String(u.v).padStart(2, '0')}
            </span>
            <span className="text-[10px] text-neon-blue">{u.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
