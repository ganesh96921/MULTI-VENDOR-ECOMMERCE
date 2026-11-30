import type { Banner, PromoCard } from '@/storefront/types';

export const heroBanners: Banner[] = [
  {
    id: 'banner-gadget-fest',
    title: 'Mega Gadget Fest',
    subtitle: 'Up to 40% off top electronics from verified sellers.',
    ctaLabel: 'Shop Electronics',
    ctaHref: '/category/electronics',
    secondaryCtaLabel: 'View all deals',
    secondaryCtaHref: '/shop',
    imagePrompt:
      'Vibrant flat lay of modern electronics gadgets on a bright blue background, smartphone, earbuds and smartwatch, wide banner composition, studio lighting, no text, no watermark',
  },
  {
    id: 'banner-fresh-styles',
    title: 'Fresh Styles, Warmer Days',
    subtitle: 'New-season fashion drops from independent boutiques.',
    ctaLabel: 'Shop Fashion',
    ctaHref: '/category/fashion',
    secondaryCtaLabel: 'Explore stores',
    secondaryCtaHref: '/shop',
    imagePrompt:
      'Fashion apparel and accessories arranged on a soft pastel background, folded clothing and a handbag, wide banner composition, studio lighting, no text, no watermark',
  },
  {
    id: 'banner-home-refresh',
    title: 'Home Refresh Week',
    subtitle: 'Up to 35% off kitchen and home essentials you will love.',
    ctaLabel: 'Shop Home & Kitchen',
    ctaHref: '/category/home-kitchen',
    secondaryCtaLabel: 'See top stores',
    secondaryCtaHref: '/shop',
    imagePrompt:
      'Modern home and kitchen essentials arranged neatly, cookware and decor, bright airy scene, wide banner composition, studio lighting, no text, no watermark',
  },
];

export const promoCards: PromoCard[] = [
  {
    id: 'promo-free-shipping',
    label: 'Limited time',
    title: 'Free shipping on orders over ₹49',
    ctaLabel: 'Shop now',
    ctaHref: '/shop',
    imagePrompt:
      'Stacked cardboard delivery parcel boxes with a small toy delivery truck, cheerful clean composition, studio product photography, plain background, no text, no watermark',
  },
  {
    id: 'promo-bestsellers',
    label: 'Top rated',
    title: 'Bestsellers under ₹30',
    ctaLabel: 'Discover deals',
    ctaHref: '/shop?sort=rating',
    imagePrompt:
      'Assorted affordable everyday products arranged neatly with colorful accents, gift bundle, studio product photography, plain background, no text, no watermark',
  },
];
