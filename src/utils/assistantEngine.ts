import { AnswerResult, BankName, Language, UserProfile } from '../types/bankDost';

const FRAUD_KEYWORDS = [
  // English / Tanglish
  'otp',
  'blocked',
  'block',
  'password',
  'pin',
  'kyc',
  'click link',
  'click here',
  'link',
  'cvv',
  'atm pin',
  'share code',
  'suspend',
  'deactivat',
  'lottery',
  'prize',
  'won ',
  'urgent verify',
  'update pan',
  'account close',
  'expire',
  'fraud',
  'scam',
  'mosam',
  'cheating',
  'sms demo',
  // Telugu script
  'ఓటీపీ',
  'ఒటిపి',
  'బ్లాక్',
  'పాస్‌వర్డ్',
  'పాస్వర్డ్',
  'పిన్',
  'కేవైసీ',
  'లింక్',
  'మోసం',
  'లాటరీ',
  'బహుమతి',
  'సందేశం డెమో',
];

const BANK_MISSED_CALL_NUMBERS: Record<BankName, string> = {
  SBI: '9223766666',
  'Canara Bank': '09015734734',
  'Union Bank': '09223008586',
  HDFC: '1800-270-3333',
  ICICI: '9594612612',
  'Andhra Pradesh Grameena Bank': '1800-180-1111',
  Other: 'మీ బ్యాంక్ పాస్‌బుక్ వెనుక ఉన్న అధికారిక నంబర్',
};

const BANK_MISSED_CALL_EN: Record<BankName, string> = {
  SBI: '9223766666',
  'Canara Bank': '09015734734',
  'Union Bank': '09223008586',
  HDFC: '1800-270-3333',
  ICICI: '9594612612',
  'Andhra Pradesh Grameena Bank': '1800-180-1111',
  Other: 'the official number printed on the back of your passbook',
};

const BANK_DISPLAY_TE: Record<BankName, string> = {
  SBI: 'ఎస్‌బీఐ',
  'Canara Bank': 'కెనరా బ్యాంక్',
  'Union Bank': 'యూనియన్ బ్యాంక్',
  HDFC: 'హెచ్‌డీఎఫ్‌సీ',
  ICICI: 'ఐసీఐసీఐ',
  'Andhra Pradesh Grameena Bank': 'ఆంధ్రప్రదేశ్ గ్రామీణ బ్యాంక్',
  Other: 'మీ బ్యాంక్',
};

const BANK_SPEECH_TE: Record<BankName, string> = {
  SBI: 'ఎస్ బీ ఐ',
  'Canara Bank': 'కెనరా బ్యాంక్',
  'Union Bank': 'యూనియన్ బ్యాంక్',
  HDFC: 'హెచ్ డీ ఎఫ్ సీ',
  ICICI: 'ఐసీఐసీఐ',
  'Andhra Pradesh Grameena Bank': 'ఆంధ్రప్రదేశ్ గ్రామీణ బ్యాంక్',
  Other: 'మీ బ్యాంక్',
};

const ACCOUNT_TYPE_TE: Record<string, string> = {
  Savings: 'పొదుపు ఖాతా',
  Current: 'కరెంట్ ఖాతా',
  'Jan Dhan': 'జన్ ధన్ ఖాతా',
  Pension: 'పెన్షన్ ఖాతా',
};

/**
 * Turns "1234" into "1, 2, 3, 4" so TTS reads account digits slowly and clearly.
 */
function spellDigits(digits: string): string {
  const clean = digits.replace(/\D/g, '');
  if (!clean) return '0, 0, 0, 0';
  return clean.split('').join(', ');
}

/**
 * Formats phone numbers into natural spoken groups instead of billions.
 */
