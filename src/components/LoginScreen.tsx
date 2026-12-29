import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Phone, RotateCcw } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { TrustStrip } from './TrustStrip';
import { Language } from '../types/bankDost';
import { getCopy } from '../data/translations';

interface LoginScreenProps {
  lang: Language;
  initialMobile?: string;
  onChangeLanguage: () => void;
  onVerified: (mobile: string) => void;
}

const DEMO_OTP = '1234';

export function LoginScreen({
  lang,
  initialMobile = '',
  onChangeLanguage,
  onVerified,
}: LoginScreenProps) {
  const copy = getCopy(lang);
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobile, setMobile] = useState(initialMobile.replace(/\D/g, '').slice(0, 10));
  const [mobileError, setMobileError] = useState('');

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const verifyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0 || isSuccess) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [step, secondsLeft, isSuccess]);

  useEffect(() => {
    if (step === 'otp') {
      window.setTimeout(() => otpRefs.current[0]?.focus(), 120);
    }
  }, [step]);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current) {
        window.clearTimeout(verifyTimerRef.current);
      }
    };
  }, []);

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      setMobileError(copy.mobileError);
      return;
    }
    setMobileError('');
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setIsSuccess(false);
    setSecondsLeft(30);
    setStep('otp');
  };

  const evaluateOtp = (digits: string[]) => {
    const code = digits.join('');
    if (code.length !== 4) return;
    if (code === DEMO_OTP) {
      setOtpError('');
      setIsSuccess(true);
      verifyTimerRef.current = window.setTimeout(() => {
        onVerified(mobile);
      }, 950);
    } else {
      setOtpError(copy.wrongOtp);
      setShakeKey((k) => k + 1);
      window.setTimeout(() => {
        setOtpDigits(['', '', '', '']);
        otpRefs.current[0]?.focus();
      }, 360);
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    if (isSuccess) return;
    const onlyDigits = raw.replace(/\D/g, '');

    // Support pasting full 4-digit OTP into any box
    if (onlyDigits.length > 1) {
      const next = ['', '', '', ''];
      for (let i = 0; i < 4; i++) {
        next[i] = onlyDigits[i] || '';
      }
      setOtpDigits(next);
      setOtpError('');
      const focusIdx = Math.min(onlyDigits.length, 3);
      otpRefs.current[focusIdx]?.focus();
      if (onlyDigits.length >= 4) {
        evaluateOtp(next);
      }
      return;
    }

    const digit = onlyDigits.slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setOtpError('');

    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
    if (next.every((d) => d.length === 1)) {
      evaluateOtp(next);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (secondsLeft > 0 || isSuccess) return;
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setSecondsLeft(30);
    otpRefs.current[0]?.focus();
  };

  return (
    <div className="min-h-full flex-1 flex flex-col px-6 pt-6 pb-2 animate-screen">
      {/* Top minimal bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => {
            if (step === 'otp') {
              setStep('mobile');
              setOtpError('');
            } else {
              onChangeLanguage();
            }
          }}
          className="min-h-[48px] min-w-[48px] -ml-2 px-2 rounded-2xl flex items-center gap-1.5 text-[#1A2E22] hover:bg-[#0B6B3A]/8 active:scale-95 transition-all cursor-pointer font-semibold text-[15px]"
          aria-label="Back"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>

        <BrandMark size="sm" />

        <div className="min-w-[48px]" aria-hidden="true" />
      </div>

      {step === 'mobile' ? (
        <form onSubmit={handleMobileSubmit} className="flex-1 flex flex-col animate-screen">
          <div className="mb-8">
            <p className="text-[16px] font-bold text-[#0B6B3A] mb-1">
              {copy.loginHeadingScript}
            </p>
            <h1 className="text-[32px] font-extrabold text-[#1A2E22] leading-[1.2] tracking-tight text-balance">
              {copy.loginHeading}
            </h1>
            <p className="mt-3 text-[17px] text-[#1A2E22]/75 leading-relaxed">
              {copy.loginSub}
            </p>
          </div>

          <label
            htmlFor="bd-mobile"
            className="text-[16px] font-bold text-[#1A2E22] mb-2.5 block"
          >
            {copy.mobileLabel}
          </label>

          <div
            className={`flex items-center bg-white rounded-[18px] border-2 transition-colors shadow-[0_6px_18px_rgba(11,107,58,0.06)] ${
              mobileError
                ? 'border-[#D32F2F]'
                : 'border-[#0B6B3A]/20 focus-within:border-[#0B6B3A]'
            }`}
          >
            <span className="pl-5 pr-3 py-4 text-[22px] font-bold text-[#0B6B3A] border-r border-[#0B6B3A]/15 select-none tabular-nums">
              +91
            </span>
            <input
              id="bd-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={mobile}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                setMobile(digits);
                if (mobileError) setMobileError('');
              }}
              placeholder={copy.mobilePlaceholder}
              className="w-full px-4 py-5 text-[26px] font-bold text-[#1A2E22] placeholder:text-[#1A2E22]/30 bg-transparent outline-none tracking-[0.06em] tabular-nums"
              autoFocus
            />
            <Phone size={22} className="mr-5 text-[#0B6B3A]/55 shrink-0" aria-hidden="true" />
          </div>

          {mobileError && (
            <p className="mt-3 text-[15px] font-semibold text-[#D32F2F]" role="alert">
              {mobileError}
            </p>
          )}

          <p className="mt-4 text-[14px] font-medium text-[#1A2E22]/65">
            {copy.loginNoPasswordNote}
          </p>

          <button
            type="submit"
            className="mt-8 w-full min-h-[64px] rounded-[18px] bg-gradient-to-b from-[#0D7D44] to-[#0B6B3A] hover:from-[#0B6B3A] hover:to-[#08542E] text-white text-[19px] font-bold shadow-[0_10px_24px_rgba(11,107,58,0.28)] active:scale-[0.985] transition-all cursor-pointer"
          >
            {copy.sendOtpBtn}
          </button>
        </form>
      ) : (
        <div className="flex-1 flex flex-col animate-screen">
          <div className="mb-7">
            <p className="text-[16px] font-bold text-[#0B6B3A] mb-1">
              {copy.otpHeadingScript}
            </p>
            <h1 className="text-[32px] font-extrabold text-[#1A2E22] leading-[1.2] tracking-tight text-balance">
              {copy.otpHeading}
            </h1>
            <p className="mt-3 text-[17px] text-[#1A2E22]/75 leading-relaxed">
              {copy.otpSentTo}{' '}
              <span className="font-bold text-[#1A2E22] tabular-nums">
                +91 {mobile}
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setStep('mobile');
                setOtpError('');
              }}
              className="mt-1.5 text-[15px] font-bold text-[#0B6B3A] underline underline-offset-4 cursor-pointer min-h-[44px] inline-flex items-center"
            >
              {copy.changeNumber}
            </button>
          </div>

          {isSuccess ? (
            <div className="my-8 bg-[#E8F7EE] border-2 border-[#0B6B3A]/25 rounded-[24px] p-8 flex flex-col items-center text-center animate-pop-check">
              <div className="w-20 h-20 rounded-full bg-[#0B6B3A] flex items-center justify-center shadow-lg shadow-[#0B6B3A]/30 mb-4">
                <CheckCircle2 size={44} className="text-white" strokeWidth={2.5} />
              </div>
              <p className="text-[22px] font-extrabold text-[#0B6B3A]">
                {copy.otpSuccess}
              </p>
            </div>
          ) : (
            <>
              {/* 4 large 64px OTP squares */}
              <div
                key={shakeKey}
                className={`flex items-center justify-center gap-3.5 my-2 ${
                  otpError ? 'animate-shake' : ''
                }`}
              >
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="tel"
                    inputMode="numeric"
                    maxLength={4}
                    aria-label={`OTP digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`w-[64px] h-[64px] rounded-[16px] text-center text-[30px] font-extrabold bg-white border-2 outline-none shadow-[0_6px_16px_rgba(11,107,58,0.08)] transition-all tabular-nums ${
                      otpError
                        ? 'border-[#D32F2F] text-[#D32F2F] bg-[#FFE0E0]/40'
                        : digit
                        ? 'border-[#0B6B3A] text-[#0B6B3A]'
                        : 'border-[#0B6B3A]/25 text-[#1A2E22] focus:border-[#0B6B3A]'
                    }`}
                  />
                ))}
              </div>

              {/* Demo OTP hint */}
              <p className="mt-4 text-center text-[15px] font-semibold text-[#0B6B3A] bg-[#FFF4CC]/75 rounded-[12px] py-2 px-4 self-center">
                {copy.demoOtpHint}
              </p>

              {otpError && (
                <p
                  className="mt-3 text-center text-[16px] font-bold text-[#D32F2F]"
                  role="alert"
                >
                  {otpError}
                </p>
              )}

              <button
                type="button"
                onClick={() => evaluateOtp(otpDigits)}
                disabled={otpDigits.some((d) => !d)}
                className="mt-7 w-full min-h-[64px] rounded-[18px] bg-gradient-to-b from-[#0D7D44] to-[#0B6B3A] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[19px] font-bold shadow-[0_10px_24px_rgba(11,107,58,0.28)] active:scale-[0.985] transition-all cursor-pointer"
              >
                {copy.verifyBtn}
              </button>

              <div className="mt-6 text-center">
                {secondsLeft > 0 ? (
                  <p className="text-[16px] font-semibold text-[#1A2E22]/65 tabular-nums">
                    {secondsLeft} {copy.resendTimer}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="inline-flex items-center gap-2 min-h-[52px] px-5 rounded-[14px] text-[17px] font-bold text-[#0B6B3A] hover:bg-[#0B6B3A]/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <RotateCcw size={18} strokeWidth={2.5} />
                    {copy.resendOtp}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <TrustStrip lang={lang} />
    </div>
  );
}
