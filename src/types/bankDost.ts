export type Language = 'te' | 'en';

export type Screen = 'splash' | 'language' | 'login' | 'details' | 'home';

export type HomeTab = 'voice' | 'schemes' | 'dashboard';

export type BankName =
  | 'SBI'
  | 'Canara Bank'
  | 'Union Bank'
  | 'HDFC'
  | 'ICICI'
  | 'Andhra Pradesh Grameena Bank'
  | 'Other';

export type AccountType = 'Savings' | 'Current' | 'Jan Dhan' | 'Pension';

export interface UserProfile {
  mobile: string;
  fullName: string;
  bankName: BankName;
  accountType: AccountType;
  last4: string;
  village: string;
  pmKisan: boolean;
  pension: boolean;
}

export interface AnswerResult {
  question: string;
  answer: string;
  speechText: string;
  isFraud: boolean;
  audioUrl?: string | null;
  warningTitle?: string;
}

export interface HistoryItem {
  id: string;
  question: string;
  answer: string;
  speechText: string;
  isFraud: boolean;
  lang: Language;
  timestamp: number;
}

export type SchemeCategory = 'farmers' | 'students' | 'families' | 'seniors';

export interface SchemeItem {
  id: string;
  category: SchemeCategory;
  emoji: string;
  providerType: 'govt' | 'bank';
  titleEn: string;
  titleTe: string;
  shortBenefitEn: string;
  shortBenefitTe: string;
  eligibilityEn: string;
  eligibilityTe: string;
  documentsEn: string[];
  documentsTe: string[];
  howToApplyEn: string;
  howToApplyTe: string;
  speechEn: string;
  speechTe: string;
  queryEn: string;
  queryTe: string;
}

export interface BankOfferInfo {
  bankName: BankName;
  missedCall: string;
  tollFree: string;
  farmerOffersEn: string[];
  farmerOffersTe: string[];
  studentOffersEn: string[];
  studentOffersTe: string[];
  poorFamilyOffersEn: string[];
  poorFamilyOffersTe: string[];
  summaryEn: string;
  summaryTe: string;
}

export const BANK_OPTIONS: BankName[] = [
  'SBI',
  'Canara Bank',
  'Union Bank',
  'HDFC',
  'ICICI',
  'Andhra Pradesh Grameena Bank',
  'Other',
];

export const ACCOUNT_TYPES: AccountType[] = [
  'Savings',
  'Current',
  'Jan Dhan',
  'Pension',
];
