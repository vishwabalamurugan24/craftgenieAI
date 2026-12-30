// Text for the mobile Minion guide. Same tips and tour as the web app,
// keyed by the mobile route names.

export type TourStep = { route: string; title: string; text: string };

export type MinionUi = {
  title: string;
  placeholder: string;
  buyerPlaceholder: string;
  buyerOpening: string;
  send: string;
  thinking: string;
  startTour: string;
  nextStep: string;
  finish: string;
  endTour: string;
  tourComplete: string;
  muteVoice: string;
  enableVoice: string;
  error: string;
  wakeReply: string;
  micStart: string;
  micStop: string;
  listening: string;
  voiceError: string;
  actionSnap: string;
  actionMarket: string;
  actionOrders: string;
  open: string;
};

export const MINION_UI: Record<string, MinionUi> = {
  en: {
    title: 'Genie Guide',
    placeholder: 'Ask about selling...',
    buyerPlaceholder: 'Ask about a product...',
    buyerOpening: 'Hi! What product are you looking for? Tap a product to ask about it.',
    send: 'Send',
    thinking: 'Genie is thinking...',
    startTour: '🎙 Start guided tour',
    nextStep: 'Next step',
    finish: 'Finish',
    endTour: 'End tour',
    tourComplete: 'Tour complete! You are ready to sell. Ask me anything.',
    muteVoice: 'Mute voice',
    enableVoice: 'Enable voice',
    error: 'Hmm, I could not answer. Try again.',
    wakeReply: 'Yes, I am here. What doubt do you have?',
    micStart: 'Speak to Genie',
    micStop: 'Stop listening',
    listening: 'Listening... tap the mic to stop',
    voiceError: 'Could not hear you. Try again.',
    actionSnap: 'Opening New Product. Take a photo of your craft.',
    actionMarket: 'Opening the Craft Store.',
    actionOrders: 'Opening your orders.',
    open: 'Open Genie Guide',
  },
  hi: {
    title: 'जिनी गाइड',
    placeholder: 'बेचने के बारे में पूछें...',
    buyerPlaceholder: 'उत्पाद के बारे में पूछें...',
    buyerOpening: 'नमस्ते! आप कौन सा उत्पाद ढूंढ रहे हैं? किसी उत्पाद के बारे में पूछने के लिए उस पर टैप करें।',
    send: 'भेजें',
    thinking: 'जिनी सोच रहा है...',
    startTour: '🎙 गाइडेड टूर शुरू करें',
    nextStep: 'अगला चरण',
    finish: 'समाप्त',
    endTour: 'टूर रोकें',
    tourComplete: 'टूर पूरा हुआ! अब आप बेचने के लिए तैयार हैं। मुझसे कुछ भी पूछें।',
    muteVoice: 'आवाज़ बंद करें',
    enableVoice: 'आवाज़ चालू करें',
    error: 'माफ़ करें, मैं जवाब नहीं दे सका। फिर कोशिश करें।',
    wakeReply: 'हाँ, मैं यहाँ हूँ। आपका क्या सवाल है?',
    micStart: 'जिनी से बोलें',
    micStop: 'सुनना बंद करें',
    listening: 'सुन रहा हूँ... रोकने के लिए माइक दबाएँ',
    voiceError: 'आपकी आवाज़ नहीं सुनाई दी। फिर कोशिश करें।',
    actionSnap: 'नया उत्पाद खोल रहा हूँ। अपने शिल्प की फोटो लें।',
    actionMarket: 'क्राफ्ट स्टोर खोल रहा हूँ।',
    actionOrders: 'आपके ऑर्डर खोल रहा हूँ।',
    open: 'जिनी गाइड खोलें',
  },
  ta: {
    title: 'ஜினி வழிகாட்டி',
    placeholder: 'விற்பனை பற்றி கேளுங்கள்...',
    buyerPlaceholder: 'பொருளைப் பற்றி கேளுங்கள்...',
    buyerOpening: 'வணக்கம்! எந்தப் பொருளைத் தேடுகிறீர்கள்? ஒரு பொருளைத் தட்டி அதைப் பற்றி கேளுங்கள்.',
    send: 'அனுப்பு',
    thinking: 'ஜினி யோசிக்கிறது...',
    startTour: '🎙 வழிகாட்டி சுற்றுப்பயணம் தொடங்கு',
    nextStep: 'அடுத்த படி',
    finish: 'முடிந்தது',
    endTour: 'சுற்று முடி',
    tourComplete: 'சுற்று முடிந்தது! நீங்கள் விற்க தயார். எதுவும் கேளுங்கள்.',
    muteVoice: 'குரலை அமைதிப்படுத்து',
    enableVoice: 'குரலை இயக்கு',
    error: 'மன்னிக்கவும், என்னால் பதில் சொல்ல முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    wakeReply: 'ஆமாம், நான் இங்கே இருக்கிறேன். உங்களுக்கு என்ன சந்தேகம்?',
    micStart: 'ஜினியிடம் பேசுங்கள்',
    micStop: 'கேட்பதை நிறுத்து',
    listening: 'கேட்கிறது... நிறுத்த மைக்கை அழுத்தவும்',
    voiceError: 'உங்கள் குரல் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
    actionSnap: 'புதிய பொருள் திறக்கிறது. உங்கள் கைவினையின் புகைப்படம் எடுங்கள்.',
    actionMarket: 'கைவினைக் கடை திறக்கிறது.',
    actionOrders: 'உங்கள் ஆர்டர்கள் திறக்கிறது.',
    open: 'ஜினி வழிகாட்டியைத் திற',
  },
  te: {
    title: 'జీనీ గైడ్',
    placeholder: 'అమ్మకం గురించి అడగండి...',
    buyerPlaceholder: 'ఉత్పత్తి గురించి అడగండి...',
    buyerOpening: 'నమస్తే! మీరు ఏ ఉత్పత్తిని వెతుకుతున్నారు? ఒక ఉత్పత్తిని నొక్కి దాని గురించి అడగండి.',
    send: 'పంపు',
    thinking: 'జీనీ ఆలోచిస్తోంది...',
    startTour: '🎙 గైడెడ్ టూర్ ప్రారంభించు',
    nextStep: 'తదుపరి దశ',
    finish: 'ముగింపు',
    endTour: 'టూర్ ఆపు',
    tourComplete: 'టూర్ పూర్తయింది! మీరు అమ్మడానికి సిద్ధం. ఏదైనా అడగండి.',
    muteVoice: 'వాయిస్ ఆఫ్ చేయి',
    enableVoice: 'వాయిస్ ఆన్ చేయి',
    error: 'క్షమించండి, నేను సమాధానం చెప్పలేకపోయాను. మళ్లీ ప్రయత్నించండి.',
    wakeReply: 'అవును, నేను ఇక్కడ ఉన్నాను. మీకు ఏ సందేహం ఉంది?',
    micStart: 'జీనీతో మాట్లాడండి',
    micStop: 'వినడం ఆపు',
    listening: 'వింటోంది... ఆపడానికి మైక్ నొక్కండి',
    voiceError: 'మీ గొంతు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.',
    actionSnap: 'కొత్త ఉత్పత్తి తెరుస్తోంది. మీ కళాఖండం ఫోటో తీయండి.',
    actionMarket: 'కరకౌశల స్టోర్ తెరుస్తోంది.',
    actionOrders: 'మీ ఆర్డర్లు తెరుస్తోంది.',
    open: 'జీనీ గైడ్ తెరువు',
  },
  bn: {
    title: 'জিনি গাইড',
    placeholder: 'বিক্রি সম্পর্কে জিজ্ঞাসা করুন...',
    buyerPlaceholder: 'পণ্য সম্পর্কে জিজ্ঞাসা করুন...',
    buyerOpening: 'নমস্কার! আপনি কোন পণ্য খুঁজছেন? একটি পণ্যে ট্যাপ করে তা সম্পর্কে জিজ্ঞাসা করুন।',
    send: 'পাঠান',
    thinking: 'জিনি ভাবছে...',
    startTour: '🎙 গাইডেড ট্যুর শুরু করুন',
    nextStep: 'পরের ধাপ',
    finish: 'শেষ',
    endTour: 'ট্যুর শেষ করুন',
    tourComplete: 'ট্যুর শেষ! আপনি বিক্রি করতে প্রস্তুত। যেকোনো কিছু জিজ্ঞাসা করুন।',
    muteVoice: 'ভয়েস বন্ধ করুন',
    enableVoice: 'ভয়েস চালু করুন',
    error: 'দুঃখিত, আমি উত্তর দিতে পারিনি। আবার চেষ্টা করুন।',
    wakeReply: 'হ্যাঁ, আমি এখানে আছি। আপনার কী প্রশ্ন আছে?',
    micStart: 'জিনির সাথে বলুন',
    micStop: 'শোনা বন্ধ করুন',
    listening: 'শুনছি... থামাতে মাইকে চাপুন',
    voiceError: 'আপনার কথা শোনা যায়নি। আবার চেষ্টা করুন।',
    actionSnap: 'নতুন পণ্য খোলা হচ্ছে। আপনার কারুশিল্পের ছবি তুলুন।',
    actionMarket: 'কারুশিল্প দোকান খোলা হচ্ছে।',
    actionOrders: 'আপনার অর্ডারগুলো খোলা হচ্ছে।',
    open: 'জিনি গাইড খুলুন',
  },
  ml: {
    title: 'ജിനി ഗൈഡ്',
    placeholder: 'വിൽപ്പനയെക്കുറിച്ച് ചോദിക്കുക...',
    buyerPlaceholder: 'ഉൽപ്പന്നത്തെക്കുറിച്ച് ചോദിക്കുക...',
    buyerOpening: 'നമസ്കാരം! നിങ്ങൾ ഏത് ഉൽപ്പന്നമാണ് തിരയുന്നത്? ഒരു ഉൽപ്പന്നത്തിൽ ടാപ്പ് ചെയ്ത് അതിനെക്കുറിച്ച് ചോദിക്കുക.',
    send: 'അയയ്ക്കുക',
    thinking: 'ജിനി ആലോചിക്കുന്നു...',
    startTour: '🎙 ഗൈഡഡ് ടൂർ ആരംഭിക്കുക',
    nextStep: 'അടുത്ത ഘട്ടം',
    finish: 'പൂർത്തിയാക്കുക',
    endTour: 'ടൂർ അവസാനിപ്പിക്കുക',
    tourComplete: 'ടൂർ പൂർത്തിയായി! നിങ്ങൾ വിൽക്കാൻ തയ്യാറാണ്. എന്തും ചോദിക്കുക.',
    muteVoice: 'ശബ്ദം നിശബ്ദമാക്കുക',
    enableVoice: 'ശബ്ദം ഓണാക്കുക',
    error: 'ക്ഷമിക്കണം, എനിക്ക് ഉത്തരം നൽകാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
    wakeReply: 'അതെ, ഞാൻ ഇവിടെ ഉണ്ട്. നിങ്ങൾക്ക് എന്ത് സംശയമാണ്?',
    micStart: 'ജിനിയോട് സംസാരിക്കുക',
    micStop: 'കേൾക്കുന്നത് നിർത്തുക',
    listening: 'കേൾക്കുന്നു... നിർത്താൻ മൈക്ക് അമർത്തുക',
    voiceError: 'നിങ്ങളുടെ ശബ്ദം കേട്ടില്ല. വീണ്ടും ശ്രമിക്കുക.',
    actionSnap: 'പുതിയ ഉൽപ്പന്നം തുറക്കുന്നു. നിങ്ങളുടെ കരകൗശലത്തിന്റെ ഫോട്ടോ എടുക്കുക.',
    actionMarket: 'കരകൗശല കട തുറക്കുന്നു.',
    actionOrders: 'നിങ്ങളുടെ ഓർഡറുകൾ തുറക്കുന്നു.',
    open: 'ജിനി ഗൈഡ് തുറക്കുക',
  },
};

