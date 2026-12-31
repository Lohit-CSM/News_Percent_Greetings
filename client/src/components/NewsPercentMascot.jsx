import { useId, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Original NewsPercent Brand Mascot — "Pip"
 * A friendly, intelligent young digital journalist styled with soft 3D-inspired
 * shading in official NewsPercent brand colors:
 *   Yellow: #FFD400 | Black: #000000 | White: #FFFFFF | Charcoal: #212529
 *
 * Character identity (face, hair, proportions, black & yellow press jacket,
 * N% chest mark, press badge lanyard) stays 100% consistent across all poses.
 *
 * Poses:
 *  - "wave"       : Friendly welcoming wave
 *  - "celebrate"  : Arms up celebrating 2027 with tiny golden stars
 *  - "look-name"  : Head/eyes gaze slightly toward the recipient's name + mini mic
 *  - "point"      : Points gently toward the greeting message
 *  - "card"       : Holds a crisp NewsPercent 2027 greeting card
 *  - "share"      : Holds a black & yellow share icon badge
 *  - "thumbs-up"  : Encouraging thumbs-up gesture + mini mic
 *  - "goodbye"    : Warm farewell wave
 */
export function NewsPercentMascot({
  pose = 'wave',
  size = 132,
  speech = '',
  speechSide = 'right',
  speechDelay = 0.7,
  className = '',
  interactive = true,
  facing = 'right'
}) {
  const prefersReduced = useReducedMotion();
  const [tapped, setTapped] = useState(false);

  const handleInteract = () => {
    if (!interactive || prefersReduced) return;
    setTapped(true);
    setTimeout(() => setTapped(false), 950);
  };

  // Consistent gaze shifts per pose
  const isLookingRight = pose === 'look-name' || pose === 'point';
  const isWaving = pose === 'wave' || pose === 'goodbye';
  const isCelebrating = pose === 'celebrate';
  const isJoyful = pose === 'celebrate' || pose === 'thumbs-up' || tapped;

  const eyeShiftX = isLookingRight ? (facing === 'left' ? -2.6 : 2.6) : 0;
  const eyeShiftY = pose === 'card' ? 1.5 : isCelebrating ? -1 : 0;
  const headTilt =
    pose === 'wave'
      ? -4
      : pose === 'goodbye'
        ? 4
        : pose === 'look-name'
          ? facing === 'left'
            ? -5
            : 5
          : pose === 'point'
            ? 3
            : pose === 'thumbs-up'
              ? -2
              : 0;

  // Unique gradient ID prefix per instance so multiple mascots on one page never clash
  const reactId = useId().replace(/:/g, '');
  const uid = `np-m-${pose}-${reactId}`;

  const renderBubble = () => {
    if (!speech) return null;

    const sideClasses =
      speechSide === 'top'
        ? 'mb-2 text-center'
        : speechSide === 'left'
          ? 'mr-2 sm:mr-3 text-right'
          : 'ml-2 sm:ml-3 text-left';

    return (
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, delay: speechDelay, ease: EDITORIAL_EASE }}
        className={`relative max-w-[205px] border border-np-charcoal bg-white px-3.5 py-2 text-[12px] font-semibold leading-snug text-np-charcoal shadow-paper ${sideClasses}`}
      >
        <span className="absolute inset-x-0 top-0 h-[2.5px] bg-np-yellow" aria-hidden="true" />
        <span>{speech}</span>
      </motion.div>
    );
  };

  const containerLayout =
    speechSide === 'top'
      ? 'flex-col-reverse items-center'
      : speechSide === 'left'
        ? 'flex-row-reverse items-center'
        : 'flex-row items-center';

  return (
    <div className={`inline-flex ${containerLayout} ${className}`}>
      <motion.button
        type="button"
        onClick={handleInteract}
        aria-label={`NewsPercent journalist mascot (${pose.replace('-', ' ')})`}
        whileHover={interactive && !prefersReduced ? { y: -3 } : undefined}
        whileTap={interactive && !prefersReduced ? { scale: 0.96 } : undefined}
        animate={
          tapped && !prefersReduced
            ? { y: [0, -7, 0], rotate: [0, -3, 3, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
        className={`relative shrink-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-np-yellow focus-visible:ring-offset-2 ${
          interactive ? 'cursor-pointer' : 'cursor-default'
        }`}
        style={{ width: size, height: Math.round(size * 1.12) }}
      >
        {/* Subtle tap sparkle burst (3 minimal golden stars) */}
        <AnimatePresence>
          {(tapped || isCelebrating) && !prefersReduced && (
            <motion.svg
              key={tapped ? 'tap-burst' : 'cel-stars'}
              viewBox="0 0 180 202"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              aria-hidden="true"
            >
              <g fill="#FFD400">
                <path
                  d="M28 32 l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5 z"
                  className="np-star-twinkle"
                />
                <path
                  d="M154 28 l3 7.5 l7.5 3 l-7.5 3 l-3 7.5 l-3 -7.5 l-7.5 -3 l7.5 -3 z"
                  className="np-star-twinkle-delay"
                />
                <circle cx="152" cy="64" r="3" opacity="0.85" />
                <circle cx="24" cy="68" r="2.5" opacity="0.7" />
              </g>
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Main 3D-Inspired Character Vector */}
        <svg
          viewBox="0 0 180 202"
          className="h-full w-full overflow-visible select-none"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Soft warm ground shadow */}
            <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            {/* 3D-like warm skin shading */}
            <radialGradient id={`${uid}-skin`} cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFE1C4" />
              <stop offset="65%" stopColor="#F5C396" />
              <stop offset="100%" stopColor="#E1A575" />
            </radialGradient>
            {/* Glossy espresso hair */}
            <linearGradient id={`${uid}-hair`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2F3338" />
              <stop offset="55%" stopColor="#141619" />
              <stop offset="100%" stopColor="#000000" />
            </linearGradient>
            {/* Branded black editorial jacket */}
            <linearGradient id={`${uid}-jacket`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#32373E" />
              <stop offset="52%" stopColor="#1B1E22" />
              <stop offset="100%" stopColor="#050506" />
            </linearGradient>
            {/* Vibrant NewsPercent Yellow hoodie/collar */}
            <linearGradient id={`${uid}-yellow`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE047" />
              <stop offset="60%" stopColor="#FFD400" />
              <stop offset="100%" stopColor="#E0B600" />
            </linearGradient>
            {/* Clean white inner shirt / badge */}
            <linearGradient id={`${uid}-white`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#ECEAE4" />
            </linearGradient>
          </defs>

          {/* Ground Contact Shadow */}
          <ellipse cx="90" cy="191" rx="46" ry="8" fill={`url(#${uid}-shadow)`} />

          {/* Legs & Clean Sneakers */}
          <g>
            {/* Left leg */}
            <rect x="64" y="156" width="18" height="24" rx="7" fill="#212529" />
            <path d="M58 179 c0 -6 6 -9 14 -9 h12 c5 0 8 4 8 8 v3 c0 3 -2 4 -5 4 h-25 c-3 0 -4 -2 -4 -6 z" fill="#111111" />
            <rect x="60" y="182" width="30" height="3.5" rx="1.5" fill="#FFD400" />
            {/* Right leg */}
            <rect x="98" y="156" width="18" height="24" rx="7" fill="#212529" />
            <path d="M90 179 c0 -5 4 -9 10 -9 h12 c8 0 14 3 14 9 c0 4 -1 6 -4 6 h-27 c-3 0 -5 -1 -5 -6 z" fill="#111111" />
            <rect x="92" y="182" width="30" height="3.5" rx="1.5" fill="#FFD400" />
          </g>

          {/* Torso: Black Press Jacket + Yellow Hood Trim + White Shirt + N% Mark */}
          <g>
            {/* Yellow inner hoodie / shoulder stripe */}
            <path
              d="M52 120 c0 -16 14 -24 38 -24 s38 8 38 24 v38 c0 6 -5 10 -12 10 h-52 c-7 0 -12 -4 -12 -10 z"
              fill={`url(#${uid}-jacket)`}
            />
            {/* Yellow side zipper & trim */}
            <path
              d="M53 121 c1 -13 13 -21 37 -21 s36 8 37 21 v4 h-10 c-4 -9 -13 -14 -27 -14 s-23 5 -27 14 h-10 z"
              fill={`url(#${uid}-yellow)`}
              opacity="0.96"
            />
            {/* White crisp collar V */}
            <path d="M74 103 h32 l-16 28 z" fill={`url(#${uid}-white)`} />
            {/* Jacket lapels */}
            <path d="M74 103 l-11 21 l17 10 l-10 -31 z" fill="#181B1F" />
            <path d="M106 103 l11 21 l-17 10 l10 -31 z" fill="#181B1F" />
            {/* Front center yellow stripe */}
            <rect x="88" y="131" width="4" height="37" rx="2" fill="#FFD400" />

            {/* NewsPercent N% Chest Badge (right chest) */}
            <g transform="translate(101, 130)">
              <rect width="20" height="16" rx="3" fill="#000000" stroke="#FFD400" strokeWidth="1.2" />
              <text
                x="10"
                y="11.5"
                textAnchor="middle"
                fontFamily="Plus Jakarta Sans, Arial, sans-serif"
                fontWeight="800"
                fontSize="8.5"
              >
                <tspan fill="#FFFFFF">N</tspan>
                <tspan fill="#FFD400">%</tspan>
              </text>
            </g>

            {/* Yellow Press Badge Lanyard (left chest) */}
            {pose !== 'card' && (
              <g>
                <path d="M76 103 l-6 31" stroke="#FFD400" strokeWidth="2.4" strokeLinecap="round" />
                <g transform="translate(61, 132) rotate(-5)">
                  <rect width="16" height="20" rx="2.5" fill="#FFFFFF" stroke="#212529" strokeWidth="1.2" />
                  <rect width="16" height="5.5" rx="1.5" fill="#FFD400" />
                  <rect x="3" y="8.5" width="10" height="2.2" rx="1" fill="#212529" />
                  <rect x="3" y="12.5" width="7" height="1.8" rx="0.9" fill="#7D786D" />
                </g>
              </g>
            )}
          </g>

          {/* Left Arm (character's right / viewer's left) */}
          <g>
            {pose === 'celebrate' ? (
              <motion.g
                animate={
                  prefersReduced
                    ? undefined
                    : { rotate: [0, -7, 0] }
                }
                transition={{ duration: 1.6, repeat: 2, ease: 'easeInOut' }}
                style={{ transformOrigin: '54px 116px' }}
              >
                <path d="M56 117 Q38 100 32 76" stroke={`url(#${uid}-jacket)`} strokeWidth="15" strokeLinecap="round" fill="none" />
                <path d="M36 86 Q34 80 32 76" stroke="#FFD400" strokeWidth="15" strokeLinecap="round" fill="none" />
                <circle cx="31" cy="70" r="8" fill={`url(#${uid}-skin)`} />
              </motion.g>
            ) : pose === 'look-name' || pose === 'thumbs-up' ? (
              /* Holding sleek NewsPercent mini microphone */
              <g>
                <path d="M56 118 Q40 132 42 146" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="43" cy="147" r="7.2" fill={`url(#${uid}-skin)`} />
                {/* Mini journalist mic */}
                <g transform="translate(33, 122) rotate(-18)">
                  <rect x="4" y="11" width="5.5" height="18" rx="2.5" fill="#212529" />
                  <rect x="3" y="18" width="7.5" height="5" rx="1" fill="#FFD400" />
                  <circle cx="6.75" cy="7.5" r="7" fill="#000000" stroke="#3D4249" strokeWidth="1" />
                  <circle cx="4.5" cy="5.5" r="1.5" fill="#FFFFFF" opacity="0.28" />
                </g>
              </g>
            ) : pose === 'card' ? (
              <path d="M56 118 Q42 135 58 144" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
            ) : (
              /* Relaxed resting arm holding mini yellow notebook edge */
              <g>
                <path d="M56 118 Q41 133 45 152" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M44 148 Q45 151 45 153" stroke="#FFD400" strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="46" cy="154" r="7.2" fill={`url(#${uid}-skin)`} />
              </g>
            )}
          </g>

          {/* Right Arm (character's left / viewer's right) — Expressive Action Hand */}
          <g>
            {isWaving ? (
              <motion.g
                animate={
                  prefersReduced
                    ? undefined
                    : pose === 'wave'
                      ? { rotate: [0, -14, 10, -10, 6, 0] }
                      : { rotate: [0, -11, 9, -8, 0] }
                }
                transition={{
                  duration: pose === 'wave' ? 1.8 : 2.1,
                  delay: pose === 'wave' ? 0.35 : 0.2,
                  repeat: tapped ? 1 : 0,
                  ease: 'easeInOut'
                }}
                style={{ transformOrigin: '126px 116px' }}
              >
                <path d="M124 117 Q144 102 150 76" stroke={`url(#${uid}-jacket)`} strokeWidth="15" strokeLinecap="round" fill="none" />
                <path d="M148 85 Q149 80 150 76" stroke="#FFD400" strokeWidth="15" strokeLinecap="round" fill="none" />
                {/* Friendly waving hand */}
                <circle cx="151" cy="70" r="8.2" fill={`url(#${uid}-skin)`} />
                <ellipse cx="143" cy="69" rx="3.2" ry="5" transform="rotate(-32 143 69)" fill={`url(#${uid}-skin)`} />
              </motion.g>
            ) : pose === 'celebrate' ? (
              <motion.g
                animate={prefersReduced ? undefined : { rotate: [0, 7, 0] }}
                transition={{ duration: 1.6, repeat: 2, ease: 'easeInOut' }}
                style={{ transformOrigin: '126px 116px' }}
              >
                <path d="M124 117 Q142 100 148 76" stroke={`url(#${uid}-jacket)`} strokeWidth="15" strokeLinecap="round" fill="none" />
                <path d="M144 86 Q146 80 148 76" stroke="#FFD400" strokeWidth="15" strokeLinecap="round" fill="none" />
                <circle cx="149" cy="70" r="8" fill={`url(#${uid}-skin)`} />
              </motion.g>
            ) : pose === 'point' ? (
              <motion.g
                animate={prefersReduced ? undefined : { x: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: 1, ease: 'easeInOut' }}
              >
                <path d="M124 117 Q145 119 162 114" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M153 116 L161 114" stroke="#FFD400" strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="163" cy="113" r="6.8" fill={`url(#${uid}-skin)`} />
                {/* Index finger pointing */}
                <rect x="165" y="109" width="11" height="5" rx="2.5" fill={`url(#${uid}-skin)`} />
              </motion.g>
            ) : pose === 'thumbs-up' ? (
              <motion.g
                animate={prefersReduced ? undefined : { y: [0, -3, 0] }}
                transition={{ duration: 0.9, delay: 0.25, ease: EDITORIAL_EASE }}
              >
                <path d="M124 118 Q144 126 150 112" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M148 117 L150 112" stroke="#FFD400" strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="151" cy="108" r="7.5" fill={`url(#${uid}-skin)`} />
                {/* Crisp thumb up */}
                <rect x="147.5" y="94" width="5.5" height="12" rx="2.8" fill={`url(#${uid}-skin)`} />
              </motion.g>
            ) : pose === 'share' ? (
              <g>
                <path d="M124 118 Q144 124 150 105" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="150" cy="104" r="7.2" fill={`url(#${uid}-skin)`} />
                {/* Sleek Share Badge */}
                <g transform="translate(136, 66)">
                  <rect width="32" height="32" rx="8" fill="#000000" stroke="#FFD400" strokeWidth="2" />
                  <circle cx="22" cy="10" r="3" fill="#FFD400" />
                  <circle cx="10" cy="16" r="3" fill="#FFFFFF" />
                  <circle cx="22" cy="22" r="3" fill="#FFD400" />
                  <line x1="12.6" y1="14.7" x2="19.4" y2="11.3" stroke="#FFFFFF" strokeWidth="2" />
                  <line x1="12.6" y1="17.3" x2="19.4" y2="20.7" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              </g>
            ) : pose === 'card' ? (
              <path d="M124 118 Q138 135 122 144" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
            ) : (
              /* Friendly resting right arm (look-name) */
              <g>
                <path d="M124 118 Q139 133 135 152" stroke={`url(#${uid}-jacket)`} strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="134" cy="154" r="7.2" fill={`url(#${uid}-skin)`} />
              </g>
            )}
          </g>

          {/* Held New Year 2027 Greeting Card (for "card" pose) */}
          {pose === 'card' && (
            <motion.g
              initial={prefersReduced ? false : { y: 4, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              transform="translate(52, 122) rotate(-3)"
            >
              <rect width="76" height="48" rx="4" fill="#FFFFFF" stroke="#212529" strokeWidth="2" />
              <rect width="76" height="8" rx="2" fill="#FFD400" />
              <text
                x="38"
                y="26"
                textAnchor="middle"
                fontFamily="Newsreader, Georgia, serif"
                fontWeight="600"
                fontSize="16"
                fill="#000000"
              >
                2027
              </text>
              <rect x="20" y="31" width="36" height="2.5" rx="1" fill="#FFD400" />
              <text
                x="38"
                y="41.5"
                textAnchor="middle"
                fontFamily="Plus Jakarta Sans, Arial, sans-serif"
                fontWeight="700"
                fontSize="6.5"
                letterSpacing="0.8"
                fill="#5F6368"
              >
                NEWSPERCENT
              </text>
              {/* Both little hands gripping card edges */}
              <circle cx="2" cy="24" r="6.8" fill={`url(#${uid}-skin)`} />
              <circle cx="74" cy="24" r="6.8" fill={`url(#${uid}-skin)`} />
            </motion.g>
          )}

          {/* Neck */}
          <rect x="82" y="90" width="16" height="14" rx="5" fill="#E8B285" />

          {/* Expressive Head (identical silhouette across all poses) */}
          <motion.g
            animate={
              prefersReduced
                ? undefined
                : { rotate: tapped ? headTilt + 4 : headTilt }
            }
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: '90px 92px' }}
          >
            {/* Ears */}
            <circle cx="47" cy="64" r="8.5" fill="#EBB487" />
            <circle cx="47.5" cy="64" r="4.2" fill="#D9986B" opacity="0.55" />
            <circle cx="133" cy="64" r="8.5" fill="#EBB487" />
            <circle cx="132.5" cy="64" r="4.2" fill="#D9986B" opacity="0.55" />

            {/* Soft rounded 3D-like face */}
            <ellipse cx="90" cy="62" rx="43" ry="38" fill={`url(#${uid}-skin)`} />

            {/* Stylish young journalist hair (consistent signature swoosh + subtle highlight) */}
            <path
              d="M46 58 c-1 -28 20 -42 44 -42 c26 0 46 14 44 43 c-3 -13 -11 -21 -23 -23 c-15 -2 -26 5 -41 2 c-11 -2 -19 8 -24 20 z"
              fill={`url(#${uid}-hair)`}
            />
            {/* Signature playful side tuft */}
            <path d="M74 18 c8 -9 24 -8 30 2 c-9 -3 -19 -2 -30 -2 z" fill="#23272D" />
            {/* Glossy hair specular highlight */}
            <path
              d="M66 28 c9 -6 22 -7 33 -3"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.16"
              fill="none"
            />

            {/* Soft rosy cheeks */}
            <ellipse cx="64" cy="73" rx="7.5" ry="4.2" fill="#F29F8F" opacity="0.38" />
            <ellipse cx="116" cy="73" rx="7.5" ry="4.2" fill="#F29F8F" opacity="0.38" />

            {/* Expressive Eyebrows */}
            <path
              d={isJoyful ? 'M63 49 Q71 43 79 48' : 'M63 50 Q71 46 79 50'}
              stroke="#212529"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={isJoyful ? 'M101 48 Q109 43 117 49' : 'M101 50 Q109 46 117 50'}
              stroke="#212529"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />

            {/* Large Expressive Eyes with natural periodic blink */}
            <g className={prefersReduced ? '' : 'np-mascot-eyes'}>
              {/* Left Eye */}
              <g transform={`translate(${eyeShiftX}, ${eyeShiftY})`}>
                <ellipse cx="71" cy="62" rx="7.6" ry="8.4" fill="#181A1D" />
                <circle cx="73.5" cy="59" r="2.7" fill="#FFFFFF" />
                <circle cx="68.5" cy="65" r="1.2" fill="#FFFFFF" opacity="0.7" />
              </g>
              {/* Right Eye */}
              {pose === 'share' ? (
                /* Friendly subtle wink for share pose */
                <path
                  d="M102 63 Q109 56 116 63"
                  stroke="#181A1D"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <g transform={`translate(${eyeShiftX}, ${eyeShiftY})`}>
                  <ellipse cx="109" cy="62" rx="7.6" ry="8.4" fill="#181A1D" />
                  <circle cx="111.5" cy="59" r="2.7" fill="#FFFFFF" />
                  <circle cx="106.5" cy="65" r="1.2" fill="#FFFFFF" opacity="0.7" />
                </g>
              )}
            </g>

            {/* Cute subtle nose */}
            <path
              d="M88 67 q2 3.5 4 0"
              stroke="#C98A60"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />

            {/* Warm Smile */}
            {isJoyful ? (
              <g>
                <path d="M77 75 Q90 90 103 75 Z" fill="#212529" />
                <path d="M81 77 Q90 80 99 77" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                <path d="M84 82 Q90 85 96 82" fill="#E67A72" />
              </g>
            ) : (
              <path
                d="M78 76 Q90 86 102 76"
                stroke="#212529"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            )}

            {/* Stylish thin modern editorial glasses (distinctive NewsPercent brand trait!) */}
            <g fill="none" stroke="#212529" strokeWidth="2.1" opacity="0.92">
              <circle cx="71" cy="62" r="12.5" />
              <circle cx="109" cy="62" r="12.5" />
              <path d="M83.5 61 Q90 58.5 96.5 61" />
              <line x1="58.5" y1="60" x2="48.5" y2="58" />
              <line x1="121.5" y1="60" x2="131.5" y2="58" />
              {/* Tiny yellow temple accent dots */}
              <circle cx="58.5" cy="59.8" r="1.6" fill="#FFD400" stroke="none" />
              <circle cx="121.5" cy="59.8" r="1.6" fill="#FFD400" stroke="none" />
            </g>
          </motion.g>
        </svg>
      </motion.button>

      {renderBubble()}
    </div>
  );
}
