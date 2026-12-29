import { AccountType, BankName, Language } from '../types/bankDost';

export interface CopySet {
  // Splash
  tagline: string;
  splashSub: string;
  splashLockNote: string;

  // Language screen
  chooseLangScript: string;
  chooseLangSub: string;
  teluguCardDesc: string;
  englishCardDesc: string;

  // Login screen
  loginHeadingScript: string;
  loginHeading: string;
  loginSub: string;
  loginNoPasswordNote: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  mobileError: string;
  sendOtpBtn: string;
  otpHeadingScript: string;
  otpHeading: string;
  otpSentTo: string;
  demoOtpHint: string;
  wrongOtp: string;
  otpSuccess: string;
  resendOtp: string;
  resendTimer: string;
  verifyBtn: string;
  changeNumber: string;

  // Bank Details screen
  detailsHeadingScript: string;
  detailsHeading: string;
  detailsSafetyNote: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  bankNameLabel: string;
  accountTypeLabel: string;
  last4Label: string;
  last4Placeholder: string;
  last4Note: string;
  villageLabel: string;
  villagePlaceholder: string;
  pmKisanLabel: string;
  pensionLabel: string;
  yes: string;
  no: string;
  saveDetailsBtn: string;
  detailsErrorName: string;
  detailsErrorLast4: string;
  detailsErrorVillage: string;
  cancelEdit: string;

  // Home screen
  greeting: (name: string, bank: string) => string;
  accountSummaryLine: (bank: string, accountType: string, last4: string) => string;
  editDetailsAria: string;
  logoutAria: string;
  micIdle: string;
  micListening: string;
  micSpeaking: string;
  micNotSupported: string;
  micDenied: string;
  heardLabel: string;

  // Demo cards
  quickHelpHeading: string;
  cardPmKisan: string;
  cardPmKisanQuery: string;
  cardBalance: string;
  cardBalanceQuery: string;
  cardLoan: string;
  cardLoanQuery: string;
  cardPension: string;
  cardPensionQuery: string;
  cardFraud: string;
  cardFraudQuery: string;

  // Text input
  inputPlaceholder: string;
  askBtn: string;
  emptyQuestionHint: string;

  // Loading & Answer
  thinkingText: string;
  youAskedLabel: string;
  answerLabel: string;
  fraudHeading: string;
  fraudSubHeading: string;
  fraudChecklist: string[];
  listenAgain: string;
  stopVoice: string;
  playingVoice: string;
  preparingVoice: string;

  // Bottom Navigation
  navVoice: string;
  navSchemes: string;
  navDashboard: string;

  // Schemes Screen
  schemesHeading: string;
  schemesSub: (bank: string) => string;
  yourBankProvides: string;
  forFarmers: string;
  forStudents: string;
  forPoorFamilies: string;
  filterAll: string;
  filterFarmers: string;
  filterStudents: string;
  filterFamilies: string;
  filterSeniors: string;
  providerGovt: string;
  whoCanApply: string;
  documentsNeeded: string;
  howToApply: string;
  listenShort: string;
  loadingShort: string;
  askThisBtn: string;

  // Dashboard Screen
  dashboardHeading: string;
  dashboardSub: string;
  editShort: string;
  villageLabelShort: string;
  pmKisanStatusLabel: string;
  pensionStatusLabel: string;
  statActiveBenefits: string;
  statQuestionsAsked: string;
  helpfulNumbersTitle: string;
  missedCallBalanceLabel: string;
  tollFreeLabel: string;
  fraudHelplineLabel: string;
  viewAllSchemesBtn: (bank: string) => string;
  recentQuestionsHeading: string;
  clearHistoryBtn: string;
  noQuestionsYet: string;
  fraudTagShort: string;
  askAgainBtn: string;
  retryFriendly: (name: string) => string;

  // Trust strip
  trustStrip: string;
  safetyBannerShort: string;
}