function formatPhoneForSpeech(num: string): string {
  const digits = num.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 5).split('').join(' ')}, ${digits
      .slice(5)
      .split('')
      .join(' ')}`;
  }
  if (digits.length === 11) {
    return `${digits.slice(0, 4).split('').join(' ')}, ${digits
      .slice(4, 7)
      .split('')
      .join(' ')}, ${digits.slice(7).split('').join(' ')}`;
  }
  return num.replace(/-/g, ', ').replace(/\d/g, (d) => `${d} `).replace(/\s+/g, ' ').trim();
}

export function detectFraud(query: string): boolean {
  const lower = query.toLowerCase();
  return FRAUD_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()));
}

function getSafeName(profile: UserProfile | null, lang: Language): string {
  return profile?.fullName?.trim() || (lang === 'te' ? 'అమ్మా' : 'Amma');
}

function getSafeBank(profile: UserProfile | null): BankName {
  return profile?.bankName || 'SBI';
}

function getSafeLast4(profile: UserProfile | null): string {
  return profile?.last4?.trim() || '0000';
}

function getSafeAccountType(profile: UserProfile | null): string {
  return profile?.accountType || 'Savings';
}

function getSafeVillage(profile: UserProfile | null, lang: Language): string {
  return profile?.village?.trim() || (lang === 'te' ? 'మీ ఊరు' : 'your town');
}

export function buildPersonalizedFraudResult(
  question: string,
  lang: Language,
  profile: UserProfile | null
): AnswerResult {
  const bank = getSafeBank(profile);
  const last4 = getSafeLast4(profile);
  const bankTe = BANK_DISPLAY_TE[bank];
  const spokenBankTe = BANK_SPEECH_TE[bank];
  const spokenLast4 = spellDigits(last4);

  if (lang === 'te') {
    return {
      question,
      isFraud: true,
      warningTitle: 'మోసం! జాగ్రత్త. ఓటీపీ ఎవరికీ చెప్పకండి.',
      answer: `మీ ${bankTe} ఖాతా (...${last4}) సురక్షితంగా ఉంది. ఓటీపీ ఎవరికీ చెప్పకండి. బ్యాంక్ వారు ఎప్పుడూ ఫోన్ చేసి మీ ఖాతా బ్లాక్ అయ్యిందని చెప్పరు, కేవైసీ లింక్ పంపరు, పిన్ అడగరు. వెంటనే ఆ కాల్ కట్ చేయండి. అనుమానం ఉంటే 1930 కు ఫోన్ చేయండి.`,
      speechText: `మోసం! జాగ్రత్త! ఓ టీ పీ ఎవరికీ చెప్పకండి. మీ ${spokenBankTe} అకౌంట్ చివరి నంబర్లు ${spokenLast4}, పూర్తిగా సురక్షితంగా ఉంది. బ్యాంక్ వారు ఎప్పుడూ ఫోన్ చేసి, మీ అకౌంట్ బ్లాక్ అయ్యింది అని చెప్పరు. ఓ టీ పీ, పిన్, లేదా పాస్‌వర్డ్ అడగరు. వెంటనే ఆ కాల్ కట్ చేయండి. ఏమైనా అనుమానం ఉంటే, ఒకటి తొమ్మిది మూడు సున్నా నంబర్‌కు ఫోన్ చేయండి.`,
    };
  }

  return {
    question,
    isFraud: true,
    warningTitle: 'FRAUD ALERT! Be Careful. Never share OTP.',
    answer: `Your ${bank} account ...${last4} is SAFE. Do NOT share any OTP, PIN, or Password. Real banks never call to say your account is blocked or ask you to click a KYC link. Hang up immediately. If worried, call 1930.`,
    speechText: `Fraud alert! Please be very careful. Never share your O T P with anyone. Your ${bank} account ending in ${spokenLast4} is completely safe. Real banks never call to say your account is blocked, and never ask for your O T P, PIN, or password. Hang up the call right now. If you are worried, call 1, 9, 3, 0.`,
  };
}

export function buildSmartDemoAnswer(
  question: string,
  lang: Language,
  profile: UserProfile | null
): AnswerResult {
  const lower = question.toLowerCase();
  const name = getSafeName(profile, lang);
  const bank = getSafeBank(profile);
  const bankTe = BANK_DISPLAY_TE[bank];
  const spokenBankTe = BANK_SPEECH_TE[bank];
  const last4 = getSafeLast4(profile);
  const spokenLast4 = spellDigits(last4);
  const accountType = getSafeAccountType(profile);
  const accountTypeTe = ACCOUNT_TYPE_TE[accountType] || accountType;
  const village = getSafeVillage(profile, lang);
  const getsPmKisan = profile?.pmKisan ?? true;
  const getsPension = profile?.pension ?? false;

  // 1. Fraud check first
  if (detectFraud(question)) {
    return buildPersonalizedFraudResult(question, lang, profile);
  }

  // 2. PM Kisan
  if (
    lower.includes('pm kisan') ||
    lower.includes('kisan') ||
    lower.includes('rythu') ||
    lower.includes('farmer') ||
    lower.includes('2000') ||
    lower.includes('కిసాన్') ||
    lower.includes('రైతు') ||
    lower.includes('పీఎం కిసాన్')
  ) {
    if (lang === 'te') {
      if (getsPmKisan) {
        return {
          question,
          isFraud: false,
          answer: `${name} గారు, మీ పీఎం కిసాన్ డబ్బులు (సంవత్సరానికి రూ. 6,000, మూడు సార్లు రూ. 2,000 చొప్పున) నేరుగా మీ ${bankTe} ఖాతా (...${last4}) లో జమ అవుతాయి. స్థితిని తెలుసుకోవడానికి మీ ${village} లోని మీ సేవ / సీఎస్‌సీ కేంద్రానికి ఆధార్ కార్డు మరియు పాస్‌బుక్ తీసుకుని వెళ్లండి. ఎవరికీ ఓటీపీ చెప్పకండి.`,
          speechText: `${name} గారు, మీ పీ ఎం కిసాన్ డబ్బులు, సంవత్సరానికి ఆరు వేల రూపాయలు, నేరుగా మీ ${spokenBankTe} అకౌంట్ చివరి నంబర్లు ${spokenLast4} లో జమ అవుతాయి. స్టేటస్ తెలుసుకోవడానికి, మీ ఊరిలోని మీ సేవ కేంద్రానికి, ఆధార్ కార్డు మరియు పాస్‌బుక్ తీసుకుని వెళ్ళండి. ఎవరికీ ఓ టీ పీ చెప్పకండి.`,
        };
      }
      return {
        question,
        isFraud: false,
        answer: `${name} గారు, మీ వివరాలలో పీఎం కిసాన్ "లేదు" అని ఉంది. కొత్తగా దరఖాస్తు చేయడానికి మీ ఆధార్ కార్డు, పొలం పట్టాదారు పాస్‌బుక్, మరియు ${bankTe} పాస్‌బుక్ (...${last4}) తీసుకుని ${village} లోని మీ సేవ / రైతు భరోసా కేంద్రానికి వెళ్లండి. ఎవరికీ ఓటీపీ ఇవ్వకండి.`,
        speechText: `${name} గారు, మీరు మీ వివరాలలో పీ ఎం కిసాన్ లేదు అని పెట్టారు. కొత్తగా అప్లై చేయడానికి, మీ ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, మరియు ${spokenBankTe} పాస్‌బుక్ తీసుకుని మీ సేవ కేంద్రానికి వెళ్ళండి. ఎవరికీ ఓ టీ పీ ఇవ్వకండి.`,
      };
    }

    if (getsPmKisan) {
      return {
        question,
        isFraud: false,
        answer: `${name} garu, your PM Kisan installment (Rs. 2,000 every 4 months, Rs. 6,000 a year) is sent directly to your ${bank} account ending in ...${last4}. To check status, visit the ${village} CSC / MeeSeva centre with your Aadhaar card and passbook. Never share OTP on phone.`,
        speechText: `${name} garu, your P M Kisan money of 2,000 rupees every four months is sent directly to your ${bank} account ending in ${spokenLast4}. To check your latest payment, visit your nearest CSC or Mee Seva center with your Aadhaar card and passbook. Never share your O T P on the phone.`,
      };
    }
    return {
      question,
      isFraud: false,
      answer: `${name} garu, you marked PM Kisan as "No" in your details. If your family owns farm land and wants to apply, visit your ${village} CSC / MeeSeva centre with Aadhaar, land passbook, and your ${bank} passbook (...${last4}). Never pay cash to unknown callers.`,
      speechText: `${name} garu, you selected No for P M Kisan. If your family owns farm land and wants to apply, visit your nearest CSC center with your Aadhaar card, land passbook, and your ${bank} passbook. Never pay money to unknown callers.`,
    };
  }

  // 3. Pension
  if (
    lower.includes('pension') ||
    lower.includes('pinchan') ||
    lower.includes('old age') ||
    lower.includes('widow') ||
    lower.includes('aasara') ||
    lower.includes('పెన్షన్') ||
    lower.includes('పింఛన్') ||
    lower.includes('వృద్ధాప్య') ||
    lower.includes('వితంతు')
  ) {
    if (lang === 'te') {
      if (getsPension) {
        return {
          question,
          isFraud: false,
          answer: `${name} గారు, మీ నెల పెన్షన్ డబ్బులు ప్రతి నెల మొదటి వారంలో మీ ${bankTe} ${accountTypeTe} (...${last4}) లో జమ అవుతాయి. ${village} లోని మీ ${bankTe} శాఖకు వెళ్లి పాస్‌బుక్ అప్‌డేట్ చేసుకోండి. పెన్షన్ కోసం ఎవరికీ కమిషన్ లేదా ఓటీపీ ఇవ్వకండి.`,
          speechText: `${name} గారు, మీ నెల పెన్షన్ డబ్బులు, ప్రతి నెల మొదటి వారంలో, మీ ${spokenBankTe} అకౌంట్ చివరి నంబర్లు ${spokenLast4} లో జమ అవుతాయి. మీ బ్యాంక్ బ్రాంచ్‌కు వెళ్లి పాస్‌బుక్ అప్‌డేట్ చేసుకోండి. పెన్షన్ కోసం ఎవరికీ కమిషన్ లేదా ఓ టీ పీ ఇవ్వకండి.`,
        };
      }
      return {
        question,
        isFraud: false,
        answer: `${name} గారు, మీ వివరాలలో పెన్షన్ "లేదు" అని ఉంది. మీ ${bankTe} ఖాతా (...${last4}) కు పెన్షన్ దరఖాస్తు చేయడానికి ఆధార్ కార్డు, వయస్సు ధ్రువీకరణ, మరియు రేషన్ కార్డు తీసుకుని ${village} గ్రామ / వార్డు సచివాలయానికి వెళ్లండి.`,
        speechText: `${name} గారు, మీరు పెన్షన్ లేదు అని పెట్టారు. పెన్షన్ కోసం, ఆధార్ కార్డు, రేషన్ కార్డు, మరియు మీ ${spokenBankTe} పాస్‌బుక్ తీసుకుని, మీ గ్రామ సచివాలయానికి వెళ్ళండి.`,
      };
    }

    if (getsPension) {
      return {
        question,
        isFraud: false,
        answer: `${name} garu, your monthly pension is normally credited in the first week of every month to your ${bank} ${accountType} account (...${last4}). You can verify it by updating your passbook at the ${village} ${bank} branch. Do not give OTP or extra fee to anyone.`,
        speechText: `${name} garu, your monthly pension usually comes in the first week of every month, into your ${bank} ${accountType} account ending in ${spokenLast4}. You can confirm it by updating your passbook at your branch. Never give an O T P or any fee to anyone.`,
      };
    }
    return {
      question,
      isFraud: false,
      answer: `${name} garu, you marked Pension as "No". To check if you qualify for government pension, visit your ${village} Sachivalayam / Panchayat office with your Aadhaar card, ration card, and ${bank} passbook (...${last4}).`,
      speechText: `${name} garu, you selected No for pension. To check if you qualify for government pension, visit your local Panchayat or Sachivalayam office with your Aadhaar card, ration card, and your ${bank} passbook.`,
    };
  }

  // 4. Balance Check
  if (
    lower.includes('balance') ||
    lower.includes('paisa') ||
    lower.includes('amount') ||
    lower.includes('money') ||
    lower.includes('entha') ||
    lower.includes('check') ||
    lower.includes('బ్యాలెన్స్') ||
    lower.includes('నిల్వ') ||
    lower.includes('ఎంత') ||
    lower.includes('తనిఖీ')
  ) {
    const missedTe = BANK_MISSED_CALL_NUMBERS[bank];
    const missedEn = BANK_MISSED_CALL_EN[bank];
    const isPhoneNumber = /^\d/.test(missedTe);
    const spokenMissedTe = isPhoneNumber
      ? formatPhoneForSpeech(missedTe)
      : 'మీ బ్యాంక్ పాస్‌బుక్ వెనుక ఉన్న నంబర్';
    const spokenMissedEn = /^\d/.test(missedEn)
      ? formatPhoneForSpeech(missedEn)
      : 'the official number printed on the back of your passbook';

    if (lang === 'te') {
      return {
        question,
        isFraud: false,
        answer: `${name} గారు, మీ ${bankTe} ${accountTypeTe} (...${last4}) బ్యాలెన్స్ తెలుసుకోవడానికి 2 సులభమైన మార్గాలు ఉన్నాయి:\n1) మీ నమోదు చేసిన మొబైల్ నుండి ${missedTe} కు మిస్డ్ కాల్ ఇవ్వండి — మీకు సందేశం వస్తుంది.\n2) లేదా ${village} లోని మీ ${bankTe} శాఖకు పాస్‌బుక్ తీసుకుని వెళ్లి ప్రింట్ చేయించుకోండి.\nబ్యాలెన్స్ చూడడానికి ఎవరికీ ఓటీపీ అవసరం లేదు.`,
        speechText: `${name} గారు, మీ ${spokenBankTe} అకౌంట్ చివరి నంబర్లు ${spokenLast4} బ్యాలెన్స్ తెలుసుకోవడానికి రెండు సులభమైన దారులు ఉన్నాయి. మొదటిది, మీ రిజిస్టర్ మొబైల్ నుండి ${spokenMissedTe} నంబర్‌కు మిస్డ్ కాల్ ఇవ్వండి. మీకు ఎస్ ఎం ఎస్ వస్తుంది. రెండవది, బ్యాంకుకు వెళ్లి పాస్‌బుక్ ప్రింట్ చేయించుకోండి. బ్యాలెన్స్ చూడటానికి ఓ టీ పీ అవసరం లేదు.`,
      };
    }
    return {
      question,
      isFraud: false,
      answer: `${name} garu, here are 2 safe ways to check your ${bank} ${accountType} account (...${last4}) balance:\n1) Give a missed call from your registered mobile number to ${missedEn}. You will get an SMS with your balance.\n2) Visit your ${village} ${bank} branch to update your passbook.\nRemember: Checking balance never needs an OTP.`,
      speechText: `${name} garu, here are two safe ways to check your ${bank} ${accountType} account ending in ${spokenLast4}. First, give a missed call from your registered mobile to ${spokenMissedEn}. You will receive an S M S with your balance. Second, visit your nearest ${bank} branch to update your passbook. Remember, checking balance never needs an O T P.`,
    };
  }

  // 5. Loan Documents
  if (
    lower.includes('loan') ||
    lower.includes('appu') ||
    lower.includes('document') ||
    lower.includes('paper') ||
    lower.includes('gold') ||
    lower.includes('mudra') ||
    lower.includes('kcc') ||
    lower.includes('లోన్') ||
    lower.includes('రుణం') ||
    lower.includes('రుణ') ||
    lower.includes('పత్రాలు') ||
    lower.includes('అప్పు') ||
    lower.includes('పంట బీమా')
  ) {
    if (lang === 'te') {
      return {
        question,
        isFraud: false,
        answer: `${name} గారు, ${bankTe} లో రుణం కోసం ఈ సాధారణ పత్రాలు కావాలి:\n• ఆధార్ కార్డు మరియు పాన్ కార్డు (నకలు + అసలు)\n• 2 పాస్‌పోర్ట్ సైజు ఫోటోలు\n• మీ ${bankTe} ${accountTypeTe} పాస్‌బుక్ (...${last4}) చివరి 6 నెలల వివరాలు\n• పొలం / ఇల్లు / బంగారు పత్రాలు (రుణ రకం బట్టి)\nనేరుగా ${village} లోని ${bankTe} మేనేజర్‌ను కలవండి. మధ్యవర్తులకు డబ్బులు ఇవ్వకండి.`,
        speechText: `${name} గారు, ${spokenBankTe} బ్యాంక్‌లో లోన్ కోసం ఈ డాక్యుమెంట్లు కావాలి. ఆధార్ కార్డు మరియు పాన్ కార్డు, రెండు పాస్‌పోర్ట్ సైజు ఫోటోలు, మరియు మీ ${spokenBankTe} పాస్‌బుక్ చివరి ఆరు నెలల వివరాలతో, నేరుగా బ్యాంక్ మేనేజర్‌ను కలవండి. మధ్యవర్తులకు డబ్బులు ఇవ్వకండి.`,
      };
    }
    return {
      question,
      isFraud: false,
      answer: `${name} garu, for a loan at ${bank}, carry these simple documents:\n• Aadhaar card and PAN card\n• 2 recent passport-size photos\n• Your ${bank} ${accountType} passbook (...${last4}) with last 6 months entries\n• Land, house, or income proof (depending on loan type)\nSpeak directly to the ${village} ${bank} branch manager. Never pay middlemen.`,
      speechText: `${name} garu, for a loan at ${bank}, carry these simple documents. Your Aadhaar card and PAN card, two passport photos, and your ${bank} passbook showing the last six months entries. Speak directly to the branch manager, and never pay middlemen.`,
    };
  }

  // 6. Passbook / ATM / Branch help
  if (
    lower.includes('passbook') ||
    lower.includes('atm') ||
    lower.includes('card') ||
    lower.includes('branch') ||
    lower.includes('పాస్‌బుక్') ||
    lower.includes('ఏటీఎం') ||
    lower.includes('కార్డు') ||
    lower.includes('శాఖ')
  ) {
    if (lang === 'te') {
      return {
        question,
        isFraud: false,
        answer: `${name} గారు, మీ ${bankTe} ${accountTypeTe} (...${last4}) కార్డు లేదా పాస్‌బుక్ పనుల కోసం నేరుగా ${village} లోని మీ ${bankTe} శాఖకు వెళ్లండి. ఏటీఎం వద్ద ఎప్పుడూ తెలియని వారి సహాయం తీసుకోకండి, మీ పిన్ ఎవరికీ చెప్పకండి.`,
        speechText: `${name} గారు, మీ ${spokenBankTe} పాస్‌బుక్ లేదా ఏ టీ ఎం కార్డు పని కోసం నేరుగా బ్యాంకుకు వెళ్ళండి. ఏ టీ ఎం వద్ద తెలియని వారి సహాయం తీసుకోకండి, మీ పిన్ ఎవరికీ చెప్పకండి.`,
      };
    }
    return {
      question,
      isFraud: false,
      answer: `${name} garu, for passbook printing or card help for your ${bank} ${accountType} account (...${last4}), visit your ${village} ${bank} branch directly. Never ask strangers for help at an ATM and never share your PIN.`,
      speechText: `${name} garu, for passbook printing or card help for your ${bank} account ending in ${spokenLast4}, visit your branch directly. Never ask strangers for help at an A T M, and never share your PIN.`,
    };
  }

  // Default warm personalized response
  if (lang === 'te') {
    return {
      question,
      isFraud: false,
      answer: `${name} గారు, మీ ${bankTe} ${accountTypeTe} (...${last4}) గురించి నేను సహాయం చేయగలను. నన్ను ఇలా అడగండి: "బ్యాలెన్స్ తనిఖీ", "పీఎం కిసాన్ డబ్బులు", "${getsPension ? 'పెన్షన్ డబ్బులు' : 'రుణ పత్రాలు'}", లేదా అనుమానాస్పద సందేశం గురించి చూడండి. గుర్తుంచుకోండి — ఓటీపీ ఎవరికీ చెప్పకండి!`,
      speechText: `${name} గారు, మీ ${spokenBankTe} అకౌంట్ చివరి నంబర్లు ${spokenLast4} గురించి, నేను మీకు సహాయం చేయగలను. బ్యాలెన్స్ చెక్, పీ ఎం కిసాన్, ${getsPension ? 'పెన్షన్' : 'లోన్ డాక్యుమెంట్స్'}, లేదా అనుమానం ఉన్న మెసేజ్ గురించి నన్ను అడగండి.`,
    };
  }

  return {
    question,
    isFraud: false,
    answer: `${name} garu, I am here to help with your ${bank} ${accountType} account (...${last4}). You can ask me about "Balance check", "PM Kisan money", "${getsPension ? 'Pension money' : 'Loan documents'}", or read out any suspicious SMS to check if it is fraud. Remember: never share your OTP!`,
    speechText: `${name} garu, I can help with your ${bank} account ending in ${spokenLast4}. You can ask me about balance check, P M Kisan money, ${getsPension ? 'pension money' : 'loan documents'}, or any suspicious message. Remember, never share your O T P.`,
  };
}

interface BackendAskResponse {
  question?: string;
  answer?: string;
  is_fraud?: boolean;
  audio?: string | null;
}

export async function askBankDost(
  question: string,
  lang: Language,
  profile: UserProfile | null
): Promise<AnswerResult> {
  const cleanQuestion = question.trim();
  const frontendFraudFlag = detectFraud(cleanQuestion);

  // Call external backend API GET http://localhost:8000/ask?q=<question>&lang=<te or en>
  // Uses a fast timeout so the app feels instant even when that server is offline.
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 1400);
    const url = `http://localhost:8000/ask?q=${encodeURIComponent(cleanQuestion)}&lang=${encodeURIComponent(lang)}`;
    const response = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeoutId);

    if (response.ok) {
      const data = (await response.json()) as BackendAskResponse;
      if (data && typeof data.answer === 'string' && data.answer.trim().length > 0) {
        const isFraud = Boolean(data.is_fraud) || frontendFraudFlag;
        const bank = getSafeBank(profile);
        const bankTe = BANK_DISPLAY_TE[bank];
        const last4 = getSafeLast4(profile);

        return {
          question: data.question || cleanQuestion,
          answer:
            isFraud && !data.answer.toLowerCase().includes(last4)
              ? `${data.answer}\n\n${
                  lang === 'te'
                    ? `మీ ${bankTe} ఖాతా (...${last4}) సురక్షితంగా ఉంది. ఓటీపీ ఎవరికీ చెప్పకండి.`
                    : `Your ${bank} account ...${last4} is safe. Never share OTP.`
                }`
              : data.answer,
          speechText: data.answer,
          isFraud,
          audioUrl: data.audio || null,
          warningTitle: isFraud
            ? lang === 'te'
              ? 'మోసం! జాగ్రత్త. ఓటీపీ ఎవరికీ చెప్పకండి.'
              : 'FRAUD ALERT! Be Careful. Never share OTP.'
            : undefined,
        };
      }
    }
  } catch {
    // Backend unavailable — seamlessly fall back to personalized smart demo answers
  }

  // Gentle brief pause so the friendly "thinking..." state feels natural
  await new Promise((resolve) => window.setTimeout(resolve, 420));

  return buildSmartDemoAnswer(cleanQuestion, lang, profile);
}

