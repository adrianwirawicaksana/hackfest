'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ResponsiveLayout from '@/app/components/layouts/ResponsiveLayout';

const REDIRECT_DELAY = 5; // seconds

// ─── Demo Banner ───────────────────────────────────────────────────────────
const DemoBanner = () => {
  const router = useRouter();
  const [countdown, setCountdown] = useState(REDIRECT_DELAY);

  useEffect(() => {
    if (countdown <= 0) {
      router.push('/screening/start');
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, router]);

  return (
    <div
      className="flex items-center justify-between px-4 py-2.5 rounded-xl mb-4 text-xs font-bold"
      style={{
        background: 'linear-gradient(90deg, #f15b5b, #195B94)',
        color: '#fff',
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-block w-2 h-2 rounded-full flex-shrink-0 animate-pulse"
          style={{ background: '#F2FF00' }}
        />
        Mode Demo — Halaman ini sedang dalam pengembangan
      </div>
      <button
        onClick={() => router.push('/screening/start')}
        className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold border-0 cursor-pointer transition-opacity hover:opacity-80 ml-3 flex-shrink-0"
        style={{ background: '#F2FF00', color: '#195B94' }}
      >
        Ke Screening
        <span
          className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black"
          style={{ background: '#195B94', color: '#F2FF00' }}
        >
          {countdown}
        </span>
      </button>
    </div>
  );
};

// ─── Page ──────────────────────────────────────────────────────────────────
const Page = () => {
  return (
    <ResponsiveLayout>
      <DemoBanner />
    </ResponsiveLayout>
  );
};

export default Page;