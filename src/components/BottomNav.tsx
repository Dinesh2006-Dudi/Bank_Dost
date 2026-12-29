import { HomeTab, Language } from '../types/bankDost';
import { getCopy } from '../data/translations';
import { LayoutGrid, Mic, UserRound } from 'lucide-react';

interface BottomNavProps {
  lang: Language;
  activeTab: HomeTab;
  onChangeTab: (tab: HomeTab) => void;
}

export function BottomNav({ lang, activeTab, onChangeTab }: BottomNavProps) {
  const copy = getCopy(lang);

  const items: Array<{ id: HomeTab; label: string; icon: typeof Mic }> = [
    { id: 'voice', label: copy.navVoice, icon: Mic },
    { id: 'schemes', label: copy.navSchemes, icon: LayoutGrid },
    { id: 'dashboard', label: copy.navDashboard, icon: UserRound },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-[#0B6B3A]/12 px-3 pt-2 pb-3 sm:rounded-b-[34px] shadow-[0_-6px_24px_rgba(11,107,58,0.08)]"
    >
      <div className="grid grid-cols-3 gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[58px] rounded-[16px] flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer active:scale-95 ${
                isActive
                  ? 'bg-[#E8F7EE] text-[#0B6B3A]'
                  : 'text-[#1A2E22]/65 hover:bg-[#F4FAF5] hover:text-[#0B6B3A]'
              }`}
            >
              <Icon size={23} strokeWidth={isActive ? 2.6 : 2.1} />
              <span
                className={`text-[13px] leading-none whitespace-nowrap shrink-0 ${
                  isActive ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