const TIPS: Record<string, Record<string, string>> = {
  en: {
    Home: 'Hi! Tap "New Product" to start listing your craft.',
    Snap: 'Tip: use good light and a plain background. I can clean the photo for you.',
    Speak: 'Speak about material, size and how you made it. I will write the description.',
    Price: 'Enter material cost and hours. I will suggest a fair price.',
    Review: 'Check the description and price, then publish.',
    Publish: 'Add a title and publish. Your craft goes live in the shop.',
    MyProducts: 'Tap a product to see it. These are your listings.',
    OrdersTracking: 'Here are your orders and sold crafts.',
    Marketplace: 'Browse crafts from other artisans.',
  },
  hi: {
    Home: 'नमस्ते! अपना शिल्प सूचीबद्ध करने के लिए "नया उत्पाद" टैप करें।',
    Snap: 'सुझाव: अच्छी रोशनी और सादा बैकग्राउंड रखें। मैं फोटो साफ कर दूँगा।',
    Speak: 'सामग्री, आकार और बनाने का तरीका बोलें। मैं विवरण लिख दूँगा।',
    Price: 'सामग्री लागत और घंटे दर्ज करें। मैं उचित कीमत सुझाऊँगा।',
    Review: 'विवरण और कीमत जाँचें, फिर प्रकाशित करें।',
    Publish: 'शीर्षक जोड़ें और प्रकाशित करें। आपका शिल्प दुकान में जाएगा।',
    MyProducts: 'उत्पाद टैप करके देखें। ये आपकी सूचियाँ हैं।',
    OrdersTracking: 'यहाँ आपके ऑर्डर और बिके शिल्प हैं।',
    Marketplace: 'दूसरे शिल्पकारों के शिल्प ब्राउज़ करें।',
  },
  ta: {
    Home: 'வணக்கம்! உங்கள் கைவினையை பட்டியலிட "புதிய பொருள்" என்பதை தட்டவும்.',
    Snap: 'குறிப்பு: நல்ல வெளிச்சமும் எளிய பின்னணியும் பயன்படுத்தவும். நான் புகைப்படத்தை சுத்தம் செய்கிறேன்.',
    Speak: 'பொருள், அளவு மற்றும் செய்த விதத்தை பேசவும். நான் விளக்கத்தை எழுதுகிறேன்.',
    Price: 'பொருள் செலவு மற்றும் மணி நேரத்தை உள்ளிடவும். நான் நியாயமான விலையை பரிந்துரைக்கிறேன்.',
    Review: 'விளக்கம் மற்றும் விலையை சரிபார்த்து, பின் வெளியிடவும்.',
    Publish: 'தலைப்பை சேர்த்து வெளியிடவும். உங்கள் கைவினை கடையில் வரும்.',
    MyProducts: 'ஒரு பொருளை தட்டி பார்க்கவும். இவை உங்கள் பட்டியல்கள்.',
    OrdersTracking: 'இங்கே உங்கள் ஆர்டர்கள் மற்றும் விற்ற கைவினைகள்.',
    Marketplace: 'மற்ற கைவினைஞர்களின் கைவினைகளை பார்க்கவும்.',
  },
  te: {
    Home: 'నమస్కారం! మీ కళాఖండాన్ని జాబితా చేయడానికి "కొత్త ఉత్పత్తి" నొక్కండి.',
    Snap: 'సూచన: మంచి వెలుతురు మరియు సాదా నేపథ్యం వాడండి. నేను ఫోటో శుభ్రం చేస్తాను.',
    Speak: 'పదార్థం, పరిమాణం మరియు చేసిన విధానం మాట్లాడండి. నేను వివరణ రాస్తాను.',
    Price: 'పదార్థ ఖర్చు మరియు గంటలు నమోదు చేయండి. నేను న్యాయమైన ధర సూచిస్తాను.',
    Review: 'వివరణ మరియు ధర తనిఖీ చేసి, తర్వాత ప్రచురించండి.',
    Publish: 'శీర్షిక జోడించి ప్రచురించండి. మీ కళాఖండం దుకాణంలో కనిపిస్తుంది.',
    MyProducts: 'ఉత్పత్తిని నొక్కి చూడండి. ఇవి మీ జాబితాలు.',
    OrdersTracking: 'ఇక్కడ మీ ఆర్డర్లు మరియు అమ్మిన కళాఖండాలు.',
    Marketplace: 'ఇతర కళాకారుల కళాఖండాలను బ్రౌజ్ చేయండి.',
  },
  bn: {
    Home: 'নমস্কার! আপনার কারুশিল্প তালিকাভুক্ত করতে "নতুন পণ্য" ট্যাপ করুন।',
    Snap: 'টিপ: ভালো আলো ও সরল ব্যাকগ্রাউন্ড ব্যবহার করুন। আমি ছবি পরিষ্কার করব।',
    Speak: 'উপাদান, আকার ও তৈরির পদ্ধতি বলুন। আমি বিবরণ লিখব।',
    Price: 'উপাদান খরচ ও ঘণ্টা লিখুন। আমি ন্যায্য দাম প্রস্তাব করব।',
    Review: 'বিবরণ ও দাম পরীক্ষা করে তারপর প্রকাশ করুন।',
    Publish: 'শিরোনাম যোগ করে প্রকাশ করুন। আপনার কারুশিল্প দোকানে যাবে।',
    MyProducts: 'একটি পণ্য ট্যাপ করে দেখুন। এগুলো আপনার তালিকা।',
    OrdersTracking: 'এখানে আপনার অর্ডার ও বিক্রি হওয়া কারুশিল্প।',
    Marketplace: 'অন্য কারিগরদের কারুশিল্প ব্রাউজ করুন।',
  },
  ml: {
    Home: 'നമസ്കാരം! നിങ്ങളുടെ കരകൗശലം ലിസ്റ്റ് ചെയ്യാൻ "പുതിയ ഉൽപ്പന്നം" ടാപ്പ് ചെയ്യുക.',
    Snap: 'ടിപ്പ്: നല്ല വെളിച്ചവും ലളിതമായ പശ്ചാത്തലവും ഉപയോഗിക്കുക. ഞാൻ ഫോട്ടോ ശുദ്ധമാക്കാം.',
    Speak: 'വസ്തു, വലിപ്പം, നിർമ്മാണ രീതി പറയുക. ഞാൻ വിവരണം എഴുതാം.',
    Price: 'വസ്തു ചെലവും മണിക്കൂറും നൽകുക. ഞാൻ ന്യായമായ വില നിർദ്ദേശിക്കാം.',
    Review: 'വിവരണവും വിലയും പരിശോധിച്ച് പ്രസിദ്ധീകരിക്കുക.',
    Publish: 'തലക്കെട്ട് ചേർത്ത് പ്രസിദ്ധീകരിക്കുക. നിങ്ങളുടെ കരകൗശലം കടയിലെത്തും.',
    MyProducts: 'ഒരു ഉൽപ്പന്നം ടാപ്പ് ചെയ്ത് കാണുക. ഇത് നിങ്ങളുടെ ലിസ്റ്റാണ്.',
    OrdersTracking: 'ഇവിടെ നിങ്ങളുടെ ഓർഡറുകളും വിറ്റ കരകൗശലങ്ങളും.',
    Marketplace: 'മറ്റ് കരകൗശല വിദഗ്ധരുടെ സൃഷ്ടികൾ ബ്രൗസ് ചെയ്യുക.',
  },
};

