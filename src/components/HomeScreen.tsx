import { useEffect, useRef, useState } from 'react';
import {
  LogOut,
  Loader2,
  Mic,
  MicOff,
  Pencil,
  Send,
  ShieldAlert,
  Square,
  Volume2,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { TrustStrip } from './TrustStrip';
import { BottomNav } from './BottomNav';
import { SchemesScreen } from './SchemesScreen';
import { DashboardScreen } from './DashboardScreen';
import {
  AnswerResult,
  HistoryItem,
  HomeTab,
  Language,
  UserProfile,
} from '../types/bankDost';
import {
  getCopy,
  getLocalizedAccountType,
  getLocalizedBankName,
} from '../data/translations';
import {
  askBankDost,
  buildPersonalizedFraudResult,
  detectFraud,
  playAnswerVoice,
  stopVoicePlayback,
} from '../utils/assistantEngine';
import {
  addHistoryItem,
  clearSavedHistory,
  getSavedHistory,
} from '../utils/storage';

interface HomeScreenProps {
  lang: Language;
  profile: UserProfile;
  onToggleLanguage: (next: Language) => void;
  onEditDetails: () => void;
  onLogout: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex: number;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

export function HomeScreen({
  lang,
  profile,
  onToggleLanguage,
  onEditDetails,
  onLogout,
}: HomeScreenProps) {
  const copy = getCopy(lang);

  const [activeTab, setActiveTab] = useState<HomeTab>('voice');
  const [history, setHistory] = useState<HistoryItem[]>(() => getSavedHistory());
  const [queryText, setQueryText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micHint, setMicHint] = useState('');
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null);
  const [answerKey, setAnswerKey] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalTranscriptRef = useRef('');
  const answerRef = useRef<HTMLDivElement | null>(null);

  // Clean up speech recognition and audio on unmount
  useEffect(() => {
    return () => {
      stopVoicePlayback();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Re-scroll gently to answer when it arrives
  useEffect(() => {
    if (answerResult && answerRef.current) {
      answerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [answerResult, answerKey]);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const handleAsk = async (rawQuestion: string) => {
    const clean = rawQuestion.trim();
    if (!clean) {
      setMicHint(copy.emptyQuestionHint);
      return;
    }

    stopListening();
    stopVoicePlayback();
    setIsVoiceLoading(false);
    setIsSpeaking(false);
    setMicHint('');
    setLiveTranscript('');
    setQueryText(clean);

    const startVoice = (res: AnswerResult) => {
      playAnswerVoice(res, lang, {
        onLoading: () => {
          setIsVoiceLoading(true);
          setIsSpeaking(false);
        },
        onStart: () => {
          setIsVoiceLoading(false);
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsVoiceLoading(false);
          setIsSpeaking(false);
        },
      });
    };

    const recordResult = (res: AnswerResult) => {
      const updated = addHistoryItem({
        question: res.question,
        answer: res.answer,
        speechText: res.speechText,
        isFraud: res.isFraud,
        lang,
      });
      setHistory(updated);
    };

    // Instant frontend fraud protection — never wait for backend to warn!
    if (detectFraud(clean)) {
      const fraudResult = buildPersonalizedFraudResult(clean, lang, profile);
      setIsLoading(false);
      setAnswerResult(fraudResult);
      setAnswerKey((k) => k + 1);
      recordResult(fraudResult);
      startVoice(fraudResult);
      return;
    }

    setIsLoading(true);
    setAnswerResult(null);

    try {
      const result = await askBankDost(clean, lang, profile);
      setIsLoading(false);
      setAnswerResult(result);
      setAnswerKey((k) => k + 1);
      recordResult(result);
      startVoice(result);
    } catch {
      setIsLoading(false);
      const fallback = buildPersonalizedFraudResult(clean, lang, profile);
      fallback.isFraud = false;
      fallback.warningTitle = undefined;
      fallback.answer = copy.retryFriendly(profile.fullName);
      fallback.speechText = fallback.answer;
      setAnswerResult(fallback);
      setAnswerKey((k) => k + 1);
    }
  };

  const handleLanguageSwitch = (nextLang: Language) => {
    if (nextLang === lang) return;
    stopVoicePlayback();
    setIsVoiceLoading(false);
    setIsSpeaking(false);
    setMicHint('');
    onToggleLanguage(nextLang);
    // If an answer is already visible, re-answer in the newly chosen language
    if (answerResult?.question) {
      void (async () => {
        const refreshed = detectFraud(answerResult.question)
          ? buildPersonalizedFraudResult(answerResult.question, nextLang, profile)
          : await askBankDost(answerResult.question, nextLang, profile);
        setAnswerResult(refreshed);
        setAnswerKey((k) => k + 1);
      })();
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
      if (finalTranscriptRef.current.trim()) {
        void handleAsk(finalTranscriptRef.current);
      }
      return;
    }

    stopVoicePlayback();
    setIsSpeaking(false);
    setMicHint('');
    setLiveTranscript('');
    finalTranscriptRef.current = '';

    const win = window as SpeechWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicHint(copy.micNotSupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognitionRef.current = recognition;
      // Use native Telugu recognition in Telugu mode and Indian English in English mode
      recognition.lang = lang === 'te' ? 'te-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = '';
        let finalText = '';
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += piece + ' ';
          } else {
            interim += piece;
          }
        }
        const combined = (finalText + interim).trim();
        setLiveTranscript(combined);
        if (finalText.trim()) {
          finalTranscriptRef.current = finalText.trim();
        } else if (interim.trim()) {
          finalTranscriptRef.current = interim.trim();
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setMicHint(copy.micDenied);
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setMicHint(copy.micNotSupported);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const spoken = finalTranscriptRef.current.trim();
        if (spoken) {
          finalTranscriptRef.current = '';
          void handleAsk(spoken);
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setMicHint(copy.micNotSupported);
    }
  };

  const handleReplayVoice = () => {
    if (!answerResult) return;
    if (isSpeaking || isVoiceLoading) {
      stopVoicePlayback();
      setIsVoiceLoading(false);
      setIsSpeaking(false);
      return;
    }
    playAnswerVoice(answerResult, lang, {
      onLoading: () => {
        setIsVoiceLoading(true);
        setIsSpeaking(false);
      },
      onStart: () => {
        setIsVoiceLoading(false);
        setIsSpeaking(true);
      },
      onEnd: () => {
        setIsVoiceLoading(false);
        setIsSpeaking(false);
      },
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAsk(queryText);
  };

  const micLabel = isListening
    ? copy.micListening
    : isSpeaking
    ? copy.micSpeaking
    : copy.micIdle;

  // Dynamic 3rd card: Pension when Pension = Yes, otherwise Loan Documents
  const thirdCard = profile.pension
    ? {
        emoji: '👵',
        label: copy.cardPension,
        query: copy.cardPensionQuery,
      }
    : {
        emoji: '📄',
        label: copy.cardLoan,
        query: copy.cardLoanQuery,
      };

  const demoCards = [
    {
      id: 'pm-kisan',
      emoji: '🌾',
      label: copy.cardPmKisan,
      query: copy.cardPmKisanQuery,
      isFraudCard: false,
    },
    {
      id: 'balance',
      emoji: '💰',
      label: copy.cardBalance,
      query: copy.cardBalanceQuery,
      isFraudCard: false,
    },
    {
      id: 'dynamic-third',
      emoji: thirdCard.emoji,
      label: thirdCard.label,
      query: thirdCard.query,
      isFraudCard: false,
    },
    {
      id: 'fraud',
      emoji: '🚨',
      label: copy.cardFraud,
      query: copy.cardFraudQuery,
      isFraudCard: true,
    },
  ];

  const handleChangeTab = (tab: HomeTab) => {
    if (tab === activeTab) return;
    stopVoicePlayback();
    stopListening();
    setIsVoiceLoading(false);
    setIsSpeaking(false);
    setActiveTab(tab);
  };

  const handleAskFromOtherTab = (question: string) => {
    setActiveTab('voice');
    window.setTimeout(() => {
      void handleAsk(question);
    }, 60);
  };

  const handleClearHistory = () => {
    clearSavedHistory();
    setHistory([]);
  };

  return (
    <div className="min-h-full flex-1 flex flex-col animate-screen">
      <div className="flex-1 flex flex-col px-5 pt-4 pb-2">
        {/* Top Bar: Brand + Language Toggle + Edit + Logout */}
      <header className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size="sm" />
          <span className="text-[19px] font-extrabold text-[#0B6B3A] tracking-tight whitespace-nowrap shrink-0">
            Bank Dost
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language toggle: తెలుగు | EN */}
          <div
            className="flex items-center bg-white rounded-full p-1 shadow-[0_2px_10px_rgba(11,107,58,0.10)] border border-[#0B6B3A]/15"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => handleLanguageSwitch('te')}
              className={`min-h-[38px] px-2.5 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'te'
                  ? 'bg-[#0B6B3A] text-white'
                  : 'text-[#1A2E22]/70 hover:text-[#0B6B3A]'
              }`}
            >
              తెలుగు
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('en')}
              className={`min-h-[38px] px-2.5 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#0B6B3A] text-white'
                  : 'text-[#1A2E22]/70 hover:text-[#0B6B3A]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              stopVoicePlayback();
              stopListening();
              onEditDetails();
            }}
            title={copy.editDetailsAria}
            aria-label={copy.editDetailsAria}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0B6B3A]/15 text-[#0B6B3A] flex items-center justify-center shadow-sm hover:bg-[#E8F7EE] active:scale-95 transition-all cursor-pointer"
          >
            <Pencil size={18} strokeWidth={2.3} />
          </button>

          <button
            type="button"
            onClick={() => {
              stopVoicePlayback();
              stopListening();
              onLogout();
            }}
            title={copy.logoutAria}
            aria-label={copy.logoutAria}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#D32F2F]/20 text-[#D32F2F] flex items-center justify-center shadow-sm hover:bg-[#FFE0E0] active:scale-95 transition-all cursor-pointer"
          >
            <LogOut size={18} strokeWidth={2.3} />
          </button>
        </div>
      </header>

      {activeTab === 'schemes' && (
        <SchemesScreen
          lang={lang}
          profile={profile}
          onAskQuestion={handleAskFromOtherTab}
        />
      )}

      {activeTab === 'dashboard' && (
        <DashboardScreen
          lang={lang}
          profile={profile}
          history={history}
          onEditDetails={onEditDetails}
          onAskAgain={handleAskFromOtherTab}
          onOpenSchemes={() => handleChangeTab('schemes')}
          onClearHistory={handleClearHistory}
        />
      )}

      {activeTab === 'voice' && (
        <>
          {/* Personalized Greeting */}
          <section className="mt-1 mb-5">
            <h1 className="text-[23px] font-extrabold text-[#1A2E22] leading-[1.35] text-balance">
              {copy.greeting(
                profile.fullName,
                getLocalizedBankName(profile.bankName, lang)
              )}
            </h1>
            <p className="mt-1 text-[14px] font-semibold text-[#0B6B3A]/85 tabular-nums">
              {copy.accountSummaryLine(
                getLocalizedBankName(profile.bankName, lang),
                getLocalizedAccountType(profile.accountType, lang),
                profile.last4
              )}
            </p>
          </section>

      {/* Center Huge 140px Circular Mic Button */}
      <section className="flex flex-col items-center justify-center py-3 mb-4">
        <div className="relative flex items-center justify-center w-[172px] h-[172px]">
          {isListening && (
            <>
              <span
                className="absolute inset-0 rounded-full bg-[#D32F2F]/35 animate-pulse-ring pointer-events-none"
                aria-hidden="true"
              />
              <span
                className="absolute inset-0 rounded-full bg-[#D32F2F]/25 animate-pulse-ring-delay pointer-events-none"
                aria-hidden="true"
              />
            </>
          )}

          <button
            type="button"
            onClick={handleMicToggle}
            aria-label={micLabel}
            className={`relative z-10 w-[140px] h-[140px] rounded-full flex items-center justify-center text-white transition-transform duration-150 active:scale-95 cursor-pointer border-4 border-white/80 ${
              isListening
                ? 'bg-gradient-to-b from-[#EF5350] to-[#D32F2F] shadow-[0_14px_34px_rgba(211,47,47,0.42)]'
                : 'bg-gradient-to-b from-[#13914F] to-[#0B6B3A] animate-mic-glow hover:scale-[1.03]'
            }`}
          >
            {isListening ? (
              <MicOff size={56} strokeWidth={2.2} />
            ) : (
              <Mic size={58} strokeWidth={2.2} />
            )}
          </button>
        </div>

        <p
          className={`mt-2 text-[20px] font-extrabold text-center transition-colors ${
            isListening ? 'text-[#D32F2F]' : 'text-[#0B6B3A]'
          }`}
        >
          {micLabel}
        </p>

        {/* Live spoken transcript */}
        {liveTranscript && (
          <div className="mt-3 w-full rounded-[16px] bg-white px-4 py-3 text-center shadow-[0_4px_14px_rgba(11,107,58,0.08)] border border-[#0B6B3A]/15 animate-slide-up">
            <span className="text-[13px] font-bold text-[#0B6B3A] block mb-0.5">
              {copy.heardLabel}
            </span>
            <p className="text-[18px] font-semibold text-[#1A2E22] leading-snug">
              “{liveTranscript}”
            </p>
          </div>
        )}

        {micHint && (
          <p className="mt-2.5 text-[15px] font-semibold text-[#8A5A00] bg-[#FFF4CC] rounded-[12px] px-4 py-2 text-center">
            {micHint}
          </p>
        )}
      </section>

      {/* Loading Indicator */}
      {isLoading && (
        <div
          className="mb-5 rounded-[24px] bg-[#E8F7EE] border border-[#0B6B3A]/20 p-6 flex flex-col items-center justify-center gap-3 animate-slide-up"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#0B6B3A] animate-dot-1" />
            <span className="w-3.5 h-3.5 rounded-full bg-[#0B6B3A] animate-dot-2" />
            <span className="w-3.5 h-3.5 rounded-full bg-[#0B6B3A] animate-dot-3" />
          </div>
          <p className="text-[19px] font-bold text-[#0B6B3A]">
            {copy.thinkingText}
          </p>
        </div>
      )}

      {/* Answer Card OR Fraud Warning Card */}
      {!isLoading && answerResult && (
        <div ref={answerRef} key={answerKey} className="mb-6 animate-slide-up">
          {answerResult.isFraud ? (
            <section
              className="rounded-[24px] bg-[#FFE0E0] border-[3px] border-[#D32F2F] p-5 shadow-[0_12px_32px_rgba(211,47,47,0.18)]"
              role="alert"
              aria-live="assertive"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-[#D32F2F] text-white flex items-center justify-center shrink-0">
                  <ShieldAlert size={28} strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[24px] font-extrabold text-[#B71C1C] leading-tight">
                    {copy.fraudHeading}
                  </h2>
                  <p className="text-[19px] font-extrabold text-[#D32F2F] leading-snug mt-0.5">
                    {copy.fraudSubHeading}
                  </p>
                </div>
              </div>

              <p className="text-[21px] font-bold text-[#1A2E22] leading-[1.65] whitespace-pre-line">
                {answerResult.answer}
              </p>

              <ul className="mt-4 pt-3 border-t border-[#D32F2F]/25 flex flex-col gap-1.5">
                {copy.fraudChecklist.map((tip) => (
                  <li
                    key={tip}
                    className="text-[15px] font-semibold text-[#7F1D1D] leading-snug"
                  >
                    • {tip}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleReplayVoice}
                  className="flex-1 min-h-[60px] rounded-[16px] bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-[18px] font-bold flex items-center justify-center gap-2.5 shadow-md active:scale-[0.985] transition-all cursor-pointer"
                >
                  {isVoiceLoading ? (
                    <>
                      <Loader2 size={21} className="animate-spin" />
                      {copy.preparingVoice}
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Square size={20} fill="currentColor" />
                      {copy.stopVoice}
                    </>
                  ) : (
                    <>
                      <Volume2 size={22} strokeWidth={2.5} />
                      {copy.listenAgain}
                    </>
                  )}
                </button>
              </div>
            </section>
          ) : (
            <section
              className="rounded-[24px] bg-[#E8F7EE] border-2 border-[#0B6B3A]/20 p-5 shadow-[0_10px_28px_rgba(11,107,58,0.10)]"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[14px] font-bold text-[#0B6B3A]">
                  {copy.answerLabel}
                </span>
                {isSpeaking && (
                  <span className="text-[13px] font-bold text-[#0B6B3A]">
                    🔊 {copy.playingVoice}
                  </span>
                )}
              </div>

              <p className="text-[15px] font-semibold text-[#1A2E22]/65 mb-2 leading-snug">
                “{answerResult.question}”
              </p>

              <p className="text-[21px] font-semibold text-[#1A2E22] leading-[1.7] whitespace-pre-line">
                {answerResult.answer}
              </p>

              <button
                type="button"
                onClick={handleReplayVoice}
                className="mt-4 w-full min-h-[60px] rounded-[16px] bg-[#0B6B3A] hover:bg-[#08542E] text-white text-[18px] font-bold flex items-center justify-center gap-2.5 shadow-md shadow-[#0B6B3A]/20 active:scale-[0.985] transition-all cursor-pointer"
              >
                {isVoiceLoading ? (
                  <>
                    <Loader2 size={21} className="animate-spin" />
                    {copy.preparingVoice}
                  </>
                ) : isSpeaking ? (
                  <>
                    <Square size={20} fill="currentColor" />
                    {copy.stopVoice}
                  </>
                ) : (
                  <>
                    <Volume2 size={22} strokeWidth={2.5} />
                    {copy.listenAgain}
                  </>
                )}
              </button>
            </section>
          )}
        </div>
      )}

      {/* 4 Large Demo Cards in 2x2 Grid */}
      <section className="mb-6">
        <h2 className="text-[16px] font-bold text-[#1A2E22]/75 mb-3">
          {copy.quickHelpHeading}
        </h2>
        <div className="grid grid-cols-2 gap-3.5">
          {demoCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => void handleAsk(card.query)}
              className={`min-h-[120px] rounded-[22px] p-4 flex flex-col items-center justify-center text-center gap-2.5 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer shadow-[0_8px_22px_rgba(11,107,58,0.08)] ${
                card.isFraudCard
                  ? 'bg-[#FFE0E0] border-2 border-[#D32F2F]/35 hover:border-[#D32F2F]'
                  : 'bg-white border-2 border-[#0B6B3A]/10 hover:border-[#0B6B3A]/50'
              }`}
            >
              <span className="text-[36px] leading-none" role="img" aria-hidden="true">
                {card.emoji}
              </span>
              <span
                className={`text-[17px] font-extrabold leading-snug ${
                  card.isFraudCard ? 'text-[#B71C1C]' : 'text-[#1A2E22]'
                }`}
              >
                {card.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Text Input + Full Width Ask Button */}
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 mb-2">
        <input
          type="text"
          value={queryText}
          onChange={(e) => {
            setQueryText(e.target.value);
            if (micHint) setMicHint('');
          }}
          placeholder={copy.inputPlaceholder}
          aria-label={copy.inputPlaceholder}
          className="w-full min-h-[60px] rounded-[16px] bg-white border-2 border-[#0B6B3A]/20 focus:border-[#0B6B3A] px-4 py-3.5 text-[18px] font-semibold text-[#1A2E22] placeholder:text-[#1A2E22]/40 outline-none shadow-[0_4px_14px_rgba(11,107,58,0.06)] transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[62px] rounded-[16px] bg-gradient-to-b from-[#0D7D44] to-[#0B6B3A] hover:from-[#0B6B3A] hover:to-[#08542E] disabled:opacity-60 text-white text-[19px] font-bold flex items-center justify-center gap-2.5 shadow-[0_10px_24px_rgba(11,107,58,0.26)] active:scale-[0.985] transition-all cursor-pointer"
        >
          <Send size={20} strokeWidth={2.4} />
          {copy.askBtn}
        </button>
          </form>
        </>
      )}

      <TrustStrip lang={lang} />
      </div>

      <BottomNav
        lang={lang}
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
      />
    </div>
  );
}
