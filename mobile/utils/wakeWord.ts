// Split a wake call into the call and the question.
// Works with English ("Hi Genie") and with every app language, in Latin letters
// or in native script ("Vanakkam Genie", "வணக்கம் ஜினி", "Namaskaram Genie").
const GREETING =
  '(?:hi+|hey+|hello+|ok(?:ay)?|hai|vanakkam|vanakam|namaste|namaskaram|namaskar|namaskara|nomoshkar|nomoskar|' +
  'নমস্কার|হ্যালো|नमस्ते|नमस्कार|హాయ్|నమస్కారం|வணக்கம்|നമസ്കാരം|ഹലോ)';
const ASSISTANT =
  '(?:genie|minion|ஜினி|ஜீனி|जिनी|जीनी|జీనీ|జినీ|জিনি|ജിനി)';
const SEP = '[\\s,!.:;\\-–—]+';

const WAKE_PREFIX = new RegExp(
  `^\\s*(?:${GREETING}${SEP}${ASSISTANT}(?:${SEP}|$)|${ASSISTANT}(?:${SEP}|$)|${GREETING}(?:${SEP}|$))`,
  'i',
);

export function splitWakeWord(text: string): { called: boolean; question: string } {
  const trimmed = text.trim();
  const match = trimmed.match(WAKE_PREFIX);
  if (!match) return { called: false, question: trimmed };
  return { called: true, question: trimmed.slice(match[0].length).trim() };
}
