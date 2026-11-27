import type { ProductReview } from '@/storefront/types';

const AUTHORS = [
  'Aarav S.',
  'Priya M.',
  'Daniel K.',
  'Mei L.',
  'Sofia R.',
  'Omar H.',
  'Grace N.',
  'Lucas P.',
];

const TITLES = [
  'Exactly as described',
  'Great value for money',
  'Would buy again',
  'Solid quality',
  'Exceeded expectations',
  'Good, minor gripes',
];

const BODIES = [
  'Shipping was fast and the packaging was solid. Matches the photos and works perfectly.',
  'Really happy with this purchase. Quality feels premium and the price was fair.',
  'Does everything advertised. Setup was straightforward and it has held up well.',
  'Good product overall. Took a couple of days longer to arrive than estimated.',
  'Impressive build quality. The vendor answered my question quickly before I ordered.',
  'Works well for the price. Would recommend to anyone shopping on a budget.',
];

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

/** Deterministic mock reviews derived from the product id so the UI stays stable. */
export function getProductReviews(productId: string, count = 4): ProductReview[] {
  const seed = hash(productId);
  return Array.from({ length: count }).map((_, index) => {
    const n = seed + index * 97;
    const daysAgo = (n % 40) + 1;
    return {
      id: `${productId}-r${index}`,
      author: AUTHORS[n % AUTHORS.length],
      rating: 3 + (n % 3),
      title: TITLES[n % TITLES.length],
      body: BODIES[n % BODIES.length],
      date: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
      verified: n % 3 !== 0,
    };
  });
}

/** Plausible star distribution (5→1) derived from an average rating. */
export function getRatingBreakdown(rating: number): Array<{ stars: number; percent: number }> {
  const weights = [5, 4, 3, 2, 1].map((stars) => Math.max(1, 100 - Math.abs(stars - rating) * 34));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return [5, 4, 3, 2, 1].map((stars, index) => ({
    stars,
    percent: Math.round((weights[index] / total) * 100),
  }));
}
