// Builds the text an artisan can paste into eSARAS, Indiahandmade or a WhatsApp shop.
export type ListingForText = {
  title: string;
  description_en: string;
  description_hi?: string;
  price: number;
  tags?: string[];
};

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
