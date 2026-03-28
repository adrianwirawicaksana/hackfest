'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ResponsiveLayout from '@/app/components/layouts/ResponsiveLayout';
import IntroPopup, { HeroProfile } from '@/app/screening/start/components/intro/IntroPopup';

const Page = () => {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(true);

  const handleIntroComplete = (profile: HeroProfile) => {
    router.push('/screening/quiz');
  };

  return (
    <ResponsiveLayout>
      {showIntro && <IntroPopup onComplete={handleIntroComplete} />}
    </ResponsiveLayout>
  );
};

export default Page;