// =============================================================================
// Studio-Clear Voice Playback Engine (Server Gemini TTS + Smart Browser Fallback)
// =============================================================================

let activeAudio: HTMLAudioElement | null = null;
let activeFetchAbort: AbortController | null = null;
let playbackRequestId = 0;

// Client-side cache of generated WAV blob URLs for instant "Listen Again" replay
const MAX_CLIENT_AUDIO_CACHE = 30;
const clientAudioCache = new Map<string, string>();

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function getCachedBlobUrl(key: string): string | undefined {
  return clientAudioCache.get(key);
}

function saveCachedBlobUrl(key: string, url: string): void {
  if (clientAudioCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientAudioCache.get(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      clientAudioCache.delete(oldestKey);
    }
  }
  clientAudioCache.set(key, url);
}

export interface VoiceCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopVoicePlayback(): void {
  playbackRequestId += 1;

  if (activeFetchAbort) {
    try {
      activeFetchAbort.abort();
    } catch {
      // ignore
    }
    activeFetchAbort = null;
  }

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function playAnswerVoice(
  result: AnswerResult,
  lang: Language,
  callbacks: VoiceCallbacks = {}
): void {
  stopVoicePlayback();
  const myRequestId = playbackRequestId;
  const { onLoading, onStart, onEnd } = callbacks;

  const cleanText = result.speechText
    .replace(/[•]+/g, ', ')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    onEnd?.();
    return;
  }

