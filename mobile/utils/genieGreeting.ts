// Build the wake reply for Genie: greeting by time of day, the user's profile
// name, the role they logged in with, and a question about what help they need.

type Lang = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'ml';

const TIME_WORDS: Record<Lang, [string, string, string]> = {
  en: ['Good morning', 'Good afternoon', 'Good evening'],
  hi: ['सुप्रभात', 'नमस्कार', 'शुभ संध्या'],
  ta: ['காலை வணக்கம்', 'மதிய வணக்கம்', 'மாலை வணக்கம்'],
  te: ['శుభోదయం', 'శుభ మధ్యాహ్నం', 'శుభ సాయంత్రం'],
  bn: ['শুভ সকাল', 'শুভ অপরাহ্ণ', 'শুভ সন্ধ্যা'],
  ml: ['സുപ്രഭാതം', 'ശുഭ മധ്യാഹ്നം', 'ശുഭ സായാഹ്നം'],
};

const ROLE_WORDS: Record<Lang, { seller: string; buyer: string }> = {
  en: { seller: 'seller', buyer: 'buyer' },
  hi: { seller: 'विक्रेता', buyer: 'खरीदार' },
  ta: { seller: 'விற்பனையாளர்', buyer: 'வாங்குபவர்' },
  te: { seller: 'విక్రేత', buyer: 'కొనుగోలుదారు' },
  bn: { seller: 'বিক্রেতা', buyer: 'ক্রেতা' },
  ml: { seller: 'വിൽപ്പനക്കാരൻ', buyer: 'വാങ്ങുന്നയാൾ' },
};

const WAKE_QUESTIONS: Record<Lang, string> = {
  en: 'What help do you want?',
  hi: 'आपको क्या मदद चाहिए?',
  ta: 'உங்களுக்கு என்ன உதவி வேண்டும்?',
  te: 'మీకు ఏ సహాయం కావాలి?',
  bn: 'আপনার কী সাহায্য দরকার?',
  ml: 'നിങ്ങൾക്ക് എന്ത് സഹായം വേണം?',
};

function asLang(lang: string): Lang {
  return lang in WAKE_QUESTIONS ? (lang as Lang) : 'en';
}

export function buildWakeReply(langCode: string, name: string, role: 'seller' | 'buyer') {
  const lang = asLang(langCode);
  const hour = new Date().getHours();
  const slot = hour < 12 ? 0 : hour < 17 ? 1 : 2;
  const greet = TIME_WORDS[lang][slot];
  const clean = (name || '').trim();
  const roleWord = ROLE_WORDS[lang][role] || ROLE_WORDS[lang].seller;
  const question = WAKE_QUESTIONS[lang];
  if (lang === 'hi' || lang === 'bn') {
    const lead = clean ? `${greet}, ${clean}।` : `${greet}।`;
    return lang === 'hi'
      ? `${lead} आप ${roleWord} के रूप में लॉग इन हैं। ${question}`
      : `${lead} আপনি ${roleWord} হিসেবে লগ ইন করেছেন। ${question}`;
  }
  const lead = clean ? `${greet}, ${clean}.` : `${greet}.`;
  if (lang === 'ta') return `${lead} நீங்கள் ${roleWord} ஆக உள்நுழைந்துள்ளீர்கள். ${question}`;
  if (lang === 'te') return `${lead} మీరు ${roleWord}గా లాగిన్ అయ్యారు. ${question}`;
  if (lang === 'ml') return `${lead} നിങ്ങൾ ${roleWord} ആയി ലോഗിൻ ചെയ്തിരിക്കുന്നു. ${question}`;
  return `${lead} You are logged in as a ${roleWord}. ${question}`;
}