const TOUR: Record<string, TourStep[]> = {
  en: [
    { route: 'Home', title: 'Welcome', text: 'Welcome to CraftGenie! I am your Genie guide. I will walk you through selling your first craft. Tap New Product to begin.' },
    { route: 'Snap', title: 'Step 1: Snap a photo', text: 'Step one: take a photo of your craft. Use good light and a plain background. Then tap Clean Photo. I will remove the background and brighten it.' },
    { route: 'Speak', title: 'Step 2: Speak', text: 'Step two: record your voice. Tell me the material, size, and how you made it. I will turn it into a description in English and Hindi.' },
    { route: 'Price', title: 'Step 3: Price', text: 'Step three: enter material cost and hours worked. I will suggest a fair price. You can adjust it, but do not go below the suggested floor.' },
    { route: 'Review', title: 'Step 4: Review', text: 'Step four: review your description and price. Pick the description you like best. Then go to publish.' },
    { route: 'Publish', title: 'Step 5: Publish', text: 'Step five: add a title and tap Publish. Your craft goes live in the marketplace. Done!' },
  ],
  hi: [
    { route: 'Home', title: 'स्वागत', text: 'CraftGenie में स्वागत है! मैं तुम्हारा जिनी गाइड हूँ। मैं तुम्हें तुम्हारा पहला शिल्प बेचने में मदद करूँगा। शुरू करने के लिए "नया उत्पाद" टैप करो।' },
    { route: 'Snap', title: 'चरण 1: फोटो खींचें', text: 'चरण एक: अपने शिल्प की फोटो लो। अच्छी रोशनी और सादा बैकग्राउंड रखो। फिर "फोटो साफ करें" टैप करो। मैं बैकग्राउंड हटाऊँगा और चमकाऊँगा।' },
    { route: 'Speak', title: 'चरण 2: बोलें', text: 'चरण दो: अपनी आवाज़ रिकॉर्ड करो। सामग्री, आकार और बनाने का तरीका बताओ। मैं इसे अंग्रेज़ी और हिन्दी विवरण में बदलूँगा।' },
    { route: 'Price', title: 'चरण 3: कीमत', text: 'चरण तीन: सामग्री लागत और काम के घंटे दर्ज करो। मैं उचित कीमत सुझाऊँगा। तुम बदल सकते हो, लेकिन सुझाई गई न्यूनतम से नीचे मत जाओ।' },
    { route: 'Review', title: 'चरण 4: जाँचें', text: 'चरण चार: अपना विवरण और कीमत जाँचो। जो विवरण पसंद हो चुनो। फिर प्रकाशित करने जाओ।' },
    { route: 'Publish', title: 'चरण 5: प्रकाशित करें', text: 'चरण पाँच: शीर्षक जोड़ो और "प्रकाशित करें" टैप करो। तुम्हारा शिल्प बाज़ार में जाएगा। हो गया!' },
  ],
  ta: [
    { route: 'Home', title: 'வரவேற்பு', text: 'CraftGenie-க்கு வரவேற்கிறேன்! நான் உங்கள் ஜினி வழிகாட்டி. உங்கள் முதல் கைவினையை விற்க உதவுகிறேன். "புதிய பொருள்" தட்டவும்.' },
    { route: 'Snap', title: 'படி 1: புகைப்படம்', text: 'படி ஒன்று: உங்கள் கைவினையின் புகைப்படம் எடுங்கள். நல்ல வெளிச்சமும் எளிய பின்னணியும் பயன்படுத்துங்கள். பின் "புகைப்படத்தை சுத்தம் செய்" தட்டவும். நான் பின்னணியை நீக்கி பிரகாசமாக்குகிறேன்.' },
    { route: 'Speak', title: 'படி 2: பேசவும்', text: 'படி இரண்டு: உங்கள் குரலை பதிவு செய்யுங்கள். பொருள், அளவு மற்றும் செய்த விதத்தை சொல்லுங்கள். நான் அதை ஆங்கிலம் மற்றும் இந்தியில் விளக்கமாக மாற்றுகிறேன்.' },
    { route: 'Price', title: 'படி 3: விலை', text: 'படி மூன்று: பொருள் செலவு மற்றும் வேலை மணி நேரத்தை உள்ளிடுங்கள். நான் நியாயமான விலையை பரிந்துரைக்கிறேன். நீங்கள் மாற்றலாம், ஆனால் பரிந்துரைக்கப்பட்ட குறைந்தபட்சத்திற்கு கீழே போகாதீர்கள்.' },
    { route: 'Review', title: 'படி 4: மதிப்பாய்வு', text: 'படி நான்கு: உங்கள் விளக்கம் மற்றும் விலையை பாருங்கள். பிடித்த விளக்கத்தை தேர்ந்தெடுங்கள். பின் வெளியிட செல்லுங்கள்.' },
    { route: 'Publish', title: 'படி 5: வெளியிடு', text: 'படி ஐந்து: தலைப்பை சேர்த்து "வெளியிடு" தட்டவும். உங்கள் கைவினை சந்தையில் வரும். முடிந்தது!' },
  ],
  te: [
    { route: 'Home', title: 'స్వాగతం', text: 'CraftGenie కి స్వాగతం! నేను మీ జీనీ గైడ్. మీ మొదటి కళాఖండాన్ని అమ్మడంలో సహాయపడతాను. "కొత్త ఉత్పత్తి" నొక్కండి.' },
    { route: 'Snap', title: 'దశ 1: ఫోటో', text: 'దశ ఒకటి: మీ కళాఖండం ఫోటో తీయండి. మంచి వెలుతురు మరియు సాదా నేపథ్యం వాడండి. తర్వాత "ఫోటో శుభ్రం చేయి" నొక్కండి. నేను నేపథ్యం తొలగించి ప్రకాశవంతం చేస్తాను.' },
    { route: 'Speak', title: 'దశ 2: మాట్లాడండి', text: 'దశ రెండు: మీ గొంతు రికార్డ్ చేయండి. పదార్థం, పరిమాణం మరియు చేసిన విధానం చెప్పండి. నేను దాన్ని ఇంగ్లీష్ మరియు హిందీ వివరణగా మారుస్తాను.' },
    { route: 'Price', title: 'దశ 3: ధర', text: 'దశ మూడు: పదార్థ ఖర్చు మరియు పని గంటలు నమోదు చేయండి. నేను న్యాయమైన ధర సూచిస్తాను. మీరు మార్చవచ్చు, కానీ సూచించిన కనిష్టం కంటే తక్కువకు పోకండి.' },
    { route: 'Review', title: 'దశ 4: సమీక్ష', text: 'దశ నాలుగు: మీ వివరణ మరియు ధర చూడండి. మీకు నచ్చిన వివరణ ఎంచుకోండి. తర్వాత ప్రచురించడానికి వెళ్లండి.' },
    { route: 'Publish', title: 'దశ 5: ప్రచురించు', text: 'దశ ఐదు: శీర్షిక జోడించి "ప్రచురించు" నొక్కండి. మీ కళాఖండం మార్కెట్‌లో కనిపిస్తుంది. అయింది!' },
  ],
  bn: [
    { route: 'Home', title: 'স্বাগতম', text: 'CraftGenie-তে স্বাগতম! আমি আপনার জিনি গাইড। আপনার প্রথম কারুশিল্প বিক্রি করতে সাহায্য করব। "নতুন পণ্য" ট্যাপ করুন।' },
    { route: 'Snap', title: 'ধাপ ১: ছবি', text: 'ধাপ এক: আপনার কারুশিল্পের ছবি তুলুন। ভালো আলো ও সরল ব্যাকগ্রাউন্ড ব্যবহার করুন। তারপর "ছবি পরিষ্কার করুন" ট্যাপ করুন। আমি ব্যাকগ্রাউন্ড সরিয়ে উজ্জ্বল করব।' },
    { route: 'Speak', title: 'ধাপ ২: বলুন', text: 'ধাপ দুই: আপনার কণ্ঠ রেকর্ড করুন। উপাদান, আকার ও তৈরির পদ্ধতি বলুন। আমি এটিকে ইংরেজি ও হিন্দিতে বিবরণে পরিণত করব।' },
    { route: 'Price', title: 'ধাপ ৩: দাম', text: 'ধাপ তিন: উপাদান খরচ ও কাজের ঘণ্টা লিখুন। আমি ন্যায্য দাম প্রস্তাব করব। আপনি পরিবর্তন করতে পারেন, তবে প্রস্তাবিত সর্বনিম্নের নিচে যাবেন না।' },
    { route: 'Review', title: 'ধাপ ৪: পর্যালোচনা', text: 'ধাপ চার: আপনার বিবরণ ও দাম পরীক্ষা করুন। পছন্দের বিবরণ বেছে নিন। তারপর প্রকাশ করতে যান।' },
    { route: 'Publish', title: 'ধাপ ৫: প্রকাশ', text: 'ধাপ পাঁচ: শিরোনাম যোগ করে "প্রকাশ করুন" ট্যাপ করুন। আপনার কারুশিল্প বাজারে যাবে। হয়ে গেল!' },
  ],
  ml: [
    { route: 'Home', title: 'സ്വാഗതം', text: 'CraftGenie-ലേക്ക് സ്വാഗതം! ഞാൻ നിങ്ങളുടെ ജിനി ഗൈഡ്. നിങ്ങളുടെ ആദ്യ കരകൗശലം വിൽക്കാൻ സഹായിക്കാം. "പുതിയ ഉൽപ്പന്നം" ടാപ്പ് ചെയ്യുക.' },
    { route: 'Snap', title: 'ദശ 1: ഫോട്ടോ', text: 'ദശ ഒന്ന്: നിങ്ങളുടെ കരകൗശലത്തിന്റെ ഫോട്ടോ എടുക്കുക. നല്ല വെളിച്ചവും ലളിതമായ പശ്ചാത്തലവും ഉപയോഗിക്കുക. തുടർന്ന് "ഫോട്ടോ ശുദ്ധമാക്കുക" ടാപ്പ് ചെയ്യുക. ഞാൻ പശ്ചാത്തലം നീക്കി പ്രകാശവാനമാക്കാം.' },
    { route: 'Speak', title: 'ദശ 2: സംസാരിക്കുക', text: 'ദശ രണ്ട്: നിങ്ങളുടെ ശബ്ദം റെക്കോർഡ് ചെയ്യുക. വസ്തു, വലിപ്പം, നിർമ്മാണ രീതി പറയുക. ഞാൻ അതിനെ ഇംഗ്ലീഷിലും ഹിന്ദിയിലും വിവരണമാക്കാം.' },
    { route: 'Price', title: 'ദശ 3: വില', text: 'ദശ മൂന്ന്: വസ്തു ചെലവും ജോലി മണിക്കൂറും നൽകുക. ഞാൻ ന്യായമായ വില നിർദ്ദേശിക്കാം. നിങ്ങൾക്ക് മാറ്റാം, പക്ഷേ നിർദ്ദേശിച്ച ഏറ്റവും കുറഞ്ഞതിന് താഴെ പോകരുത്.' },
    { route: 'Review', title: 'ദശ 4: പരിശോധന', text: 'ദശ നാല്: നിങ്ങളുടെ വിവരണവും വിലയും പരിശോധിക്കുക. ഇഷ്ടപ്പെട്ട വിവരണം തിരഞ്ഞെടുക്കുക. തുടർന്ന് പ്രസിദ്ധീകരിക്കാൻ പോകുക.' },
    { route: 'Publish', title: 'ദശ 5: പ്രസിദ്ധീകരിക്കുക', text: 'ദശ അഞ്ച്: തലക്കെട്ട് ചേർത്ത് "പ്രസിദ്ധീകരിക്കുക" ടാപ്പ് ചെയ്യുക. നിങ്ങളുടെ കരകൗശലം മാർക്കറ്റിൽ പ്രത്യക്ഷപ്പെടും. കഴിഞ്ഞു!' },
  ],
};

export function getMinionUi(lang: string): MinionUi {
  return MINION_UI[lang] || MINION_UI.en;
}

export function getTip(lang: string, routeName: string): string {
  const tips = TIPS[lang] || TIPS.en;
  return tips[routeName] || '';
}

export function getTour(lang: string): TourStep[] {
  return TOUR[lang] || TOUR.en;
}
