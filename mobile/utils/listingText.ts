// Builds the text an artisan can paste into eSARAS, Indiahandmade or a WhatsApp shop.
export type ListingForText = {
  title: string;
  description_en: string;
  description_hi?: string;
  price: number;
  tags?: string[];
};

export type ListingWithLocal = {
  title: string;
  description_en: string;
  description_hi?: string;
  language?: string;
  title_local?: string;
  description_local?: string;
};

// Product details for the Minion guide, in the buyer's language.
export function toGuideProduct(item: any, lang: string) {
  if (!item) return undefined;
  const title = item.titleKey ? undefined : listingTitle(item, lang);
  const localDesc =
    !item.titleKey && (item.description_en || item.description_local)
      ? listingDescription(item, lang)
      : undefined;
  const description = item.titleKey
    ? undefined
    : localDesc || item.description || item.caption || undefined;
  const english =
    item.description_en && item.description_en !== description ? item.description_en : undefined;
  return {
    title,
    title_local: item.title_local || undefined,
    price: item.price,
    description,
    description_en: english,
    artisan: item.artisan_name || item.artisan || undefined,
    location: item.location || undefined,
    tags: Array.isArray(item.tags) && item.tags.length ? item.tags : undefined,
  };
}

// Short title in the artisan's language. Stops at a clause break, then at 6 words.
const CLAUSE_END = /[,;:.!?\u0964\u0965\u2013\u2014\u2022]/;
const TITLE_STOP_WORDS = new Set([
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
  'handmade',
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
]);

export function buildLocalTitle(text: string): string {
  const firstClause = (text || '').trim().split(CLAUSE_END)[0] || '';
  const words = firstClause.split(/\s+/).filter(Boolean).slice(0, 6);
  // Drop a trailing joining word so the title does not stop on "crafted from".
  while (words.length > 1 && TITLE_STOP_WORDS.has(words[words.length - 1].toLowerCase())) {
    words.pop();
  }
  return words.join(' ') || (text || '').trim().slice(0, 60);
}

// Title to show in the app: the saved language version, else English.
export function listingTitle(item: ListingWithLocal, lang: string): string {
  if (item.language === lang && item.title_local) return item.title_local;
  return item.title;
}

// Description to show in the app: the saved language version, else English.
export function listingDescription(item: ListingWithLocal, lang: string): string {
  if (item.language === lang && item.description_local) return item.description_local;
  if (lang === 'hi' && item.description_hi) return item.description_hi;
  return item.description_en;
}

export function buildListingText(listing: ListingForText): string {
  const lines = [
    listing.title,
    '',
    listing.description_en,
  ];

  if (listing.description_hi) {
    lines.push('', listing.description_hi);
  }

  lines.push('', `Price: Rs ${Math.round(listing.price)}`);

  if (listing.tags && listing.tags.length > 0) {
    lines.push(`Tags: ${listing.tags.join(', ')}`);
  }

  lines.push('', 'Handmade by an Indian artisan.');

  return lines.join('\n');
}
