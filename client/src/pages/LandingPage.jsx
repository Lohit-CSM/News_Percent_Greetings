import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  MessageCircle,
  Instagram,
  Youtube,
  Linkedin
} from 'lucide-react';
import { BrandLogo, LOGO_SRC } from '../components/BrandLogo.jsx';
import { AmbientParticles } from '../components/AmbientParticles.jsx';
import { NewsPercentMascot } from '../components/NewsPercentMascot.jsx';
import { NewYearMusicPlayer } from '../components/NewYearMusicPlayer.jsx';
import { apiRequest } from '../api/client.js';
import {
  NEWSPERCENT_SOCIALS,
  NEWSPERCENT_WHATSAPP_DISPLAY,
  buildWhatsAppConnectUrl
} from '../utils/share.js';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

const FALLBACK_MESSAGE =
  'As we welcome another year filled with opportunities, dreams and new beginnings, NewsPercent wishes you happiness, good health, success and prosperity.\n\nThank you for being a part of our journey. Your encouragement, trust and support mean a lot to us.\n\nMay 2027 bring you countless opportunities and memorable moments.';

const SCHOLARS_PILLARS = [
  {
    number: '01',
    title: 'Showcase Your Journey',
    body: 'A space for students to share their achievements, projects, innovations, competitions, research, skills, experiences and personal journeys.'
  },
  {
    number: '02',
    title: 'Connect with Like-minded Students',
    body: 'Discover students from different colleges, universities, backgrounds and fields. Find collaborators, build teams, exchange ideas and work on meaningful projects.'
  },
  {
    number: '03',
    title: 'Interact with Industry Leaders',
    body: 'Create opportunities for students to connect and interact with startup founders, entrepreneurs, investors, professors, researchers, industry experts and other accomplished individuals.'
  },
  {
    number: '04',
    title: 'Discover Opportunities',
    body: 'Explore internships, hackathons, competitions, research opportunities, mentorship programmes, startup events and other opportunities.'
  },
  {
    number: '05',
    title: 'Share Ideas and Innovations',
    body: 'Give student innovators, aspiring entrepreneurs and researchers a platform to present their ideas, demonstrate their work and receive constructive feedback.'
  },
  {
    number: '06',
    title: 'Learn Through Experiences',
    body: 'Discover real journeys, lessons, challenges and experiences shared by students and accomplished professionals.'
  }
];

const DIFFERENTIATORS = [
  {
    title: 'Youth-led perspective',
    body: 'Bringing fresh ideas and new voices into digital journalism.'
  },
  {
    title: 'Responsible reporting',
    body: 'Prioritising accuracy, transparency and credible sources.'
  },
  {
    title: 'Digital-first approach',
    body: 'Using technology to make news more accessible and engaging.'
  },
  {
    title: 'Meaningful storytelling',
    body: 'Focusing on stories that inform, educate and create impact.'
  },
  {
    title: 'Community-driven',
    body: 'Encouraging young journalists, creators and innovators.'
  }
];

const COVERAGE_BEATS = [
  'India',
  'World',
  'Technology',
  'Business',
  'Sports',
  'Automobiles',
  'Lifestyle',
  'Entertainment',
  'Startups',
  'Education'
];

