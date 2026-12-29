import { ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { TrustStrip } from './TrustStrip';
import { Language } from '../types/bankDost';

interface LanguageScreenProps {
  onSelect: (lang: Language) => void;
  currentLang: Language;
}

export function LanguageScreen({ onSelect, currentLang }: LanguageScreenProps) {
  return (
    <div className="min-h-full flex-1 flex flex-col px-6 pt-9 pb-2 animate-screen">
      <div className="flex flex-col items-center text-center mb-8">
        <BrandMark size="md" className="mb-4" />
        <h1 className="text-[32px] font-extrabold text-[#1A2E22] leading-[1.2] tracking-tight">
          Bank Dost
        </h1>
        <p className="mt-2.5 text-[20px] font-bold text-[#0B6B3A] leading-snug">
          భాష ఎంచుకోండి
        </p>
        <p className="mt-1 text-[16px] font-medium text-[#1A2E22]/75">
          Choose your language
        </p>
      </div>

      <div className="flex flex-col gap-5 my-auto">
        <button
          type="button"
          onClick={() => onSelect('te')}
          className="group w-full min-h-[136px] bg-white rounded-[24px] p-6 shadow-[0_10px_30px_rgba(11,107,58,0.10)] border-2 border-[#0B6B3A]/15 hover:border-[#0B6B3A] active:scale-[0.985] hover:-translate-y-0.5 transition-all duration-150 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-[18px] bg-[#E8F7EE] flex items-center justify-center shrink-0 text-[32px] font-bold text-[#0B6B3A]">
              తె
            </div>
            <div className="min-w-0">
              <div className="text-[30px] font-extrabold text-[#0B6B3A] leading-tight">
                తెలుగు
              </div>
              <div className="mt-1 text-[17px] font-semibold text-[#1A2E22]/85 leading-snug">
                నేను తెలుగులో మాట్లాడతాను
              </div>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#E8F7EE] group-hover:bg-[#0B6B3A] flex items-center justify-center shrink-0 transition-colors ml-2">
            <ArrowRight
              size={24}
              className="text-[#0B6B3A] group-hover:text-white transition-colors"
              strokeWidth={2.5}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelect('en')}
          className="group w-full min-h-[136px] bg-white rounded-[24px] p-6 shadow-[0_10px_30px_rgba(11,107,58,0.10)] border-2 border-[#0B6B3A]/15 hover:border-[#0B6B3A] active:scale-[0.985] hover:-translate-y-0.5 transition-all duration-150 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-[18px] bg-[#FFF4CC] flex items-center justify-center shrink-0 text-[28px] font-extrabold text-[#1A2E22]">
              EN
            </div>
            <div className="min-w-0">
              <div className="text-[30px] font-extrabold text-[#1A2E22] leading-tight">
                English
              </div>
              <div className="mt-1 text-[17px] font-semibold text-[#1A2E22]/85 leading-snug">
                I will speak in English
              </div>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#FFF4CC] group-hover:bg-[#0B6B3A] flex items-center justify-center shrink-0 transition-colors ml-2">
            <ArrowRight
              size={24}
              className="text-[#1A2E22] group-hover:text-white transition-colors"
              strokeWidth={2.5}
            />
          </div>
        </button>
      </div>

      <p className="mt-6 text-center text-[14px] font-medium text-[#1A2E22]/65">
        {currentLang === 'te'
          ? 'తర్వాత ఎప్పుడైనా భాష మార్చుకోవచ్చు.'
          : 'You can change language anytime on Home.'}
      </p>

      <TrustStrip lang={currentLang} />
    </div>
  );
}