  // 1. If external backend returned an explicit audio URL, play it directly
  if (result.audioUrl && typeof Audio !== 'undefined') {
    playAudioSource(
      result.audioUrl,
      myRequestId,
      onStart,
      onEnd,
      () => {
        void playStudioOrFallback(cleanText, result.answer, lang, result.isFraud, myRequestId, callbacks);
      }
    );
    return;
  }

  // 2. Otherwise use studio-clear server-side Gemini TTS (with instant replay cache)
  void playStudioOrFallback(cleanText, result.answer, lang, result.isFraud, myRequestId, callbacks);
}

function playAudioSource(
  src: string,
  requestId: number,
  onStart?: () => void,
  onEnd?: () => void,
  onErrorFallback?: () => void
): void {
  if (requestId !== playbackRequestId) return;
  try {
    const audio = new Audio(src);
    audio.preload = 'auto';
    activeAudio = audio;

    audio.onplay = () => {
      if (requestId === playbackRequestId) onStart?.();
    };
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      if (requestId === playbackRequestId) onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      if (requestId === playbackRequestId) {
        if (onErrorFallback) onErrorFallback();
        else onEnd?.();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (activeAudio === audio) activeAudio = null;
        if (requestId === playbackRequestId) {
          if (onErrorFallback) onErrorFallback();
          else onEnd?.();
        }
      });
    }
  } catch {
    if (onErrorFallback) onErrorFallback();
    else onEnd?.();
  }
}