function SocialIcon({ id }) {
  if (id === 'instagram') return <Instagram className="h-5 w-5" />;
  if (id === 'youtube') return <Youtube className="h-5 w-5" />;
  if (id === 'linkedin') return <Linkedin className="h-5 w-5" />;
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function LandingPage() {
  const prefersReduced = useReducedMotion();

  const [brand, setBrand] = useState({
    yearLabel: '2027',
    headline: 'HAPPY NEW YEAR 2027',
    salutationPrefix: 'Dear',
    defaultMessage: FALLBACK_MESSAGE,
    closingLabel: 'With warm wishes,',
    tagline: 'A Movement Against Noisy Media.',
    senderName: 'TEAM NEWSPERCENT'
  });

  useEffect(() => {
    apiRequest('/greetings/brand')
      .then((res) => {
        if (res?.brand) {
          setBrand((prev) => ({
            ...prev,
            ...res.brand,
            defaultMessage: res.brand.defaultMessage || prev.defaultMessage
          }));
        }
      })
      .catch(() => {});
  }, []);

  const reveal = (delay = 0, yOffset = 14, duration = 0.7) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: yOffset },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: EDITORIAL_EASE }
        };

  const fadeOnly = (delay = 0, duration = 0.75) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration, delay, ease: EDITORIAL_EASE }
        };

  const drawRule = (delay = 0, origin = 'center') =>
    prefersReduced
      ? {}
      : {
          initial: { scaleX: 0 },
          animate: { scaleX: 1 },
          transition: { duration: 0.75, delay, ease: EDITORIAL_EASE },
          style: { transformOrigin: origin }
        };

  const inViewReveal = (delay = 0, yOffset = 16) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: yOffset },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.7, delay, ease: EDITORIAL_EASE }
        };

  const buttonMotion = prefersReduced
    ? {}
    : {
        whileHover: { y: -1 },
        whileTap: { scale: 0.98 },
        transition: { duration: 0.18, ease: 'easeOut' }
      };

  const headlinePrefix =
    String(brand.headline || 'HAPPY NEW YEAR 2027')
      .toUpperCase()
      .replace(/\s*\d{4}$/, '')
      .trim() || 'HAPPY NEW YEAR';

  const messageParagraphs = String(brand.defaultMessage || FALLBACK_MESSAGE)
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-np-ivory text-np-charcoal">
      {/* Signature Top Rules */}
      <motion.div {...drawRule(0, 'left')} className="h-[5px] bg-np-black" />
      <motion.div {...drawRule(0.12, 'left')} className="h-[3px] bg-np-yellow" />

      {/* Clean Editorial Header */}
      <header className="sticky top-0 z-20 border-b border-np-rule bg-np-ivory/95 backdrop-blur-sm">
        <div className="np-container flex items-center justify-between gap-4 py-4">
          <motion.a {...fadeOnly(0.08, 0.7)} href="#greetings" className="shrink-0">
            <BrandLogo showTagline />
          </motion.a>

          <nav className="flex items-center gap-4 sm:gap-7" aria-label="Primary navigation">
            <a
              href="#greetings"
              className="hidden text-xs font-bold uppercase tracking-[0.14em] text-np-charcoal transition-colors hover:text-np-black md:inline-block"
            >
              Greetings
            </a>
            <a
              href="#scholars"
              className="hidden text-xs font-bold uppercase tracking-[0.14em] text-np-muted transition-colors hover:text-np-black sm:inline-block"
            >
              Scholars
            </a>
            <a
              href="#about"
              className="hidden text-xs font-bold uppercase tracking-[0.14em] text-np-muted transition-colors hover:text-np-black sm:inline-block"
            >
              About Us
            </a>
            <a
              href="#follow"
              className="hidden text-xs font-bold uppercase tracking-[0.14em] text-np-muted transition-colors hover:text-np-black lg:inline-block"
            >
              Follow
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 border border-np-rule bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-np-charcoal transition-all duration-200 hover:border-np-black hover:bg-np-black hover:text-white active:scale-[0.98]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* 1. NEW YEAR 2027 GREETING SECTION */}
        <section id="greetings" className="relative overflow-hidden py-12 sm:py-20">
          {/* Very subtle floating golden particles behind the greeting card */}
          <AmbientParticles />

          <div className="np-container relative z-10">
            {/* Welcoming Mascot Opening Moment */}
            <div className="mx-auto mb-5 flex max-w-[820px] justify-center sm:justify-start">
              <NewsPercentMascot
                pose="wave"
                size={88}
                speech="Hey! Let's make 2027 unforgettable!"
                speechSide="right"
                speechDelay={0.38}
              />
            </div>

            <motion.article
              {...reveal(0.05, 18, 0.8)}
              className="np-card-hover mx-auto max-w-[820px] border border-np-rule bg-white shadow-editorial"
            >
              <motion.div {...drawRule(0.12, 'left')} className="h-[5px] bg-np-black" />
              <motion.div
                {...drawRule(0.22, 'left')}
                className="np-border-shimmer h-[3.5px] bg-np-yellow"
              />

              {/* Masthead Strip */}
              <div className="relative border-b border-np-rule px-6 py-8 text-center sm:px-14 sm:py-10">
                {!prefersReduced && (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      className="np-star-twinkle pointer-events-none absolute left-5 top-10 h-4 w-4 text-np-yellow sm:left-12"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 1.5c.6 5.2 5.3 9.9 10.5 10.5-5.2.6-9.9 5.3-10.5 10.5-.6-5.2-5.3-9.9-10.5-10.5C6.7 11.4 11.4 6.7 12 1.5z"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="np-star-twinkle-delay pointer-events-none absolute right-5 top-14 h-4 w-4 text-np-yellow sm:right-12"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 1.5c.6 5.2 5.3 9.9 10.5 10.5-5.2.6-9.9 5.3-10.5 10.5-.6-5.2-5.3-9.9-10.5-10.5C6.7 11.4 11.4 6.7 12 1.5z"
                      />
                    </svg>
                  </>
                )}

                <div className="flex flex-col items-center justify-center">
                  <motion.img
                    {...fadeOnly(0.14, 0.75)}
                    src={LOGO_SRC}
                    alt="NewsPercent"
                    className="h-14 w-14 bg-np-black object-cover sm:h-16 sm:w-16"
                  />
                  <motion.p
                    {...reveal(0.28, 8, 0.6)}
                    className="mt-5 text-[11px] font-bold uppercase tracking-[0.28em] text-np-muted sm:text-xs"
                  >
                    {headlinePrefix}
                  </motion.p>
                  <motion.h1
                    {...reveal(0.36, 18, 0.88)}
                    className="np-gold-shimmer mt-2 font-serif text-6xl font-medium leading-none tracking-[-0.03em] text-np-black sm:text-8xl"
                  >
                    {brand.yearLabel}
                  </motion.h1>
                  <motion.div
                    {...drawRule(0.56, 'center')}
                    className="mx-auto mt-6 h-[3px] w-16 bg-np-yellow"
                  />
                </div>
              </div>

              {/* Greeting Letter Body */}
              <div className="px-6 py-10 sm:px-14 sm:py-14">
                <div className="mx-auto max-w-[58ch] text-center">
                  <motion.p
                    {...fadeOnly(0.58, 0.6)}
                    className="font-serif text-lg italic text-np-subtle"
                  >
                    Warm wishes to our clients, teachers, mentors, partners &amp; friends
                  </motion.p>
                  <motion.h2
                    {...reveal(0.66, 10, 0.7)}
                    className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-np-black sm:text-4xl"
                  >
                    Happy New Year{' '}
                    <span className="np-gold-shimmer">{brand.yearLabel}</span>
                  </motion.h2>

                  <div className="mt-8 space-y-5 font-serif text-[18px] leading-[1.82] text-np-ink sm:text-[19.5px]">
                    {messageParagraphs.map((para, idx) => (
                      <motion.p
                        key={idx}
                        {...reveal(0.78 + Math.min(idx, 5) * 0.14, 10, 0.65)}
                        className="whitespace-pre-line"
                      >
                        {para}
                      </motion.p>
                    ))}
                  </div>

                  {/* Closing Signature with Celebrating Mascot */}
                  <motion.div
                    {...reveal(0.95 + Math.min(messageParagraphs.length, 4) * 0.12, 10, 0.65)}
                    className="mt-11 flex flex-col items-center gap-4 border-t border-np-rule pt-8 sm:flex-row sm:justify-center sm:gap-7"
                  >
                    <NewsPercentMascot pose="celebrate" size={78} interactive />
                    <div className="text-center sm:text-left">
                      <p className="font-serif text-lg italic text-np-muted">{brand.closingLabel}</p>
                      <p className="mt-1.5 font-sans text-sm font-extrabold uppercase tracking-[0.18em] text-np-black">
                        {brand.senderName}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-np-subtle">
                        <span className="inline-block h-[2px] w-6 bg-np-yellow" />
                        <span>{brand.tagline}</span>
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>

              <motion.div
                {...drawRule(0.32, 'left')}
                className="np-border-shimmer h-[4px] bg-np-yellow"
              />
            </motion.article>
          </div>
        </section>

        {/* 2. INTRODUCING NEWSPERCENT SCHOLARS */}
        <section id="scholars" className="border-t border-np-rule bg-white py-16 sm:py-24">
          <div className="np-container">
            <div className="mx-auto max-w-5xl">
              <motion.div {...inViewReveal(0)} className="border-b-2 border-np-charcoal pb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-block bg-np-yellow px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-np-black">
                    New Initiative
                  </span>
                  <span className="np-eyebrow">Discover. Connect. Collaborate. Inspire.</span>
                </div>

                <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-np-black sm:text-5xl">
                  Introducing NewsPercent Scholars
                </h2>

                <div className="mt-6 grid gap-6 font-serif text-[18px] leading-[1.78] text-np-ink lg:grid-cols-12">
                  <p className="lg:col-span-7">
                    NewsPercent Scholars is a student-focused platform created to bring talented,
                    ambitious and innovative students together with opportunities, people and ideas
                    that can shape their future.
                  </p>
                  <p className="border-l-2 border-np-yellow pl-5 text-[17px] text-np-muted lg:col-span-5">
                    We believe every student has a story worth sharing, an achievement worth
                    recognising and an idea worth exploring.
                  </p>
                </div>

                <p className="mt-5 max-w-[78ch] text-sm leading-relaxed text-np-muted">
                  Our goal is to create a space where students can showcase their achievements,
                  talents, projects, innovations, experiences and personal journeys while
                  connecting with a wider community of learners, creators and professionals.
                </p>
              </motion.div>

              <div className="pt-12">
                <motion.p {...inViewReveal(0)} className="np-eyebrow mb-7">
                  What We Aim to Build
                </motion.p>
                <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {SCHOLARS_PILLARS.map((item, idx) => (
                    <motion.div
                      key={item.number}
                      {...inViewReveal(idx * 0.06, 12)}
                      className="border-t border-np-rule pt-5"
                    >
                      <span className="font-mono text-xs font-bold text-np-charcoal">
                        <span className="border-b-2 border-np-yellow pb-0.5">{item.number}</span>
                      </span>
                      <h3 className="mt-3 font-serif text-[21px] font-medium leading-snug text-np-black">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-np-muted">{item.body}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="mt-14 grid gap-6 border-t border-np-rule pt-12 md:grid-cols-2">
                <motion.div {...inViewReveal(0, 12)} className="border border-np-rule bg-np-ivory p-7">
                  <p className="np-eyebrow">Our Vision</p>
                  <p className="mt-3 font-serif text-[18px] leading-[1.7] text-np-ink">
                    To build a connected ecosystem where talent matters more than background, ideas
                    receive attention and students have opportunities to learn, collaborate and grow
                    beyond the boundaries of their institutions.
                  </p>
                </motion.div>

                <motion.div {...inViewReveal(0.08, 12)} className="border border-np-rule bg-np-ivory p-7">
                  <p className="np-eyebrow">Our Mission</p>
                  <p className="mt-3 font-serif text-[18px] leading-[1.7] text-np-ink">
                    To bridge the gap between students, educational institutions, innovators,
                    entrepreneurs and industry leaders by creating meaningful connections and
                    providing a platform for discovery, recognition and collaboration.
                  </p>
                </motion.div>
              </div>

              <motion.div
                {...inViewReveal(0.08, 12)}
                className="mt-10 flex flex-col items-center gap-5 border-l-4 border-np-yellow bg-np-beige/60 px-6 py-6 sm:flex-row sm:justify-between sm:px-8"
              >
                <div>
                  <p className="font-serif text-xl font-medium leading-snug text-np-black sm:text-2xl">
                    Your journey deserves to be seen. Your ideas deserve a chance. Your potential
                    deserves a platform.
                  </p>
                  <p className="mt-2.5 text-xs font-bold uppercase tracking-[0.16em] text-np-muted">
                    NewsPercent Scholars — Where Student Potential Meets Opportunity.
                  </p>
                </div>
                <NewsPercentMascot pose="thumbs-up" size={82} interactive className="shrink-0" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. ABOUT NEWSPERCENT */}
        <section id="about" className="border-t border-np-rule bg-np-beige/55 py-16 sm:py-24">
          <div className="np-container">
            <div className="mx-auto max-w-5xl">
              <motion.div
                {...inViewReveal(0)}
                className="grid gap-10 lg:grid-cols-12 lg:items-start"
              >
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] w-10 bg-np-yellow" />
                    <span className="np-eyebrow">About NewsPercent</span>
                  </div>
                  <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-[-0.02em] text-np-black sm:text-5xl">
                    A Movement Against Noisy Media.
                  </h2>
                  <div className="mt-7 flex items-center gap-4 border-t border-np-rule pt-6">
                    <NewsPercentMascot pose="look-name" size={76} interactive className="shrink-0" />
                    <div>
                      <img
                        src={LOGO_SRC}
                        alt="NewsPercent emblem"
                        className="mb-2 h-8 w-8 bg-np-black object-cover"
                      />
                      <p className="text-xs leading-relaxed text-np-muted">
                        Youth-led digital media built on accuracy, clarity, and responsible
                        storytelling.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-5 font-serif text-[18px] leading-[1.78] text-np-ink lg:col-span-7">
                  <p>
                    <strong className="font-semibold text-np-black">NewsPercent</strong> is a
                    youth-led digital media initiative built with a simple belief: journalism
                    should inform, not overwhelm.
                  </p>
                  <p>
                    In a world filled with endless information, misinformation and unnecessary
                    noise, we aim to make news more accessible, understandable and meaningful.
                  </p>
                  <p>
                    We focus on delivering relevant, reliable and engaging stories across the
                    topics that shape our lives and future.
                  </p>

                  <div className="pt-2">
                    <p className="np-eyebrow mb-3">What We Cover</p>
                    <div className="flex flex-wrap gap-2 font-sans">
                      {COVERAGE_BEATS.map((beat) => (
                        <span
                          key={beat}
                          className="border border-np-rule bg-white px-3 py-1 text-xs font-semibold text-np-charcoal transition-colors duration-200 hover:border-np-charcoal"
                        >
                          {beat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="mt-14 grid gap-6 border-t border-np-rule pt-12 md:grid-cols-2">
                <motion.div
                  {...inViewReveal(0, 12)}
                  className="border-t-2 border-np-charcoal bg-white p-7"
                >
                  <p className="np-eyebrow">Our Mission</p>
                  <p className="mt-3 font-serif text-[17.5px] leading-[1.75] text-np-ink">
                    Our mission is to make information meaningful by delivering news that is clear,
                    relevant, responsible and accessible to everyone.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-np-muted">
                    We believe that young voices, fresh perspectives and responsible journalism can
                    contribute to a better-informed society.
                  </p>
                </motion.div>

                <motion.div
                  {...inViewReveal(0.08, 12)}
                  className="border-t-2 border-np-yellow bg-white p-7"
                >
                  <p className="np-eyebrow">Our Vision</p>
                  <p className="mt-3 font-serif text-[17.5px] leading-[1.75] text-np-ink">
                    To build a trusted, independent and innovative digital media platform that
                    connects people with the stories that matter and creates opportunities for the
                    next generation of media professionals.
                  </p>
                </motion.div>
              </div>

              <div className="mt-14 border-t border-np-rule pt-12">
                <motion.p {...inViewReveal(0)} className="np-eyebrow mb-6">
                  What Makes Us Different
                </motion.p>
                <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
                  {DIFFERENTIATORS.map((item, idx) => (
                    <motion.div
                      key={item.title}
                      {...inViewReveal(idx * 0.05, 10)}
                      className="border-l-2 border-np-yellow pl-4"
                    >
                      <h3 className="text-sm font-bold text-np-black">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-np-muted">{item.body}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <motion.div
                {...inViewReveal(0.06, 12)}
                className="mt-14 flex flex-col justify-between gap-6 border border-np-rule bg-white p-7 sm:p-9 lg:flex-row lg:items-center"
              >
                <div className="max-w-2xl">
                  <p className="np-eyebrow">Our Commitment</p>
                  <p className="mt-3 font-serif text-[18px] leading-[1.75] text-np-ink">
                    We are committed to responsible journalism, transparent sourcing and continuous
                    improvement. We recognise that trust is earned through consistency,
                    accountability and accuracy.
                  </p>
                  <p className="mt-3 text-sm font-medium text-np-muted">
                    NewsPercent is more than a digital news initiative. It is an effort to create a
                    more informed generation.
                  </p>
                  <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-np-black">
                    NewsPercent — A Movement Against Noisy Media.
                  </p>
                </div>
                <div className="shrink-0">
                  <motion.a
                    {...buttonMotion}
                    href="https://newspercent.com"
                    target="_blank"
                    rel="noreferrer"
                    className="np-btn-primary"
                  >
                    <span>Visit NewsPercent.com</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.a>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 4. FOLLOW NEWSPERCENT & WHATSAPP CONNECT */}
        <section id="follow" className="border-t border-np-rule bg-white py-16 sm:py-20">
          <div className="np-container">
            <div className="mx-auto max-w-5xl">
              <motion.div
                {...inViewReveal(0)}
                className="flex flex-col justify-between gap-6 border-b border-np-rule pb-8 sm:flex-row sm:items-end"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] w-10 bg-np-yellow" />
                    <span className="np-eyebrow">Stay Connected</span>
                  </div>
                  <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.02em] text-np-black">
                    Follow NewsPercent
                  </h2>
                  <p className="mt-2 text-sm text-np-muted">
                    Stay informed. Stay connected. Be part of the conversation.
                  </p>
                </div>

                <motion.a
                  {...buttonMotion}
                  href={buildWhatsAppConnectUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#1A7F37] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#14652B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Connect on WhatsApp ({NEWSPERCENT_WHATSAPP_DISPLAY})</span>
                </motion.a>
              </motion.div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {NEWSPERCENT_SOCIALS.map((social, idx) => (
                  <motion.a
                    key={social.id}
                    {...inViewReveal(idx * 0.06, 10)}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="np-social-link group flex flex-col justify-between border border-np-rule bg-np-ivory p-5 hover:border-np-black hover:bg-white"
                  >
                    <div className="flex items-center justify-between text-np-charcoal">
                      <span className="flex h-9 w-9 items-center justify-center bg-np-black text-white transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-np-yellow group-hover:text-np-black">
                        <SocialIcon id={social.id} />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-np-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-np-black" />
                    </div>
                    <div className="mt-5">
                      <h3 className="font-sans text-sm font-bold text-np-black">{social.name}</h3>
                      <p className="mt-1 text-xs text-np-muted">{social.subtitle}</p>
                    </div>
                  </motion.a>
                ))}
              </div>
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-np-sand pt-8 sm:flex-row">
                <NewsPercentMascot
                  pose="goodbye"
                  size={84}
                  speech="Wishing you a wonderful year ahead!"
                  speechSide="right"
                  speechDelay={0.25}
                />
                <p className="text-center text-xs font-medium text-np-muted sm:text-right">
                  Tap our journalist mascot anytime for a cheerful New Year wave.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-np-rule bg-np-ivory py-10">
        <div className="np-container flex flex-col items-center justify-between gap-4 sm:flex-row">
          <BrandLogo compact showTagline />
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold uppercase tracking-[0.12em] text-np-muted">
            <a href="#greetings" className="transition-colors hover:text-np-black">
              Greetings
            </a>
            <a href="#scholars" className="transition-colors hover:text-np-black">
              Scholars
            </a>
            <a href="#about" className="transition-colors hover:text-np-black">
              About Us
            </a>
            <a href="#follow" className="transition-colors hover:text-np-black">
              Follow
            </a>
            <a
              href="https://newspercent.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-np-black"
            >
              newspercent.com
            </a>
            <Link to="/admin/login" className="transition-colors hover:text-np-black">
              Admin
            </Link>
          </div>
        </div>
        <div className="np-container mt-6 border-t border-np-sand pt-5 text-center text-[11px] tracking-[0.06em] text-np-subtle">
          © {brand.yearLabel} NewsPercent · {brand.tagline}
        </div>
      </footer>

      <NewYearMusicPlayer />
    </div>
  );
}
