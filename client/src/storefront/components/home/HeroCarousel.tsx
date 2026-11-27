import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Banner, PromoCard } from '@/storefront/types';
import { generatedImage } from '@/storefront/lib/images';
import { cn } from '@/lib/cn';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from '@/storefront/components/icons';

const AUTOPLAY_MS = 5000;

export interface HeroCarouselProps {
  slides: Banner[];
  promoCards: PromoCard[];
}

function PromoCardView({ card }: { card: PromoCard }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-surface-border bg-slate-900">
      <div className="relative aspect-[16/10] lg:aspect-[16/9]">
        <img
          src={generatedImage(card.imagePrompt, 'landscape_4_3')}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/30 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end gap-1.5 p-5">
          <span className="w-fit rounded-full bg-accent-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            {card.label}
          </span>
          <h3 className="text-base font-bold leading-snug text-white sm:text-lg">{card.title}</h3>
          <Link
            to={card.ctaHref}
            className="group/link inline-flex w-fit items-center gap-1 rounded text-sm font-semibold text-white underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            {card.ctaLabel}
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function HeroCarousel({ slides, promoCards }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (nextIndex: number) => {
      setIndex(((nextIndex % slides.length) + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const active = slides[index];

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured promotions"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-2xl bg-slate-900"
      >
        <p className="sr-only" aria-live="polite">
          {`Slide ${index + 1} of ${slides.length}: ${active.title}`}
        </p>

        <div className="relative aspect-[16/10] sm:aspect-[16/9]">
          <img
            key={active.id}
            src={generatedImage(active.imagePrompt, 'landscape_16_9')}
            alt=""
            className="absolute inset-0 h-full w-full animate-fade-in object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/55 to-slate-900/10" />

          <div className="absolute inset-0 flex flex-col justify-end gap-4 p-6 sm:p-8 lg:p-10">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                Limited-time offer
              </span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                {active.title}
              </h2>
              <p className="mt-2 text-sm text-white/85 sm:text-base">{active.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={active.ctaHref}
                className="group inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                {active.ctaLabel}
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              {active.secondaryCtaLabel ? (
                <Link
                  to={active.secondaryCtaHref ?? '/'}
                  className="inline-flex h-11 items-center rounded-lg border border-white/50 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {active.secondaryCtaLabel}
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-800 shadow-sm backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-800 shadow-sm backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>

        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(slideIndex)}
              aria-label={`Go to slide ${slideIndex + 1}`}
              aria-current={slideIndex === index}
              className={cn(
                'h-2 rounded-full transition-all',
                slideIndex === index ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80',
              )}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {promoCards.slice(0, 2).map((card) => (
          <PromoCardView key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
}
