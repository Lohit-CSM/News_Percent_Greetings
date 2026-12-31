import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Share2,
  Copy,
  Check,
  Download,
  Loader2,
  MessageCircle,
  ArrowLeft
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { GreetingCardView } from '../components/GreetingCardView.jsx';
import { downloadGreetingCardImage } from '../components/CardCanvasExport.js';
import { AmbientParticles } from '../components/AmbientParticles.jsx';
import { NewsPercentMascot } from '../components/NewsPercentMascot.jsx';
import { NewYearMusicPlayer } from '../components/NewYearMusicPlayer.jsx';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { useToast } from '../components/Toast.jsx';
import {
  buildWhatsAppShareUrl,
  buildWhatsAppConnectUrl,
  NEWSPERCENT_WHATSAPP_DISPLAY,
  NEWSPERCENT_SOCIALS,
  copyToClipboard,
  canUseNativeShare,
  nativeShareGreeting
} from '../utils/share.js';
import { getDisplayGreetingUrl } from '../utils/format.js';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function PublicGreetingPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';
  const { showToast } = useToast();
  const prefersReduced = useReducedMotion();

  const [greeting, setGreeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null); // { code, message }
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [actionPose, setActionPose] = useState('share'); // 'share' | 'card' | 'thumbs-up'

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorState(null);

    const query = isPreview ? '?preview=1' : '';
    apiRequest(`/greetings/${encodeURIComponent(slug)}${query}`)
      .then((res) => {
        if (!active) return;
        setGreeting(res.greeting);
        document.title = `Happy New Year 2027, ${res.greeting.fullName} | NewsPercent`;
      })
      .catch((err) => {
        if (!active) return;
        setErrorState({
          code: err?.data?.code || (err?.status === 410 ? 'DISABLED' : 'NOT_FOUND'),
          message: err.message || 'This greeting link is unavailable.'
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, isPreview]);

  const shareUrl = greeting ? getDisplayGreetingUrl(greeting.slug) : '';

  const handleCopyLink = async () => {
    try {
      await copyToClipboard(shareUrl);
      setCopied(true);
      setActionPose('thumbs-up');
      showToast('Greeting link copied to clipboard.');
      setTimeout(() => {
        setCopied(false);
        setActionPose('share');
      }, 2400);
    } catch {
      showToast('Could not copy link automatically.', 'error');
    }
  };

  const handleWhatsAppShare = () => {
    const waUrl = buildWhatsAppShareUrl(shareUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    try {
      await nativeShareGreeting({ fullName: greeting.fullName, shareUrl });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        handleCopyLink();
      }
    }
  };

  const handleDownload = async () => {
    if (!greeting) return;
    setDownloading(true);
    try {
      await downloadGreetingCardImage(greeting);
      showToast('Greeting card image downloaded.');
    } catch (err) {
      showToast(err.message || 'Unable to generate greeting image.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const sectionFade = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: EDITORIAL_EASE }
        };

  const buttonMotion = prefersReduced
    ? {}
    : {
        whileHover: { y: -1 },
        whileTap: { scale: 0.975 },
        transition: { duration: 0.18, ease: 'easeOut' }
      };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-np-ivory px-6">
        <motion.div
          {...(prefersReduced
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 0.5 }
              })}
          className="flex flex-col items-center"
        >
          <BrandLogo compact showTagline={false} />
          <div className="np-rule-loading mt-6 h-[3px] w-20 bg-np-yellow" />
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-np-muted">
            Preparing your greeting…
          </p>
        </motion.div>
      </div>
    );
  }

  if (errorState) {
    return (
      <div className="flex min-h-screen flex-col bg-np-ivory text-np-charcoal">
        <div className="h-[5px] bg-np-black" />
        <div className="h-[3px] bg-np-yellow" />
        <main className="np-container flex flex-1 items-center justify-center py-16">
          <motion.div
            {...sectionFade(0.05)}
            className="w-full max-w-lg border border-np-rule bg-white p-8 text-center shadow-paper sm:p-12"
          >
            <BrandLogo compact showTagline={false} className="justify-center" />
            <div className="mx-auto my-7 h-[3px] w-12 bg-np-yellow" />
            <p className="np-eyebrow">
              {errorState.code === 'DISABLED' ? 'Link Inactive' : 'Greeting Not Found'}
            </p>
            <h1 className="mt-2 font-serif text-3xl text-np-black">
              {errorState.code === 'DISABLED'
                ? 'This greeting is currently unavailable'
                : 'We could not find this greeting link'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-np-muted">{errorState.message}</p>
            <div className="mt-8">
              <Link to="/" className="np-btn-secondary">
                <ArrowLeft className="h-4 w-4" />
                <span>Return to NewsPercent Greetings</span>
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <motion.div
      {...(prefersReduced
        ? {}
        : {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            transition: { duration: 0.55, ease: EDITORIAL_EASE }
          })}
      className="relative min-h-screen overflow-hidden bg-np-ivory text-np-charcoal"
    >
      {/* Subtle floating golden particles in the background */}
      <AmbientParticles />

      {isPreview && (
        <div className="relative z-10 border-b border-np-black bg-np-yellow px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.14em] text-np-black">
          Admin Preview Mode — Visits are not counted in analytics
        </div>
      )}

      <main className="relative z-10 px-4 py-8 sm:px-6 sm:py-14">
        {/* Opening Welcoming Mascot */}
        <div className="mx-auto mb-5 flex max-w-[780px] justify-center sm:justify-start">
          <NewsPercentMascot
            pose="wave"
            size={84}
            speech="Hey! A special greeting just for you!"
            speechSide="right"
            speechDelay={0.35}
          />
        </div>

        <GreetingCardView greeting={greeting} />

        {/* Share & Download Action Bar with Interactive Mascot */}
        <motion.section
          {...sectionFade(0.9)}
          aria-label="Share or download this greeting"
          className="mx-auto mt-8 w-full max-w-[780px] border border-np-rule bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <NewsPercentMascot
                pose={actionPose}
                size={68}
                interactive
                className="shrink-0"
              />
              <div>
                <p className="np-eyebrow">Keep or Share</p>
                <p className="mt-1 text-sm text-np-muted">
                  {actionPose === 'card'
                    ? 'Save your 2027 keepsake card as an image.'
                    : actionPose === 'thumbs-up'
                      ? 'Link copied — share the warmth with friends!'
                      : 'Save a high-resolution keepsake card or share your personalised link.'}
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto sm:justify-end">
              <motion.button
                type="button"
                {...buttonMotion}
                onMouseEnter={() => setActionPose('share')}
                onClick={handleWhatsAppShare}
                className="inline-flex flex-1 items-center justify-center gap-2 bg-[#1A7F37] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#14652B] sm:flex-none"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </motion.button>

              <motion.button
                type="button"
                {...buttonMotion}
                onClick={handleCopyLink}
                className={`np-btn-secondary flex-1 sm:flex-none ${
                  copied ? 'border-emerald-600 bg-emerald-50/70 text-emerald-800' : ''
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="copied"
                      initial={prefersReduced ? false : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4 text-emerald-700" />
                      <span>Copied</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={prefersReduced ? false : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy Link</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.button
                type="button"
                {...buttonMotion}
                onMouseEnter={() => setActionPose('card')}
                onMouseLeave={() => !copied && setActionPose('share')}
                onFocus={() => setActionPose('card')}
                onClick={handleDownload}
                disabled={downloading}
                className="np-btn-accent flex-1 sm:flex-none"
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing…</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Card</span>
                  </>
                )}
              </motion.button>

              {canUseNativeShare() && (
                <motion.button
                  type="button"
                  {...buttonMotion}
                  onMouseEnter={() => setActionPose('share')}
                  onClick={handleNativeShare}
                  className="np-btn-secondary flex-1 sm:flex-none"
                  aria-label="Share using device options"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.section>

        <motion.footer
          {...sectionFade(1.05)}
          className="mx-auto mt-8 max-w-[780px] border border-np-rule bg-white px-5 py-6 text-center sm:px-6"
        >
          <div className="mb-5 flex flex-col items-center justify-center gap-3 border-b border-np-sand pb-5 sm:flex-row sm:justify-between">
            <NewsPercentMascot
              pose="goodbye"
              size={76}
              speech="Wishing you a wonderful year ahead!"
              speechSide="right"
              speechDelay={1.2}
            />
            <motion.a
              {...buttonMotion}
              href={buildWhatsAppConnectUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-np-rule bg-np-ivory px-3.5 py-2 text-xs font-bold text-np-charcoal transition-colors duration-200 hover:border-np-black hover:bg-np-yellow hover:text-np-black"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp: {NEWSPERCENT_WHATSAPP_DISPLAY}</span>
            </motion.a>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:text-left">
            <div>
              <p className="np-eyebrow">Follow NewsPercent</p>
              <p className="mt-1 text-xs text-np-muted">
                Stay informed. Stay connected. Be part of the conversation.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-np-charcoal sm:justify-end">
              {NEWSPERCENT_SOCIALS.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="np-social-link inline-block underline decoration-np-yellow decoration-2 underline-offset-4 hover:text-np-black"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-np-subtle">
            <a
              href="https://newspercent.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-np-black"
            >
              newspercent.com
            </a>{' '}
            · {greeting?.brand?.tagline || 'A Movement Against Noisy Media.'}
          </p>
        </motion.footer>
      </main>

      <NewYearMusicPlayer />
    </motion.div>
  );
}