const TE_COPY: CopySet = {
  tagline: 'మీ వాయిస్ బ్యాంకింగ్ స్నేహితుడు',
  splashSub: 'సులభం · సురక్షితం · తెలుగు & ఆంగ్లం',
  splashLockNote: '🔒 ఓటీపీ ఎవరికీ చెప్పకండి',

  chooseLangScript: 'భాష ఎంచుకోండి',
  chooseLangSub: 'మీరు మాట్లాడే భాషను ఎంచుకోండి',
  teluguCardDesc: 'నేను తెలుగులో మాట్లాడతాను',
  englishCardDesc: 'I will speak in English',

  loginHeadingScript: 'బ్యాంక్ దోస్త్‌కు స్వాగతం',
  loginHeading: 'మీ మొబైల్ నంబర్ ఇవ్వండి',
  loginSub: 'సురక్షితంగా ప్రారంభించడానికి మీ 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.',
  loginNoPasswordNote: 'పాస్‌వర్డ్ అవసరం లేదు. ఈ డెమోకు కేవలం ఒకేసారి వచ్చే కోడ్ మాత్రమే.',
  mobileLabel: 'మొబైల్ నంబర్',
  mobilePlaceholder: '98765 43210',
  mobileError: 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి.',
  sendOtpBtn: 'ఓటీపీ పంపండి',
  otpHeadingScript: 'ఓటీపీ నిర్ధారించండి',
  otpHeading: '4 అంకెల ఓటీపీ ఇవ్వండి',
  otpSentTo: 'ఓటీపీ పంపబడింది:',
  demoOtpHint: 'డెమో ఓటీపీ: 1234',
  wrongOtp: 'తప్పు ఓటీపీ! మళ్లీ ప్రయత్నించండి. (డెమో: 1234)',
  otpSuccess: 'నిర్ధారించబడింది! బ్యాంక్ దోస్త్ తెరుస్తోంది...',
  resendOtp: 'మళ్లీ ఓటీపీ పంపండి',
  resendTimer: 'సెకన్లలో మళ్లీ పంపవచ్చు',
  verifyBtn: 'నిర్ధారించండి',
  changeNumber: 'మొబైల్ నంబర్ మార్చండి',

  detailsHeadingScript: 'బ్యాంక్ వివరాలు',
  detailsHeading: 'మీ బ్యాంక్ వివరాలు ఇవ్వండి',
  detailsSafetyNote: 'మీ పిన్ లేదా పాస్‌వర్డ్ ఇక్కడ ఇవ్వకండి. బ్యాంక్ దోస్త్ ఎప్పుడూ అడగదు.',
  fullNameLabel: 'మీ పూర్తి పేరు',
  fullNamePlaceholder: 'ఉదాహరణకు: లక్ష్మీ దేవి',
  bankNameLabel: 'బ్యాంక్ పేరు',
  accountTypeLabel: 'ఖాతా రకం',
  last4Label: 'ఖాతా సంఖ్య చివరి 4 అంకెలు',
  last4Placeholder: '1234',
  last4Note: 'చివరి 4 అంకెలు మాత్రమే — పూర్తి ఖాతా సంఖ్య వద్దు.',
  villageLabel: 'ఊరు / పట్టణం పేరు',
  villagePlaceholder: 'ఉదాహరణకు: గుంటూరు / నల్గొండ',
  pmKisanLabel: 'మీకు పీఎం కిసాన్ డబ్బులు వస్తున్నాయా?',
  pensionLabel: 'మీకు పెన్షన్ వస్తుందా?',
  yes: 'అవును',
  no: 'లేదు',
  saveDetailsBtn: 'వివరాలు దాచండి',
  detailsErrorName: 'దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.',
  detailsErrorLast4: 'చివరి 4 అంకెలు సరిగ్గా నమోదు చేయండి.',
  detailsErrorVillage: 'దయచేసి మీ ఊరు లేదా పట్టణం పేరు నమోదు చేయండి.',
  cancelEdit: 'వెనక్కి వెళ్లండి',

  greeting: (name, bank) => `నమస్తే ${name} గారు, మీ ${bank} ఖాతా గురించి ఏం తెలుసుకోవాలి?`,
  accountSummaryLine: (bank, accountType, last4) => `${bank} · ${accountType} · ...${last4}`,
  editDetailsAria: 'వివరాలు మార్చండి',
  logoutAria: 'లాగ్ అవుట్',
  micIdle: 'మాట్లాడడానికి నొక్కండి',
  micListening: 'వింటున్నాను... మాట్లాడండి',
  micSpeaking: 'బ్యాంక్ దోస్త్ చెబుతోంది...',
  micNotSupported: 'ఈ బ్రౌజర్‌లో మైక్ పని చేయడం లేదు. కింద టైప్ చేసి అడగండి.',
  micDenied: 'దయచేసి మైక్ అనుమతి ఇవ్వండి, లేదా కింద టైప్ చేసి అడగండి.',
  heardLabel: 'మీరు అన్నది:',

  quickHelpHeading: 'త్వరగా తెలుసుకోండి',
  cardPmKisan: 'పీఎం కిసాన్ డబ్బులు',
  cardPmKisanQuery: 'నా పీఎం కిసాన్ డబ్బులు ఎప్పుడు వస్తాయి?',
  cardBalance: 'బ్యాలెన్స్ తనిఖీ',
  cardBalanceQuery: 'నా బ్యాంక్ బ్యాలెన్స్ ఎలా చూడాలి?',
  cardLoan: 'రుణ పత్రాలు',
  cardLoanQuery: 'బ్యాంక్ లోన్ కోసం ఏ పత్రాలు కావాలి?',
  cardPension: 'పెన్షన్ డబ్బులు',
  cardPensionQuery: 'నా పెన్షన్ డబ్బులు ఎప్పుడు వస్తాయి?',
  cardFraud: 'మోసపూరిత సందేశం డెమో',
  cardFraudQuery: 'మీ ఖాతా బ్లాక్ అయ్యింది, కేవైసీ లింక్ కోసం ఓటీపీ చెప్పండి',

  inputPlaceholder: 'ఇక్కడ టైప్ చేయండి... (ఉదా: బ్యాలెన్స్ చూడాలి)',
  askBtn: 'బ్యాంక్ దోస్త్‌ను అడగండి',
  emptyQuestionHint: 'మైక్ నొక్కి మాట్లాడండి, లేదా ఒక ప్రశ్న టైప్ చేయండి.',

  thinkingText: 'బ్యాంక్ దోస్త్ ఆలోచిస్తోంది...',
  youAskedLabel: 'మీ ప్రశ్న',
  answerLabel: 'బ్యాంక్ దోస్త్ సమాధానం',
  fraudHeading: 'మోసం! జాగ్రత్త.',
  fraudSubHeading: 'ఓటీపీ ఎవరికీ చెప్పకండి.',
  fraudChecklist: [
    'బ్యాంక్ ఎప్పుడూ ఫోన్‌లో ఓటీపీ, పిన్ లేదా పాస్‌వర్డ్ అడగదు.',
    'తెలియని సందేశాలలోని లింక్‌లను ఎప్పుడూ నొక్కకండి.',
    'అనుమానం ఉంటే వెంటనే 1930 కు ఫోన్ చేయండి (సైబర్ నేర సహాయం).',
  ],
  listenAgain: 'మళ్లీ వినండి',
  stopVoice: 'ఆపండి',
  playingVoice: 'వినిపిస్తోంది...',
  preparingVoice: 'స్పష్టమైన స్వరం సిద్ధమవుతోంది...',

  navVoice: 'వాయిస్',
  navSchemes: 'పథకాలు',
  navDashboard: 'నా వివరాలు',

  schemesHeading: 'బ్యాంక్ & ప్రభుత్వ పథకాలు',
  schemesSub: (bank) => `రైతులు, విద్యార్థులు, పేద కుటుంబాల కోసం ${bank} మరియు ప్రభుత్వ సహాయాలు.`,
  yourBankProvides: 'మీ బ్యాంక్ అందించే ముఖ్య సేవలు',
  forFarmers: 'రైతుల కోసం',
  forStudents: 'విద్యార్థుల కోసం',
  forPoorFamilies: 'పేద కుటుంబాల కోసం',
  filterAll: 'అన్నీ',
  filterFarmers: 'రైతులు',
  filterStudents: 'విద్యార్థులు',
  filterFamilies: 'కుటుంబాలు',
  filterSeniors: 'వృద్ధులు & మహిళలు',
  providerGovt: 'ప్రభుత్వ పథకం',
  whoCanApply: 'ఎవరికి అర్హత?',
  documentsNeeded: 'కావలసిన పత్రాలు',
  howToApply: 'సురక్షితంగా ఎలా దరఖాస్తు చేయాలి',
  listenShort: 'వినండి',
  loadingShort: 'ఆగండి...',
  askThisBtn: 'వాయిస్‌లో అడగండి',

  dashboardHeading: 'నా డాష్‌బోర్డ్',
  dashboardSub: 'మీ వివరాలు మరియు అడిగిన ప్రశ్నలు',
  editShort: 'మార్చండి',
  villageLabelShort: 'ఊరు / పట్టణం',
  pmKisanStatusLabel: 'పీఎం కిసాన్',
  pensionStatusLabel: 'పెన్షన్',
  statActiveBenefits: 'చురుకైన పథకాలు',
  statQuestionsAsked: 'అడిగిన ప్రశ్నలు',
  helpfulNumbersTitle: 'ముఖ్య నంబర్లు',
  missedCallBalanceLabel: 'బ్యాలెన్స్ మిస్డ్ కాల్',
  tollFreeLabel: 'బ్యాంక్ టోల్-ఫ్రీ',
  fraudHelplineLabel: 'మోసం సహాయం (సైబర్)',
  viewAllSchemesBtn: (bank) => `${bank} & ప్రభుత్వ పథకాలు చూడండి`,
  recentQuestionsHeading: 'మీరు అడిగిన ప్రశ్నలు',
  clearHistoryBtn: 'తొలగించండి',
  noQuestionsYet: 'ఇంకా ఏ ప్రశ్నా అడగలేదు. వాయిస్ విభాగంలో మైక్ నొక్కి మాట్లాడండి!',
  fraudTagShort: 'మోసం హెచ్చరిక',
  askAgainBtn: 'మళ్లీ అడగండి',
  retryFriendly: (name) => `క్షమించండి ${name} గారు, దయచేసి మళ్లీ ప్రయత్నించండి.`,

  trustStrip: '🔒 ఓటీపీ ఎవరికీ చెప్పకండి • సురక్షిత బ్యాంకింగ్ • బ్యాంక్ దోస్త్',
  safetyBannerShort: 'పిన్ / ఓటీపీ ఎప్పుడూ పంచుకోకండి',
};

