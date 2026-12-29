import { HistoryItem, Language, UserProfile } from '../types/bankDost';

const KEYS = {
  LANGUAGE: 'bank_dost_language',
  PROFILE: 'bank_dost_user_profile',
  MOBILE: 'bank_dost_logged_in_mobile',
  HISTORY: 'bank_dost_question_history',
} as const;

const MAX_HISTORY_ITEMS = 20;

export function getSavedLanguage(): Language | null {
  try {
    const val = localStorage.getItem(KEYS.LANGUAGE);
    if (val === 'te' || val === 'en') return val;
    return null;
  } catch {
    return null;
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEYS.LANGUAGE, lang);
  } catch {
    // Ignore storage errors safely
  }
}

export function getSavedProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      typeof parsed.fullName === 'string' &&
      parsed.fullName.trim().length > 0 &&
      typeof parsed.bankName === 'string' &&
      typeof parsed.accountType === 'string' &&
      typeof parsed.last4 === 'string'
    ) {
      return {
        mobile: parsed.mobile || '',
        fullName: parsed.fullName,
        bankName: parsed.bankName as UserProfile['bankName'],
        accountType: parsed.accountType as UserProfile['accountType'],
        last4: parsed.last4,
        village: parsed.village || '',
        pmKisan: Boolean(parsed.pmKisan),
        pension: Boolean(parsed.pension),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    if (profile.mobile) {
      localStorage.setItem(KEYS.MOBILE, profile.mobile);
    }
  } catch {
    // Ignore storage errors safely
  }
}

export function getSavedMobile(): string | null {
  try {
    const m = localStorage.getItem(KEYS.MOBILE);
    return m && /^\d{10}$/.test(m) ? m : null;
  } catch {
    return null;
  }
}

export function saveMobile(mobile: string): void {
  try {
    localStorage.setItem(KEYS.MOBILE, mobile);
  } catch {
    // Ignore storage errors safely
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(KEYS.MOBILE);
    // Keep saved bank details, history & language so next login skips details form
  } catch {
    // Ignore storage errors safely
  }
}

export function getSavedHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is HistoryItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.question === 'string' &&
          typeof item.answer === 'string' &&
          typeof item.timestamp === 'number'
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function addHistoryItem(item: Omit<HistoryItem, 'id' | 'timestamp'>): HistoryItem[] {
  try {
    const current = getSavedHistory();
    const entry: HistoryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    const next = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(next));
    return next;
  } catch {
    return getSavedHistory();
  }
}

export function clearSavedHistory(): void {
  try {
    localStorage.removeItem(KEYS.HISTORY);
  } catch {
    // Ignore storage errors safely
  }
}
