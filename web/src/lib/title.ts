// Builds a short product name from a description when the AI gives none.
const LEADING = new Set([
  'this',
  'these',
  'that',
  'those',
  'a',
  'an',
  'the',
  'our',
  'your',
  'introducing',
  'presenting',
  'experience',
])

const STOP = new Set([
  'is',
  'are',
  'was',
  'were',
  'which',
  'that',
  'with',
  'and',
  'made',
  'crafted',
  'handcrafted',
  'handmade',
  'handwoven',
  'from',
  'of',
  'in',
  'by',
  'a',
  'an',
  'the',
  'for',
  'to',
  'on',
  'featuring',
  'features',
  'blends',
  'combines',
  'designed',
  'comes',
  'offers',
  'brings',
  'showcases',
  'has',
  'have',
  'uses',
  'using',
  'perfect',
  'ideal',
  'whose',
  'can',
  'will',
  'it',
  'its',
])

const CLAUSE_END = /[,;:.!?।॥–—•]/

function bare(word: string): string {
  return word.replace(/^["'(\u201c\u2018]+|["'),.;:!?\u201d\u2019]+$/g, '').toLowerCase()
}

export function buildTitle(text: string): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim()
  const first = clean.split(CLAUSE_END)[0].trim()
  const words = first.split(' ').filter(Boolean)
  while (words.length && LEADING.has(bare(words[0]))) words.shift()
  while (words.length && STOP.has(bare(words[0]))) words.shift()
  const kept: string[] = []
  for (const word of words) {
    if (STOP.has(bare(word)) && kept.length) break
    kept.push(word)
    if (kept.length >= 5) break
  }
  while (kept.length && STOP.has(bare(kept[kept.length - 1]))) kept.pop()
  const title = kept.join(' ').replace(/[\s,;:\-–—]+$/, '')
  const out = title || first.slice(0, 60).trim()
  return out.charAt(0).toUpperCase() + out.slice(1)
}

// True when a saved title is a sentence piece, not a product name.
export function looksLikeFragment(title: string): boolean {
  const text = (title || '').trim()
  if (text.length < 3) return true
  if (text.endsWith('...') || text.endsWith('…')) return true
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const low = words.map(bare)
  if (LEADING.has(low[0]) || STOP.has(low[0])) return true
  if (low.some((w) => STOP.has(w))) return true
  return text.length > 60
}
