import { motion, useReducedMotion } from 'framer-motion';
import { BrandLogo } from './BrandLogo.jsx';
import { NewsPercentMascot } from './NewsPercentMascot.jsx';
import { formatSubtitle, getInitials } from '../utils/format.js';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function GreetingCardView({ greeting, compact = false }) {
  const prefersReduced = useReducedMotion();
  const templateId = greeting?.templateId || 'editorial-ivory';
  const brand = greeting?.brand || {};

  const headline = (brand.headline || 'HAPPY NEW YEAR 2027').toUpperCase();
  const headlinePrefix = headline.replace(/\s*\d{4}$/, '').trim() || 'HAPPY NEW YEAR';
  const yearLabel = brand.yearLabel || '2027';
  const salutation = brand.salutationPrefix || 'Dear';
  const closingLabel = brand.closingLabel || 'With warm wishes,';
  const senderName = brand.senderName || 'TEAM NEWSPERCENT';
  const tagline = brand.tagline || 'A Movement Against Noisy Media.';

  const subtitle = formatSubtitle(greeting?.designation, greeting?.organisation);
  const paragraphs = String(greeting?.message || '')
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const photoSrc = greeting?.photoDesktopUrl || greeting?.photoUrl || '';
  const photoMobile = greeting?.photoMobileUrl || photoSrc;

  const isPressYellow = templateId === 'press-yellow';
  const isMonograph = templateId === 'classic-monograph';

  // Shorter, snappy timings inside compact admin live preview
  const d = (seconds) => (compact ? seconds * 0.35 : seconds);

  const fadeUp = (delay = 0, yOffset = 12, duration = 0.7) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: yOffset },
          animate: { opacity: 1, y: 0 },
          transition: { duration: compact ? 0.35 : duration, delay: d(delay), ease: EDITORIAL_EASE }
        };

  const fadeOnly = (delay = 0, duration = 0.7) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: compact ? 0.35 : duration, delay: d(delay), ease: EDITORIAL_EASE }
        };

  const drawRule = (delay = 0, origin = 'center') =>
    prefersReduced
      ? {}
      : {
          initial: { scaleX: 0 },
          animate: { scaleX: 1 },
          transition: {
            duration: compact ? 0.4 : 0.75,
            delay: d(delay),
            ease: EDITORIAL_EASE
          },
          style: { transformOrigin: origin }
        };

  const nameReveal = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 14, clipPath: 'inset(0 0 28% 0)' },
          animate: { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' },
          transition: { duration: compact ? 0.35 : 0.75, delay: d(delay), ease: EDITORIAL_EASE }
        };

  return (
    <motion.article
      {...(prefersReduced
        ? {}
        : {
            initial: { opacity: 0, y: compact ? 8 : 18 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: compact ? 0.35 : 0.8, ease: EDITORIAL_EASE }
          })}
      className={`np-card-hover relative mx-auto w-full max-w-[780px] overflow-hidden bg-white shadow-editorial ${
        isMonograph ? 'border-2 border-np-charcoal' : 'border border-np-rule'
      }`}
    >
      {/* Top brand rule / masthead bar */}
      {isPressYellow ? (
        <header className="bg-np-yellow px-6 py-6 sm:px-10 sm:py-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-np-black/20 pb-5">
            <motion.div {...fadeOnly(0.12, 0.75)}>
              <BrandLogo compact={compact} showTagline />
            </motion.div>
            <motion.span
              {...fadeOnly(0.22, 0.6)}
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-np-black"
            >
              New Year Edition · {yearLabel}
            </motion.span>
          </div>
          <div className="mt-6 text-center sm:text-left">
            <motion.p
              {...fadeUp(0.22, 8, 0.6)}
              className="text-xs font-bold uppercase tracking-[0.24em] text-np-black/80"
            >
              {headlinePrefix}
            </motion.p>
            <motion.h1
              {...fadeUp(0.32, 16, 0.85)}
              className={`np-press-shimmer mt-1 font-serif font-medium leading-none tracking-[-0.03em] text-np-black ${
                compact ? 'text-5xl sm:text-6xl' : 'text-6xl sm:text-7xl md:text-8xl'
              }`}
            >
              {yearLabel}
            </motion.h1>
          </div>
        </header>
      ) : (
        <>
          <motion.div {...drawRule(0.05, 'left')} className="h-[5px] w-full bg-np-black" />
          <motion.div
            {...drawRule(0.16, 'left')}
            className="np-border-shimmer h-[3.5px] w-full bg-np-yellow"
          />
          <header
            className={`relative border-b border-np-rule px-6 pb-8 pt-7 sm:px-12 sm:pt-9 ${
              isMonograph ? 'text-center' : ''
            }`}
          >
            {/* Subtle corner star accents */}
            {!compact && !prefersReduced && (
              <>
                <svg
                  viewBox="0 0 24 24"
                  className="np-star-twinkle pointer-events-none absolute left-5 top-20 h-3.5 w-3.5 text-np-yellow sm:left-10"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M12 1.5c.6 5.2 5.3 9.9 10.5 10.5-5.2.6-9.9 5.3-10.5 10.5-.6-5.2-5.3-9.9-10.5-10.5C6.7 11.4 11.4 6.7 12 1.5z"
                  />
                </svg>
                <svg
                  viewBox="0 0 24 24"
                  className="np-star-twinkle-delay pointer-events-none absolute right-5 top-24 h-4 w-4 text-np-yellow sm:right-10"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M12 1.5c.6 5.2 5.3 9.9 10.5 10.5-5.2.6-9.9 5.3-10.5 10.5-.6-5.2-5.3-9.9-10.5-10.5C6.7 11.4 11.4 6.7 12 1.5z"
                  />
                </svg>
              </>
            )}

            <div
              className={`flex flex-wrap items-center gap-4 ${
                isMonograph ? 'justify-center' : 'justify-between'
              }`}
            >
              <motion.div {...fadeOnly(0.08, 0.7)}>
                <BrandLogo compact={compact} showTagline />
              </motion.div>
              {!isMonograph && (
                <motion.span
                  {...fadeOnly(0.18, 0.6)}
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-np-subtle"
                >
                  New Year Edition · {yearLabel}
                </motion.span>
              )}
            </div>

            <div className="mt-9 text-center">
              <motion.p
                {...fadeUp(0.24, 8, 0.6)}
                className="text-[11px] font-bold uppercase tracking-[0.28em] text-np-muted sm:text-xs"
              >
                {headlinePrefix}
              </motion.p>
              <motion.h1
                {...fadeUp(0.32, 18, 0.85)}
                className={`np-gold-shimmer mt-2 font-serif font-medium leading-none tracking-[-0.03em] text-np-black ${
                  compact ? 'text-5xl sm:text-6xl' : 'text-6xl sm:text-7xl md:text-[88px]'
                }`}
              >
                {yearLabel}
              </motion.h1>
              <motion.div
                {...drawRule(0.48, 'center')}
                className="mx-auto mt-6 h-[3px] w-16 bg-np-yellow"
              />
            </div>
          </header>
        </>
      )}

      {/* Main Personalised Body */}
      <div className={compact ? 'px-6 py-8 sm:px-10 sm:py-10' : 'px-6 py-10 sm:px-14 sm:py-14'}>
        {isMonograph ? (
          /* Classic Monograph: Centered Portrait & Literary Letter */
          <div className="flex flex-col items-center text-center">
            <div className="mb-8">
              <RecipientPortrait
                photoSrc={photoSrc}
                photoMobile={photoMobile}
                fullName={greeting?.fullName}
                size="lg"
                prefersReduced={prefersReduced}
                delay={d(0.45)}
                compact={compact}
              />
            </div>

            <div className="max-w-xl">
              <motion.p
                {...fadeOnly(0.58, 0.55)}
                className="font-serif text-lg italic text-np-subtle"
              >
                {salutation}
              </motion.p>
              <motion.h2
                {...nameReveal(0.64)}
                className="mt-1 font-serif text-3xl font-medium tracking-[-0.015em] text-np-black sm:text-4xl"
              >
                {greeting?.fullName},
              </motion.h2>
              {subtitle && (
                <motion.p
                  {...fadeUp(0.76, 6, 0.55)}
                  className="mt-2.5 text-sm font-semibold tracking-[0.04em] text-np-muted"
                >
                  {subtitle}
                </motion.p>
              )}
            </div>

            <div className="mt-9 max-w-[54ch] space-y-5 font-serif text-[17.5px] leading-[1.78] text-np-ink sm:text-[19px]">
              {paragraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  {...fadeUp(0.86 + Math.min(idx, 5) * 0.14, 10, 0.65)}
                  className="whitespace-pre-line"
                >
                  {para}
                </motion.p>
              ))}
            </div>
          </div>
        ) : (
          /* Editorial Ivory & Press Yellow: Refined Split Masthead */
          <>
            <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-end sm:gap-9">
              <RecipientPortrait
                photoSrc={photoSrc}
                photoMobile={photoMobile}
                fullName={greeting?.fullName}
                size={compact ? 'sm' : 'md'}
                prefersReduced={prefersReduced}
                delay={d(0.45)}
                compact={compact}
              />

              <div className="flex-1 text-center sm:pb-1 sm:text-left">
                <motion.p
                  {...fadeOnly(0.56, 0.55)}
                  className="font-serif text-lg italic text-np-subtle"
                >
                  {salutation}
                </motion.p>
                <motion.h2
                  {...nameReveal(0.62)}
                  className={`mt-1 font-serif font-medium leading-[1.12] tracking-[-0.02em] text-np-black ${
                    compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-[40px]'
                  }`}
                >
                  {greeting?.fullName},
                </motion.h2>
                {subtitle && (
                  <motion.p
                    {...fadeUp(0.74, 6, 0.55)}
                    className="mt-3 inline-block border-l-2 border-np-yellow pl-3 text-sm font-semibold text-np-muted"
                  >
                    {subtitle}
                  </motion.p>
                )}
              </div>
            </div>

            <motion.div
              {...fadeOnly(0.78, 0.5)}
              className="mt-10 space-y-5 border-t border-np-sand pt-9 font-serif text-[17.5px] leading-[1.8] text-np-ink sm:text-[19px]"
            >
              {paragraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  {...fadeUp(0.84 + Math.min(idx, 5) * 0.14, 10, 0.65)}
                  className="whitespace-pre-line"
                >
                  {para}
                </motion.p>
              ))}
            </motion.div>
          </>
        )}

        {/* Closing Signature + Friendly Mascot Presenter (public view) */}
        <motion.footer
          {...fadeUp(0.95 + Math.min(paragraphs.length, 4) * 0.12, 10, 0.65)}
          className={`mt-12 flex flex-col gap-6 border-t border-np-rule pt-8 ${
            isMonograph
              ? 'items-center text-center'
              : 'sm:flex-row sm:items-end sm:justify-between'
          }`}
        >
          <div>
            <p className="font-serif text-lg italic text-np-muted">{closingLabel}</p>
            <p className="mt-2 font-sans text-sm font-extrabold uppercase tracking-[0.16em] text-np-black">
              {senderName}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-np-subtle">
              <span className="inline-block h-[2px] w-6 bg-np-yellow" />
              <span>{tagline}</span>
            </p>
          </div>

          {!compact && (
            <div className="flex justify-center sm:justify-end">
              <NewsPercentMascot
                pose="point"
                size={84}
                facing="left"
                speech="A personal note, made for you."
                speechSide="left"
                speechDelay={1.15}
              />
            </div>
          )}
        </motion.footer>
      </div>

      {/* Bottom edge accent */}
      <motion.div {...drawRule(0.3, 'left')} className="np-border-shimmer h-[4px] w-full bg-np-yellow" />
    </motion.article>
  );
}

