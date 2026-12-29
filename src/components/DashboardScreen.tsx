import { useEffect, useState } from 'react';
import {
  Building2,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { HistoryItem, Language, UserProfile } from '../types/bankDost';
import { BANK_OFFERS } from '../data/schemesData';
import {
  getCopy,
  getLocalizedAccountType,
  getLocalizedBankName,
} from '../data/translations';
import { playAnswerVoice, stopVoicePlayback } from '../utils/assistantEngine';

interface DashboardScreenProps {
  lang: Language;
  profile: UserProfile;
  history: HistoryItem[];
  onEditDetails: () => void;
  onAskAgain: (question: string) => void;
  onOpenSchemes: () => void;
  onClearHistory: () => void;
}

function formatShortTime(ts: number, lang: Language): string {
  try {
    return new Date(ts).toLocaleString(lang === 'te' ? 'te-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function DashboardScreen({
  lang,
  profile,
  history,
  onEditDetails,
  onAskAgain,
  onOpenSchemes,
  onClearHistory,
}: DashboardScreenProps) {
  const copy = getCopy(lang);
  const bankOffer = BANK_OFFERS[profile.bankName];
  const displayBank = getLocalizedBankName(profile.bankName, lang);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'loading' | 'playing'>('idle');

  useEffect(() => {
    return () => {
      stopVoicePlayback();
    };
  }, []);

  const enabledSchemesCount =
    (profile.pmKisan ? 1 : 0) + (profile.pension ? 1 : 0);

  const handlePlayHistory = (item: HistoryItem) => {
    if (playingId === item.id && (voiceStatus === 'loading' || voiceStatus === 'playing')) {
      stopVoicePlayback();
      setPlayingId(null);
      setVoiceStatus('idle');
      return;
    }

    setPlayingId(item.id);
    setVoiceStatus('loading');

    playAnswerVoice(
      {
        question: item.question,
        answer: item.answer,
        speechText: item.speechText || item.answer,
        isFraud: item.isFraud,
      },
      item.lang || lang,
      {
        onLoading: () => {
          setPlayingId(item.id);
          setVoiceStatus('loading');
        },
        onStart: () => {
          setPlayingId(item.id);
          setVoiceStatus('playing');
        },
        onEnd: () => {
          setPlayingId(null);
          setVoiceStatus('idle');
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-4 animate-screen">
      {/* Page Heading */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-extrabold text-[#1A2E22] leading-tight">
            {copy.dashboardHeading}
          </h2>
          <p className="mt-0.5 text-[15px] font-medium text-[#1A2E22]/70">
            {copy.dashboardSub}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            stopVoicePlayback();
            onEditDetails();
          }}
          className="min-h-[48px] px-4 rounded-[14px] bg-white border border-[#0B6B3A]/20 text-[#0B6B3A] text-[15px] font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#E8F7EE] active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Pencil size={16} strokeWidth={2.4} />
          <span>{copy.editShort}</span>
        </button>
      </section>

      {/* User Details Summary Card */}
      <section className="rounded-[24px] bg-white p-5 shadow-[0_10px_28px_rgba(11,107,58,0.09)] flex flex-col gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-[18px] bg-[#E8F7EE] text-[#0B6B3A] flex items-center justify-center text-[24px] font-extrabold shrink-0">
            {profile.fullName.trim().charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <h3 className="text-[22px] font-extrabold text-[#1A2E22] truncate">
              {profile.fullName}
            </h3>
            <p className="text-[15px] font-semibold text-[#0B6B3A] tabular-nums">
              {displayBank} · {getLocalizedAccountType(profile.accountType, lang)} · ...
              {profile.last4}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#0B6B3A]/10 grid grid-cols-1 gap-2.5 text-[16px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#1A2E22]/65 font-semibold inline-flex items-center gap-2">
              <MapPin size={17} className="text-[#0B6B3A]" />
              {copy.villageLabelShort}
            </span>
            <span className="font-bold text-[#1A2E22] text-right">
              {profile.village || '—'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#1A2E22]/65 font-semibold inline-flex items-center gap-2">
              <Phone size={17} className="text-[#0B6B3A]" />
              {copy.mobileLabel}
            </span>
            <span className="font-bold text-[#1A2E22] tabular-nums">
              {profile.mobile ? `+91 ${profile.mobile}` : '—'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#1A2E22]/65 font-semibold inline-flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#0B6B3A]" />
              {copy.pmKisanStatusLabel}
            </span>
            <span
              className={`font-extrabold ${
                profile.pmKisan ? 'text-[#0B6B3A]' : 'text-[#1A2E22]/60'
              }`}
            >
              {profile.pmKisan ? copy.yes : copy.no}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#1A2E22]/65 font-semibold inline-flex items-center gap-2">
              <Building2 size={17} className="text-[#0B6B3A]" />
              {copy.pensionStatusLabel}
            </span>
            <span
              className={`font-extrabold ${
                profile.pension ? 'text-[#0B6B3A]' : 'text-[#1A2E22]/60'
              }`}
            >
              {profile.pension ? copy.yes : copy.no}
            </span>
          </div>
        </div>
      </section>

      {/* Simple Summary Numbers */}
      <section className="grid grid-cols-2 gap-3.5">
        <div className="bg-[#E8F7EE] rounded-[20px] p-4">
          <p className="text-[14px] font-bold text-[#0B6B3A]">
            {copy.statActiveBenefits}
          </p>
          <p className="mt-1 text-[32px] font-extrabold text-[#1A2E22] tabular-nums leading-none">
            {enabledSchemesCount}
          </p>
        </div>
        <div className="bg-white rounded-[20px] p-4 shadow-[0_6px_18px_rgba(11,107,58,0.07)]">
          <p className="text-[14px] font-bold text-[#0B6B3A]">
            {copy.statQuestionsAsked}
          </p>
          <p className="mt-1 text-[32px] font-extrabold text-[#1A2E22] tabular-nums leading-none">
            {history.length}
          </p>
        </div>
      </section>

      {/* Quick Official Bank Numbers */}
      <section className="bg-white rounded-[22px] p-5 shadow-[0_6px_20px_rgba(11,107,58,0.07)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-[18px] font-extrabold text-[#1A2E22]">
            {displayBank} · {copy.helpfulNumbersTitle}
          </h3>
        </div>

        <div className="flex flex-col gap-2.5 text-[16px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#1A2E22]/70">
              {copy.missedCallBalanceLabel}
            </span>
            <span className="font-extrabold text-[#0B6B3A] tabular-nums">
              {bankOffer.missedCall === 'Passbook back' && lang === 'te'
                ? 'పాస్‌బుక్ వెనుక చూడండి'
                : bankOffer.missedCall}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#1A2E22]/70">
              {copy.tollFreeLabel}
            </span>
            <span className="font-extrabold text-[#0B6B3A] tabular-nums">
              {bankOffer.tollFree === 'Passbook back' && lang === 'te'
                ? 'పాస్‌బుక్ వెనుక చూడండి'
                : bankOffer.tollFree}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#1A2E22]/70">
              {copy.fraudHelplineLabel}
            </span>
            <span className="font-extrabold text-[#D32F2F] tabular-nums">
              1930
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopVoicePlayback();
            onOpenSchemes();
          }}
          className="mt-4 w-full min-h-[54px] rounded-[14px] bg-[#E8F7EE] hover:bg-[#D4EEDF] text-[#0B6B3A] text-[16px] font-bold cursor-pointer active:scale-[0.985] transition-all"
        >
          {copy.viewAllSchemesBtn(displayBank)}
        </button>
      </section>

      {/* Recent Questions Asked History */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-[19px] font-extrabold text-[#1A2E22]">
            {copy.recentQuestionsHeading}
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopVoicePlayback();
                onClearHistory();
              }}
              className="min-h-[40px] px-2.5 rounded-xl text-[14px] font-bold text-[#D32F2F] hover:bg-[#FFE0E0] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 size={15} />
              <span>{copy.clearHistoryBtn}</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="bg-white rounded-[20px] p-6 text-center shadow-[0_6px_18px_rgba(11,107,58,0.06)]">
            <p className="text-[17px] font-semibold text-[#1A2E22]/70 leading-relaxed">
              {copy.noQuestionsYet}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {history.map((item) => {
              const isThisLoading = playingId === item.id && voiceStatus === 'loading';
              const isThisPlaying = playingId === item.id && voiceStatus === 'playing';
              return (
                <article
                  key={item.id}
                  className={`rounded-[20px] p-4 shadow-[0_6px_18px_rgba(11,107,58,0.06)] ${
                    item.isFraud
                      ? 'bg-[#FFE0E0]/85 border border-[#D32F2F]/30'
                      : 'bg-white'
                  }`}
                >
                  <p className="text-[13px] font-semibold text-[#1A2E22]/55 mb-1 tabular-nums">
                    {formatShortTime(item.timestamp, lang)}
                    {item.isFraud ? ` · ${copy.fraudTagShort}` : ''}
                  </p>
                  <p className="text-[17px] font-extrabold text-[#1A2E22] leading-snug">
                    “{item.question}”
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-[#1A2E22]/75 line-clamp-2 leading-relaxed">
                    {item.answer}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePlayHistory(item)}
                      className={`min-h-[48px] rounded-[12px] text-[15px] font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all ${
                        item.isFraud
                          ? 'bg-[#D32F2F] text-white'
                          : 'bg-[#0B6B3A] text-white'
                      }`}
                    >
                      {isThisLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>{copy.loadingShort}</span>
                        </>
                      ) : isThisPlaying ? (
                        <>
                          <Square size={14} fill="currentColor" />
                          <span>{copy.stopVoice}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={17} strokeWidth={2.4} />
                          <span>{copy.listenAgain}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopVoicePlayback();
                        onAskAgain(item.question);
                      }}
                      className="min-h-[48px] rounded-[12px] bg-[#E8F7EE] text-[#0B6B3A] text-[15px] font-bold cursor-pointer active:scale-[0.98] transition-all"
                    >
                      {copy.askAgainBtn}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
