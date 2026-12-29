import { useState } from 'react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { TrustStrip } from './TrustStrip';
import {
  ACCOUNT_TYPES,
  AccountType,
  BANK_OPTIONS,
  BankName,
  Language,
  UserProfile,
} from '../types/bankDost';
import {
  getCopy,
  getLocalizedAccountType,
  getLocalizedBankName,
} from '../data/translations';

interface BankDetailsScreenProps {
  lang: Language;
  mobile: string;
  existingProfile: UserProfile | null;
  isEditing: boolean;
  onSave: (profile: UserProfile) => void;
  onCancel?: () => void;
}

export function BankDetailsScreen({
  lang,
  mobile,
  existingProfile,
  isEditing,
  onSave,
  onCancel,
}: BankDetailsScreenProps) {
  const copy = getCopy(lang);

  const [fullName, setFullName] = useState(existingProfile?.fullName || '');
  const [bankName, setBankName] = useState<BankName>(existingProfile?.bankName || 'SBI');
  const [accountType, setAccountType] = useState<AccountType>(
    existingProfile?.accountType || 'Savings'
  );
  const [last4, setLast4] = useState(existingProfile?.last4 || '');
  const [village, setVillage] = useState(existingProfile?.village || '');
  const [pmKisan, setPmKisan] = useState<boolean>(existingProfile?.pmKisan ?? true);
  const [pension, setPension] = useState<boolean>(existingProfile?.pension ?? false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanLast4 = last4.replace(/\D/g, '');
    const cleanVillage = village.trim();

    if (!cleanName) {
      setErrorMsg(copy.detailsErrorName);
      return;
    }
    if (cleanLast4.length !== 4) {
      setErrorMsg(copy.detailsErrorLast4);
      return;
    }
    if (!cleanVillage) {
      setErrorMsg(copy.detailsErrorVillage);
      return;
    }

    setErrorMsg('');
    onSave({
      mobile: mobile || existingProfile?.mobile || '',
      fullName: cleanName,
      bankName,
      accountType,
      last4: cleanLast4,
      village: cleanVillage,
      pmKisan,
      pension,
    });
  };

  const inputClass =
    'w-full min-h-[60px] bg-white rounded-[16px] border-2 border-[#0B6B3A]/20 focus:border-[#0B6B3A] px-4 py-3.5 text-[19px] font-semibold text-[#1A2E22] placeholder:text-[#1A2E22]/35 outline-none shadow-[0_4px_14px_rgba(11,107,58,0.05)] transition-colors';

  const labelClass = 'block text-[16px] font-bold text-[#1A2E22] mb-2';

  return (
    <div className="min-h-full flex-1 flex flex-col px-6 pt-6 pb-2 animate-screen">
      {/* Header */}
      <div className="mb-5">
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] -ml-2 mb-2 px-2 rounded-xl inline-flex items-center gap-1.5 text-[16px] font-bold text-[#0B6B3A] hover:bg-[#0B6B3A]/10 transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
            {copy.cancelEdit}
          </button>
        )}

        <p className="text-[16px] font-bold text-[#0B6B3A] mb-1">
          {copy.detailsHeadingScript}
        </p>
        <h1 className="text-[32px] font-extrabold text-[#1A2E22] leading-[1.2] tracking-tight">
          {copy.detailsHeading}
        </h1>
      </div>

      {/* Prominent safety rule note */}
      <div className="mb-6 rounded-[18px] bg-[#FFF4CC] border-2 border-[#FFC93C] p-4 flex items-start gap-3">
        <ShieldAlert
          size={26}
          className="text-[#8A5A00] shrink-0 mt-0.5"
          strokeWidth={2.4}
          aria-hidden="true"
        />
        <p className="text-[16px] font-bold text-[#5C3D00] leading-snug">
          {copy.detailsSafetyNote}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Full Name */}
        <div>
          <label htmlFor="bd-name" className={labelClass}>
            {copy.fullNameLabel}
          </label>
          <input
            id="bd-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={copy.fullNamePlaceholder}
            className={inputClass}
          />
        </div>

        {/* Bank Name */}
        <div>
          <label htmlFor="bd-bank" className={labelClass}>
            {copy.bankNameLabel}
          </label>
          <select
            id="bd-bank"
            value={bankName}
            onChange={(e) => setBankName(e.target.value as BankName)}
            className={`${inputClass} cursor-pointer`}
          >
            {BANK_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {getLocalizedBankName(b, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Account Type */}
        <div>
          <label htmlFor="bd-type" className={labelClass}>
            {copy.accountTypeLabel}
          </label>
          <select
            id="bd-type"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value as AccountType)}
            className={`${inputClass} cursor-pointer`}
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t} value={t}>
                {getLocalizedAccountType(t, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Last 4 Digits ONLY */}
        <div>
          <label htmlFor="bd-last4" className={labelClass}>
            {copy.last4Label}
          </label>
          <input
            id="bd-last4"
            type="tel"
            inputMode="numeric"
            maxLength={4}
            value={last4}
            onChange={(e) => {
              setLast4(e.target.value.replace(/\D/g, '').slice(0, 4));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={copy.last4Placeholder}
            className={`${inputClass} tracking-[0.22em] tabular-nums`}
          />
          <p className="mt-1.5 text-[14px] font-semibold text-[#0B6B3A]">
            {copy.last4Note}
          </p>
        </div>

        {/* Village / Town */}
        <div>
          <label htmlFor="bd-village" className={labelClass}>
            {copy.villageLabel}
          </label>
          <input
            id="bd-village"
            type="text"
            value={village}
            onChange={(e) => {
              setVillage(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={copy.villagePlaceholder}
            className={inputClass}
          />
        </div>

        {/* PM Kisan toggle */}
        <div className="bg-white rounded-[18px] p-4 shadow-[0_4px_14px_rgba(11,107,58,0.06)]">
          <p className="text-[17px] font-bold text-[#1A2E22] mb-3">
            {copy.pmKisanLabel}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPmKisan(true)}
              className={`min-h-[60px] rounded-[14px] text-[18px] font-bold transition-all cursor-pointer border-2 ${
                pmKisan
                  ? 'bg-[#0B6B3A] text-white border-[#0B6B3A] shadow-md shadow-[#0B6B3A]/20'
                  : 'bg-[#F5FAF6] text-[#1A2E22] border-[#0B6B3A]/15'
              }`}
            >
              {copy.yes}
            </button>
            <button
              type="button"
              onClick={() => setPmKisan(false)}
              className={`min-h-[60px] rounded-[14px] text-[18px] font-bold transition-all cursor-pointer border-2 ${
                !pmKisan
                  ? 'bg-[#1A2E22] text-white border-[#1A2E22] shadow-md'
                  : 'bg-[#F5FAF6] text-[#1A2E22] border-[#0B6B3A]/15'
              }`}
            >
              {copy.no}
            </button>
          </div>
        </div>

        {/* Pension toggle */}
        <div className="bg-white rounded-[18px] p-4 shadow-[0_4px_14px_rgba(11,107,58,0.06)]">
          <p className="text-[17px] font-bold text-[#1A2E22] mb-3">
            {copy.pensionLabel}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPension(true)}
              className={`min-h-[60px] rounded-[14px] text-[18px] font-bold transition-all cursor-pointer border-2 ${
                pension
                  ? 'bg-[#0B6B3A] text-white border-[#0B6B3A] shadow-md shadow-[#0B6B3A]/20'
                  : 'bg-[#F5FAF6] text-[#1A2E22] border-[#0B6B3A]/15'
              }`}
            >
              {copy.yes}
            </button>
            <button
              type="button"
              onClick={() => setPension(false)}
              className={`min-h-[60px] rounded-[14px] text-[18px] font-bold transition-all cursor-pointer border-2 ${
                !pension
                  ? 'bg-[#1A2E22] text-white border-[#1A2E22] shadow-md'
                  : 'bg-[#F5FAF6] text-[#1A2E22] border-[#0B6B3A]/15'
              }`}
            >
              {copy.no}
            </button>
          </div>
        </div>

        {errorMsg && (
          <p className="text-[16px] font-bold text-[#D32F2F] text-center" role="alert">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          className="mt-2 w-full min-h-[64px] rounded-[18px] bg-gradient-to-b from-[#0D7D44] to-[#0B6B3A] hover:from-[#0B6B3A] hover:to-[#08542E] text-white text-[20px] font-bold shadow-[0_10px_24px_rgba(11,107,58,0.28)] active:scale-[0.985] transition-all cursor-pointer"
        >
          {copy.saveDetailsBtn}
        </button>
      </form>

      <TrustStrip lang={lang} />
    </div>
  );
}