function RecipientPortrait({
  photoSrc,
  photoMobile,
  fullName,
  size = 'md',
  prefersReduced = false,
  delay = 0.45,
  compact = false
}) {
  const sizeClass =
    size === 'lg'
      ? 'h-44 w-36 sm:h-52 sm:w-44'
      : size === 'sm'
        ? 'h-32 w-28'
        : 'h-40 w-32 sm:h-48 sm:w-40';

  return (
    <motion.div
      {...(prefersReduced
        ? {}
        : {
            initial: { opacity: 0, scale: 0.96, y: 8 },
            animate: { opacity: 1, scale: 1, y: 0 },
            transition: { duration: compact ? 0.35 : 0.78, delay, ease: EDITORIAL_EASE }
          })}
      className={`relative shrink-0 overflow-hidden border border-np-rule bg-np-beige ${sizeClass}`}
    >
      {photoSrc ? (
        <picture>
          {photoMobile && <source media="(max-width: 640px)" srcSet={photoMobile} />}
          <img
            src={photoSrc}
            alt={fullName || 'Recipient photograph'}
            loading="eager"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.02]"
          />
        </picture>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-np-beige px-3 text-center">
          <span className="font-serif text-4xl font-medium tracking-[-0.02em] text-np-charcoal sm:text-5xl">
            {getInitials(fullName)}
          </span>
          <span className="mt-2 h-[2px] w-8 bg-np-yellow" />
        </div>
      )}
      <motion.div
        {...(prefersReduced
          ? {}
          : {
              initial: { scaleX: 0 },
              animate: { scaleX: 1 },
              transition: { duration: 0.65, delay: delay + 0.2, ease: EDITORIAL_EASE },
              style: { transformOrigin: 'left' }
            })}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-np-yellow"
      />
    </motion.div>
  );
}