const EN_COPY: CopySet = {
  tagline: 'Your Trusted Voice Banking Friend',
  splashSub: 'Simple · Safe · Telugu & English',
  splashLockNote: '🔒 Never share your OTP with anyone',

  chooseLangScript: 'Choose Language',
  chooseLangSub: 'Select the language you want to speak',
  teluguCardDesc: 'నేను తెలుగులో మాట్లాడతాను',
  englishCardDesc: 'I will speak in English',

  loginHeadingScript: 'Welcome to Bank Dost',
  loginHeading: 'Enter Your Mobile Number',
  loginSub: 'Enter your 10-digit mobile number to start safely.',
  loginNoPasswordNote: 'No password needed. Safe one-time code for this demo.',
  mobileLabel: 'Mobile Number',
  mobilePlaceholder: '98765 43210',
  mobileError: 'Please enter a valid 10-digit mobile number.',
  sendOtpBtn: 'Send OTP',
  otpHeadingScript: 'Verify OTP',
  otpHeading: 'Enter the 4-Digit Code',
  otpSentTo: 'We sent a demo code to',
  demoOtpHint: 'Demo OTP: 1234',
  wrongOtp: 'Wrong OTP. Please try again. (Demo: 1234)',
  otpSuccess: 'Verified! Opening Bank Dost...',
  resendOtp: 'Resend OTP',
  resendTimer: 'sec to resend',
  verifyBtn: 'Verify Code',
  changeNumber: 'Change mobile number',

  detailsHeadingScript: 'Account Setup',
  detailsHeading: 'Your Bank Details',
  detailsSafetyNote: 'Do not enter your PIN or Password here. Bank Dost will never ask.',
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'Example: Lakshmi Devi',
  bankNameLabel: 'Bank Name',
  accountTypeLabel: 'Account Type',
  last4Label: 'Last 4 Digits of Account Number',
  last4Placeholder: '1234',
  last4Note: 'Only the last 4 digits — never your full account number.',
  villageLabel: 'Village / Town',
  villagePlaceholder: 'Example: Guntur / Warangal',
  pmKisanLabel: 'Do you get PM Kisan?',
  pensionLabel: 'Do you get Pension?',
  yes: 'Yes',
  no: 'No',
  saveDetailsBtn: 'Save Details',
  detailsErrorName: 'Please enter your full name.',
  detailsErrorLast4: 'Please enter exactly 4 digits.',
  detailsErrorVillage: 'Please enter your village or town name.',
  cancelEdit: 'Go Back',

  greeting: (name, bank) =>
    `Namaste ${name} garu, what do you want to know about your ${bank} account?`,
  accountSummaryLine: (bank, accountType, last4) => `${bank} · ${accountType} · ...${last4}`,
  editDetailsAria: 'Edit Details',
  logoutAria: 'Logout',
  micIdle: 'Tap to Speak',
  micListening: 'Listening... speak now',
  micSpeaking: 'Bank Dost is speaking...',
  micNotSupported: 'Voice mic is not supported in this browser. Please type below.',
  micDenied: 'Please allow mic access, or type your question below.',
  heardLabel: 'You said:',

  quickHelpHeading: 'Quick Questions',
  cardPmKisan: 'PM Kisan Money',
  cardPmKisanQuery: 'When will my PM Kisan money come?',
  cardBalance: 'Balance Check',
  cardBalanceQuery: 'How do I check my bank balance?',
  cardLoan: 'Loan Documents',
  cardLoanQuery: 'What documents are needed for a bank loan?',
  cardPension: 'Pension Money',
  cardPensionQuery: 'When will my pension money come?',
  cardFraud: 'Fraud SMS Demo',
  cardFraudQuery: 'Your account is blocked, share OTP to verify KYC link',

  inputPlaceholder: 'Type your question... (e.g. Check balance)',
  askBtn: 'Ask Bank Dost',
  emptyQuestionHint: 'Tap the mic to speak, or type a question.',

  thinkingText: 'Bank Dost is thinking...',
  youAskedLabel: 'You asked',
  answerLabel: 'Bank Dost Answer',
  fraudHeading: 'FRAUD ALERT! Be Careful.',
  fraudSubHeading: 'Never share your OTP with anyone.',
  fraudChecklist: [
    'Your bank will never ask for OTP, PIN, or Password on a call.',
    'Do not click links sent in scary SMS messages.',
    'If you suspect fraud, call 1930 (National Cyber Crime Helpline).',
  ],
  listenAgain: 'Listen Again',
  stopVoice: 'Stop',
  playingVoice: 'Speaking...',
  preparingVoice: 'Preparing clear voice...',

  navVoice: 'Voice',
  navSchemes: 'Schemes',
  navDashboard: 'Dashboard',

  schemesHeading: 'Bank & Govt Schemes',
  schemesSub: (bank) => `${bank} & government support for farmers, students, and families.`,
  yourBankProvides: 'Key services from your bank',
  forFarmers: 'For Farmers',
  forStudents: 'For Students',
  forPoorFamilies: 'For Families & Poor',
  filterAll: 'All',
  filterFarmers: 'Farmers',
  filterStudents: 'Students',
  filterFamilies: 'Families',
  filterSeniors: 'Seniors & Women',
  providerGovt: 'Govt Scheme',
  whoCanApply: 'Who Can Apply',
  documentsNeeded: 'Documents Needed',
  howToApply: 'How to Apply Safely',
  listenShort: 'Listen',
  loadingShort: 'Loading...',
  askThisBtn: 'Ask by Voice',

  dashboardHeading: 'My Dashboard',
  dashboardSub: 'Your saved details and asked questions',
  editShort: 'Edit',
  villageLabelShort: 'Village / Town',
  pmKisanStatusLabel: 'PM Kisan',
  pensionStatusLabel: 'Pension',
  statActiveBenefits: 'Active Schemes',
  statQuestionsAsked: 'Questions Asked',
  helpfulNumbersTitle: 'Official Numbers',
  missedCallBalanceLabel: 'Balance Missed Call',
  tollFreeLabel: 'Bank Toll-Free',
  fraudHelplineLabel: 'Fraud Helpline (Cyber)',
  viewAllSchemesBtn: (bank) => `Explore ${bank} & Govt Schemes`,
  recentQuestionsHeading: 'Questions You Asked',
  clearHistoryBtn: 'Clear',
  noQuestionsYet: 'No questions asked yet. Go to Voice tab and tap the mic to ask!',
  fraudTagShort: 'Fraud Alert',
  askAgainBtn: 'Ask Again',
  retryFriendly: (name) => `Sorry ${name} garu, please try asking again.`,

  trustStrip: '🔒 Never share your OTP • Safe Banking • Bank Dost',
  safetyBannerShort: 'Never share your PIN or OTP',
};

