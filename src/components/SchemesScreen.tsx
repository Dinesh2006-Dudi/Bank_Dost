import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageCircle,
  Square,
  Volume2,
} from 'lucide-react';
import {
  Language,
  SchemeCategory,
  SchemeItem,
  UserProfile,
} from '../types/bankDost';
import { BANK_OFFERS, SCHEMES_LIST } from '../data/schemesData';
import { getCopy, getLocalizedBankName } from '../data/translations';
import { playAnswerVoice, stopVoicePlayback } from '../utils/assistantEngine';

interface SchemesScreenProps {
  lang: Language;
  profile: UserProfile;
  onAskQuestion: (question: string) => void;
}

type FilterOption = 'all' | SchemeCategory;

export function SchemesScreen({
  lang,
  profile,
  onAskQuestion,
}: SchemesScreenProps) {
  const copy = getCopy(lang);
  const bankOffer = BANK_OFFERS[profile.bankName];
  const displayBank = getLocalizedBankName(profile.bankName, lang);

  const [filter, setFilter] = useState<FilterOption>('all');
  const [expandedId, setExpandedId] = useState<string | null>('pm-kisan');
  const [voiceStateId, setVoiceStateId] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'loading' | 'playing'>('idle');

  useEffect(() => {
    return () => {
      stopVoicePlayback();
    };
  }, []);

  const filteredSchemes =
    filter === 'all'
      ? SCHEMES_LIST
      : SCHEMES_LIST.filter((s) => s.category === filter);

  const filterTabs: Array<{ id: FilterOption; label: string }> = [
    { id: 'all', label: copy.filterAll },
    { id: 'farmers', label: copy.filterFarmers },
    { id: 'students', label: copy.filterStudents },
    { id: 'families', label: copy.filterFamilies },
    { id: 'seniors', label: copy.filterSeniors },
  ];

  const categoryLabel = (cat: SchemeCategory): string => {
    switch (cat) {
      case 'farmers':
        return copy.filterFarmers;
      case 'students':
        return copy.filterStudents;
      case 'families':
        return copy.filterFamilies;
      case 'seniors':
        return copy.filterSeniors;
    }
  };

  const handleListen = (id: string, title: string, speechText: string) => {
    if (voiceStateId === id && (voiceStatus === 'loading' || voiceStatus === 'playing')) {
      stopVoicePlayback();
      setVoiceStateId(null);
      setVoiceStatus('idle');
      return;
    }

    setVoiceStateId(id);
    setVoiceStatus('loading');

    playAnswerVoice(
      {
        question: title,
        answer: speechText,
        speechText,
        isFraud: false,
      },
      lang,
      {
        onLoading: () => {
          setVoiceStateId(id);
          setVoiceStatus('loading');
        },
        onStart: () => {
          setVoiceStateId(id);
          setVoiceStatus('playing');
        },
        onEnd: () => {
          setVoiceStateId(null);
          setVoiceStatus('idle');
        },
      }
    );
  };

  const bankVoiceSummary =
    lang === 'te'
      ? `${displayBank} బ్యాంక్ అందించే సేవలు. ${bankOffer.summaryTe} రైతుల కోసం: ${bankOffer.farmerOffersTe.join('. ')}. విద్యార్థుల కోసం: ${bankOffer.studentOffersTe.join('. ')}. పేద కుటుంబాల కోసం: ${bankOffer.poorFamilyOffersTe.join('. ')}.`
      : `${displayBank} offers the following benefits. ${bankOffer.summaryEn} For farmers: ${bankOffer.farmerOffersEn.join('. ')}. For students: ${bankOffer.studentOffersEn.join('. ')}. For families: ${bankOffer.poorFamilyOffersEn.join('. ')}.`;

  const renderSchemeCard = (scheme: SchemeItem) => {
    const isExpanded = expandedId === scheme.id;
    const title = lang === 'te' ? scheme.titleTe : scheme.titleEn;
    const benefit = lang === 'te' ? scheme.shortBenefitTe : scheme.shortBenefitEn;
    const eligibility = lang === 'te' ? scheme.eligibilityTe : scheme.eligibilityEn;
    const docs = lang === 'te' ? scheme.documentsTe : scheme.documentsEn;
    const apply = lang === 'te' ? scheme.howToApplyTe : scheme.howToApplyEn;
    const speech = lang === 'te' ? scheme.speechTe : scheme.speechEn;
    const query = lang === 'te' ? scheme.queryTe : scheme.queryEn;
    const providerText =
      scheme.providerType === 'govt'
        ? copy.providerGovt
        : lang === 'te'
        ? `${displayBank} పథకం`
        : `${displayBank} / Bank`;
    const isThisLoading = voiceStateId === scheme.id && voiceStatus === 'loading';
    const isThisPlaying = voiceStateId === scheme.id && voiceStatus === 'playing';

    return (
      <article
        key={scheme.id}
        className="bg-white rounded-[22px] shadow-[0_6px_20px_rgba(11,107,58,0.08)] overflow-hidden transition-shadow"
      >
        <button
          type="button"
          onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
          aria-expanded={isExpanded}
          className="w-full p-4 text-left flex items-start gap-3.5 cursor-pointer hover:bg-[#F7FCF8] transition-colors"
        >
          <span
            className="text-[30px] leading-none pt-1 shrink-0"
            role="img"
            aria-hidden="true"
          >
            {scheme.emoji}
          </span>

          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#0B6B3A] mb-0.5">
              {categoryLabel(scheme.category)} · {providerText}
            </p>
            <h3 className="text-[19px] font-extrabold text-[#1A2E22] leading-snug">
              {title}
            </h3>
            <p className="mt-1 text-[16px] font-medium text-[#1A2E22]/75 leading-snug">
              {benefit}
            </p>
          </div>

          <span className="mt-2 w-9 h-9 rounded-full bg-[#E8F7EE] flex items-center justify-center shrink-0 text-[#0B6B3A]">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </span>
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 pt-2 border-t border-[#0B6B3A]/10 flex flex-col gap-3.5 animate-screen">
            <div>
              <p className="text-[14px] font-bold text-[#0B6B3A] mb-0.5">
                {copy.whoCanApply}
              </p>
              <p className="text-[16px] font-medium text-[#1A2E22] leading-relaxed">
                {eligibility}
              </p>
            </div>

            <div>
              <p className="text-[14px] font-bold text-[#0B6B3A] mb-1">
                {copy.documentsNeeded}
              </p>
              <ul className="flex flex-col gap-1">
                {docs.map((doc) => (
                  <li
                    key={doc}
                    className="text-[16px] font-medium text-[#1A2E22] leading-snug"
                  >
                    • {doc}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[14px] font-bold text-[#0B6B3A] mb-0.5">
                {copy.howToApply}
              </p>
              <p className="text-[16px] font-medium text-[#1A2E22] leading-relaxed">
                {apply}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleListen(scheme.id, title, speech)}
                className="min-h-[54px] rounded-[14px] bg-[#0B6B3A] hover:bg-[#08542E] text-white text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
              >
                {isThisLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>{copy.loadingShort}</span>
                  </>
                ) : isThisPlaying ? (
                  <>
                    <Square size={16} fill="currentColor" />
                    <span>{copy.stopVoice}</span>
                  </>
                ) : (
                  <>
                    <Volume2 size={19} strokeWidth={2.4} />
                    <span>{copy.listenShort}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopVoicePlayback();
                  onAskQuestion(query);
                }}
                className="min-h-[54px] rounded-[14px] bg-[#E8F7EE] hover:bg-[#D5EFE0] text-[#0B6B3A] text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
              >
                <MessageCircle size={18} strokeWidth={2.4} />
                <span>{copy.askThisBtn}</span>
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  const isBankLoading = voiceStateId === 'bank-guide' && voiceStatus === 'loading';
  const isBankPlaying = voiceStateId === 'bank-guide' && voiceStatus === 'playing';

  return (
    <div className="flex flex-col gap-5 pb-4 animate-screen">
      {/* Intro heading */}
      <section>
        <h2 className="text-[24px] font-extrabold text-[#1A2E22] leading-tight">
          {copy.schemesHeading}
        </h2>
        <p className="mt-1 text-[16px] font-medium text-[#1A2E22]/75 leading-snug">
          {copy.schemesSub(displayBank)}
        </p>
      </section>

      {/* Bank-specific spotlight card */}
      <section className="rounded-[24px] bg-[#E8F7EE] p-5 shadow-[0_8px_24px_rgba(11,107,58,0.10)]">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#0B6B3A]">
              {copy.yourBankProvides}
            </p>
            <h3 className="text-[21px] font-extrabold text-[#1A2E22] leading-snug">
              {displayBank}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => handleListen('bank-guide', displayBank, bankVoiceSummary)}
            className="min-h-[46px] px-3.5 rounded-[14px] bg-[#0B6B3A] text-white text-[14px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-all"
          >
            {isBankLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isBankPlaying ? (
              <Square size={14} fill="currentColor" />
            ) : (
              <Volume2 size={17} strokeWidth={2.4} />
            )}
            <span>{isBankPlaying ? copy.stopVoice : copy.listenShort}</span>
          </button>
        </div>

        <p className="text-[15px] font-medium text-[#1A2E22]/80 leading-relaxed mb-3.5">
          {lang === 'te' ? bankOffer.summaryTe : bankOffer.summaryEn}
        </p>

        <div className="flex flex-col gap-3 pt-3 border-t border-[#0B6B3A]/15">
          <div>
            <p className="text-[14px] font-extrabold text-[#0B6B3A] mb-1">
              🌾 {copy.forFarmers}
            </p>
            <ul className="flex flex-col gap-1">
              {(lang === 'te' ? bankOffer.farmerOffersTe : bankOffer.farmerOffersEn).map(
                (item) => (
                  <li key={item} className="text-[15px] font-medium text-[#1A2E22]">
                    • {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <p className="text-[14px] font-extrabold text-[#0B6B3A] mb-1">
              🎓 {copy.forStudents}
            </p>
            <ul className="flex flex-col gap-1">
              {(lang === 'te' ? bankOffer.studentOffersTe : bankOffer.studentOffersEn).map(
                (item) => (
                  <li key={item} className="text-[15px] font-medium text-[#1A2E22]">
                    • {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <p className="text-[14px] font-extrabold text-[#0B6B3A] mb-1">
              🏠 {copy.forPoorFamilies}
            </p>
            <ul className="flex flex-col gap-1">
              {(lang === 'te'
                ? bankOffer.poorFamilyOffersTe
                : bankOffer.poorFamilyOffersEn
              ).map((item) => (
                <li key={item} className="text-[15px] font-medium text-[#1A2E22]">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive category filter buttons */}
      <section>
        <div
          className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1"
          role="tablist"
          aria-label={copy.schemesHeading}
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.id);
                  const first =
                    tab.id === 'all'
                      ? SCHEMES_LIST[0]
                      : SCHEMES_LIST.find((s) => s.category === tab.id);
                  if (first) setExpandedId(first.id);
                }}
                className={`min-h-[46px] px-4 rounded-[14px] text-[15px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B6B3A] text-white shadow-sm'
                    : 'bg-white text-[#1A2E22]/80 hover:bg-[#E8F7EE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Government & Bank Scheme Cards */}
      <section className="flex flex-col gap-3.5">
        {filteredSchemes.map(renderSchemeCard)}
      </section>
    </div>
  );
}