async function playStudioOrFallback(
  speechText: string,
  fallbackDisplayText: string,
  lang: Language,
  isFraud: boolean,
  requestId: number,
  callbacks: VoiceCallbacks
): Promise<void> {
  const { onLoading, onStart, onEnd } = callbacks;
  const cacheKey = `${lang}:${isFraud ? 'fraud' : 'normal'}:${speechText}`;

  // Instant replay if already synthesized on this device
  const cachedUrl = getCachedBlobUrl(cacheKey);
  if (cachedUrl) {
    playAudioSource(cachedUrl, requestId, onStart, onEnd, () => {
      void speakWithEnhancedBrowserVoice(
        speechText,
        fallbackDisplayText,
        lang,
        requestId,
        onStart,
        onEnd
      );
    });
    return;
  }

  onLoading?.();

  const controller = new AbortController();
  activeFetchAbort = controller;

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: speechText, lang, isFraud }),
      signal: controller.signal,
    });

    if (activeFetchAbort === controller) activeFetchAbort = null;
    if (requestId !== playbackRequestId) return;

    if (response.ok) {
      const data = (await response.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (data?.audioBase64) {
        const blobUrl = base64ToBlobUrl(
          data.audioBase64,
          data.mimeType || 'audio/wav'
        );
        saveCachedBlobUrl(cacheKey, blobUrl);
        playAudioSource(blobUrl, requestId, onStart, onEnd, () => {
          void speakWithEnhancedBrowserVoice(
            speechText,
            fallbackDisplayText,
            lang,
            requestId,
            onStart,
            onEnd
          );
        });
        return;
      }
    }
  } catch {
    if (activeFetchAbort === controller) activeFetchAbort = null;
    if (requestId !== playbackRequestId) return;
  }

  // Smooth fallback to enhanced browser SpeechSynthesis if server TTS is unreachable
  void speakWithEnhancedBrowserVoice(
    speechText,
    fallbackDisplayText,
    lang,
    requestId,
    onStart,
    onEnd
  );
}

function getVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const immediate = synth.getVoices();
    if (immediate && immediate.length > 0) {
      resolve(immediate);
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve(synth.getVoices());
    };

    synth.addEventListener('voiceschanged', done, { once: true });
    window.setTimeout(done, 450);
  });
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language
): SpeechSynthesisVoice | null {
  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const code = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    if (lang === 'te') {
      if (code === 'te-in') score += 100;
      else if (code.startsWith('te')) score += 90;
      else return -1;
    } else {
      if (code === 'en-in') score += 100;
      else if (code.startsWith('en-gb')) score += 60;
      else if (code.startsWith('en')) score += 50;
      else return -1;
    }

    if (name.includes('natural')) score += 45;
    if (name.includes('neural')) score += 40;
    if (name.includes('online')) score += 25;
    if (name.includes('google')) score += 30;
    if (name.includes('veena') || name.includes('rishi') || name.includes('heera')) score += 25;
    if (name.includes('microsoft')) score += 20;
    if (name.includes('compact') || name.includes('espeak')) score -= 40;

    return score;
  };

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const s = scoreVoice(voice);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best;
}

function splitIntoReadableChunks(text: string): string[] {
  const rawParts = text.match(/[^.!?]+[.!?]*/g) || [text];
  const chunks: string[] = [];
  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.length <= 150) {
      chunks.push(trimmed);
    } else {
      const subParts = trimmed.split(/,\s*/);
      let buffer = '';
      for (const sub of subParts) {
        if ((buffer + ' ' + sub).trim().length <= 140) {
          buffer = buffer ? `${buffer}, ${sub}` : sub;
        } else {
          if (buffer) chunks.push(buffer);
          buffer = sub;
        }
      }
      if (buffer) chunks.push(buffer);
    }
  }
  return chunks.length > 0 ? chunks : [text];
}