export function getCopy(lang: Language): CopySet {
  return lang === 'te' ? TE_COPY : EN_COPY;
}

export function getLocalizedAccountType(accountType: AccountType, lang: Language): string {
  if (lang === 'en') return accountType;
  switch (accountType) {
    case 'Savings':
      return 'పొదుపు ఖాతా';
    case 'Current':
      return 'కరెంట్ ఖాతా';
    case 'Jan Dhan':
      return 'జన్ ధన్ ఖాతా';
    case 'Pension':
      return 'పెన్షన్ ఖాతా';
  }
}

export function getLocalizedBankName(bankName: BankName, lang: Language): string {
  if (lang === 'en') return bankName;
  switch (bankName) {
    case 'SBI':
      return 'ఎస్‌బీఐ';
    case 'Canara Bank':
      return 'కెనరా బ్యాంక్';
    case 'Union Bank':
      return 'యూనియన్ బ్యాంక్';
    case 'HDFC':
      return 'హెచ్‌డీఎఫ్‌సీ';
    case 'ICICI':
      return 'ఐసీఐసీఐ';
    case 'Andhra Pradesh Grameena Bank':
      return 'ఆంధ్రప్రదేశ్ గ్రామీణ బ్యాంక్';
    case 'Other':
      return 'ఇతర బ్యాంక్';
  }
}
