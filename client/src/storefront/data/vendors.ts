import type { Vendor } from '@/storefront/types';

export const vendors: Vendor[] = [
  {
    id: 'v-novatech',
    slug: 'novatech',
    name: 'NovaTech Electronics',
    tagline: 'Cutting-edge gadgets, honest prices',
    logoPrompt:
      'Minimalist tech brand app icon, abstract circuit shape, blue gradient, flat vector logo, no text, no watermark',
    bannerPrompt:
      'Bright modern electronics showroom interior with gadgets on shelves, retail store banner, wide shot, studio lighting, no text, no watermark',
    rating: 4.8,
    reviewCount: 12840,
    followersCount: 45200,
    positiveFeedbackPct: 97,
    productCount: 1280,
    verified: true,
    sinceYear: 2016,
    location: 'San Jose, CA',
  },
  {
    id: 'v-urbanthreads',
    slug: 'urban-threads',
    name: 'Urban Threads',
    tagline: 'Everyday fashion that fits your vibe',
    logoPrompt:
      'Minimalist fashion brand app icon, abstract monogram thread symbol, warm terracotta color, flat vector logo, no text, no watermark',
    bannerPrompt:
      'Trendy clothing boutique interior with racks of apparel, warm lighting, retail store banner, wide shot, no text, no watermark',
    rating: 4.6,
    reviewCount: 8320,
    followersCount: 31800,
    positiveFeedbackPct: 95,
    productCount: 940,
    verified: true,
    sinceYear: 2018,
    location: 'Austin, TX',
  },
  {
    id: 'v-casaco',
    slug: 'casa-and-co',
    name: 'Casa & Co.',
    tagline: 'Beautiful things for every room',
    logoPrompt:
      'Minimalist home decor brand app icon, abstract house and leaf symbol, sage green color, flat vector logo, no text, no watermark',
    bannerPrompt:
      'Cozy modern living room with elegant furniture and decor, home goods store banner, wide shot, warm lighting, no text, no watermark',
    rating: 4.7,
    reviewCount: 6710,
    followersCount: 27600,
    positiveFeedbackPct: 96,
    productCount: 760,
    verified: true,
    sinceYear: 2015,
    location: 'Portland, OR',
  },
  {
    id: 'v-peakpulse',
    slug: 'peak-pulse',
    name: 'PeakPulse Sports',
    tagline: 'Gear that keeps up with you',
    logoPrompt:
      'Minimalist sports brand app icon, abstract running figure symbol, bold orange color, flat vector logo, no text, no watermark',
    bannerPrompt:
      'Athletic gear and running shoes arranged on a gym floor, dynamic sports store banner, wide shot, no text, no watermark',
    rating: 4.5,
    reviewCount: 5290,
    followersCount: 19400,
    positiveFeedbackPct: 94,
    productCount: 520,
    verified: false,
    sinceYear: 2019,
    location: 'Denver, CO',
  },
  {
    id: 'v-paperpine',
    slug: 'paper-and-pine',
    name: 'Paper & Pine Books',
    tagline: 'Stories worth getting lost in',
    logoPrompt:
      'Minimalist bookstore app icon, abstract open book and pine tree symbol, deep teal color, flat vector logo, no text, no watermark',
    bannerPrompt:
      'Warm cozy bookstore interior with wooden shelves full of plain books, reading nook, store banner, wide shot, no text, no watermark',
    rating: 4.9,
    reviewCount: 4120,
    followersCount: 15300,
    positiveFeedbackPct: 98,
    productCount: 2100,
    verified: true,
    sinceYear: 2014,
    location: 'Seattle, WA',
  },
];