async function speakWithEnhancedBrowserVoice(
  speechText: string,
  fallbackDisplayText: string,
  lang: Language,
  requestId: number,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = await getVoicesAsync();
    if (requestId !== playbackRequestId) return;

    const chosenVoice =
      lang === 'te'
        ? pickBestVoice(voices, 'te') || pickBestVoice(voices, 'en')
        : pickBestVoice(voices, 'en');

    const isTeluguVoiceSelected = Boolean(
      chosenVoice && chosenVoice.lang.toLowerCase().startsWith('te')
    );

    const textToSpeak =
      lang === 'te' && !isTeluguVoiceSelected
        ? fallbackDisplayText.replace(/[•\n]+/g, '. ')
        : speechText;

    const chunks = splitIntoReadableChunks(textToSpeak);
    let idx = 0;

    onStart?.();

    const speakNext = () => {
      if (requestId !== playbackRequestId) return;
      if (idx >= chunks.length) {
        onEnd?.();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[idx]);
      idx += 1;
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = lang === 'te' ? 'te-IN' : 'en-IN';
      }

      utterance.onend = () => {
        if (requestId !== playbackRequestId) return;
        window.setTimeout(speakNext, 140);
      };
      utterance.onerror = () => {
        if (requestId === playbackRequestId) onEnd?.();
      };

      synth.speak(utterance);
    };

    speakNext();
  } catch {
    onEnd?.();
  }
}
