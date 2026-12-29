import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const EMBLEM_SRC = '/src/assets/images/bank_dost_emblem_1798518621594.jpg';

export function BrandMark({ size = 'md', className = '' }: BrandMarkProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'lg'
      ? 'w-24 h-24 rounded-[26px]'
      : size === 'sm'
      ? 'w-11 h-11 rounded-[13px]'
      : 'w-16 h-16 rounded-[18px]';

  const iconSize = size === 'lg' ? 46 : size === 'sm' ? 22 : 30;

  if (failed) {
    return (
      <div
        className={`${dims} bg-gradient-to-br from-[#0B6B3A] to-[#08542E] flex items-center justify-center shadow-lg shadow-[#0B6B3A]/20 shrink-0 ${className}`}
        aria-hidden="true"
      >
        <ShieldCheck size={iconSize} className="text-[#FFC93C]" strokeWidth={2.2} />
      </div>
    );
  }

  return (
    <div
      className={`${dims} overflow-hidden shadow-lg shadow-[#0B6B3A]/20 shrink-0 bg-[#0B6B3A] ${className}`}
    >
      <img
        src={EMBLEM_SRC}
        alt="Bank Dost emblem"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
