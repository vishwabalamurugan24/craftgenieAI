// Simple voice/text commands for Genie, in every app language.
export type GenieAction = 'Snap' | 'Marketplace' | 'OrdersTracking';

const PHRASES: Record<GenieAction, string[]> = {
  Snap: [
    'new product',
    'add product',
    'add new product',
    'take photo',
    'take a photo',
    'upload photo',
    'new listing',
    'naya product',
    'naya utpad',
    'naya saman',
    'puthu porul',
    'pudhiya porul',
    'kotta utpatti',
    'notun ponno',
    'puthiya ulpannam',
    'புதிய பொருள்',
    'புது பொருள்',
    'புகைப்படம் எடு',
    'नया उत्पाद',
    'नया सामान',
    'नई लिस्टिंग',
    'కొత్త ఉత్పత్తి',
    'కొత్త ప్రొడక్ట్',
    'নতুন পণ্য',
    'নতুন প্রোডাক্ট',
    'പുതിയ ഉൽപ്പന്നം',
    'പുതിയ പ്രൊഡക്ട്',
  ],
  Marketplace: [
    'marketplace',
    'craft store',
    'shop',
    'open shop',
    'show products',
    'sandhai',
    'kadai',
    'bazaar',
    'स्टोर',
    'बाज़ार',
    'దుకాణం',
    'మార్కెట్',
    'দোকান',
    'বাজার',
    'കട',
    'മാർക്കറ്റ്',
  ],
  OrdersTracking: [
    'my orders',
    'orders',
    'order list',
    'my sales',
    'ஆர்டர்கள்',
    'ஆர்டர்',
    'ऑर्डर',
    'ऑर्डर लिस्ट',
    'ఆర్డర్లు',
    'ఆర్డర్',
    'অর্ডার',
    'ഓർഡർ',
    'ഓർഡറുകൾ',
  ],
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[.,!?;:'"“”‘’()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Return the app screen for a short command like "new product", else null.
export function detectGenieAction(text: string, role: 'seller' | 'buyer'): GenieAction | null {
  const q = normalize(text);
  if (!q || q.length > 40) return null;
  for (const action of Object.keys(PHRASES) as GenieAction[]) {
    if (action === 'Snap' && role === 'buyer') continue;
    for (const phrase of PHRASES[action]) {
      const p = normalize(phrase);
      if (q === p || q.includes(p)) return action;
    }
  }
  return null;
}
