import { Language } from '../types/bankDost';
import { getCopy } from '../data/translations';

interface TrustStripProps {
  lang: Language;
}

export function TrustStrip({ lang }: TrustStripProps) {
  const copy = getCopy(lang);
  return (
    <footer className="mt-auto pt-4 pb-5 px-4 text-center">
      <p className="text-[13px] font-semibold text-[#0B6B3A]/90 tracking-tight leading-snug">
        {copy.trustStrip}
      </p>
    </footer>
  );
}
