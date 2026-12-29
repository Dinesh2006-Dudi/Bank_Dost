import { useEffect } from 'react';
import { BrandMark } from './BrandMark';
import { Language } from '../types/bankDost';
import { getCopy } from '../data/translations';

interface SplashScreenProps {
  lang: Language;
  onFinish: () => void;
}

export function SplashScreen({ lang, onFinish }: SplashScreenProps) {
  const copy = getCopy(lang);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="min-h-full flex-1 flex flex-col items-center justify-center px-8 py-12 text-center animate-screen">
      <div className="relative mb-7">
        <div
          className="absolute -inset-4 rounded-[36px] bg-[#FFC93C]/20 blur-xl"
          aria-hidden="true"
        />
        <BrandMark size="lg" className="relative ring-4 ring-white/80" />
      </div>

      <h1 className="text-[36px] font-extrabold tracking-tight text-[#0B6B3A] leading-tight">
        Bank Dost
      </h1>

      <p className="mt-2.5 text-[20px] font-semibold text-[#1A2E22] max-w-[300px] leading-snug">
        {copy.tagline}
      </p>

      <p className="mt-2 text-[14px] font-medium text-[#1A2E22]/65">
        {copy.splashSub}
      </p>

      <div
        className="mt-12 w-44 h-1.5 rounded-full bg-[#0B6B3A]/15 overflow-hidden"
        aria-hidden="true"
      >
        <div className="h-full w-full rounded-full bg-[#0B6B3A] animate-splash-bar" />
      </div>

      <p className="mt-auto pt-12 text-[13px] font-semibold text-[#0B6B3A]/80">
        {copy.splashLockNote}
      </p>
    </div>
  );
}
