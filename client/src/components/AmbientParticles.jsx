/**
 * Lightweight, GPU-composited celebratory backdrop for NewsPercent New Year 2027.
 * Combines:
 *  - Soft warm golden ambient corner glows
 *  - Sparse floating golden dust particles
 *  - Delicate 4-point twinkling golden stars
 *  - Minimal floating editorial diamond/dash accents
 *
 * Pure CSS transforms & opacity (zero canvas, zero requestAnimationFrame loops).
 * Automatically hidden under prefers-reduced-motion.
 */
const PARTICLES = [
  { left: '7%', top: '24%', size: 4, opacity: 0.42, drift: '11px', dur: '19s', delay: '0s', desktopOnly: false },
  { left: '15%', top: '66%', size: 3.5, opacity: 0.34, drift: '-9px', dur: '22s', delay: '2.1s', desktopOnly: false },
  { left: '22%', top: '16%', size: 3, opacity: 0.32, drift: '8px', dur: '21s', delay: '4.6s', desktopOnly: true },
  { left: '79%', top: '20%', size: 4.5, opacity: 0.4, drift: '-10px', dur: '20s', delay: '1.1s', desktopOnly: false },
  { left: '89%', top: '50%', size: 3.5, opacity: 0.3, drift: '-7px', dur: '24s', delay: '3.2s', desktopOnly: false },
  { left: '93%', top: '28%', size: 3, opacity: 0.35, drift: '-9px', dur: '18s', delay: '5.8s', desktopOnly: true },
  { left: '11%', top: '44%', size: 2.5, opacity: 0.28, drift: '7px', dur: '25s', delay: '3.9s', desktopOnly: true },
  { left: '84%', top: '78%', size: 4, opacity: 0.34, drift: '-7px', dur: '22s', delay: '0.7s', desktopOnly: false },
  { left: '34%', top: '88%', size: 3, opacity: 0.26, drift: '8px', dur: '24s', delay: '6.8s', desktopOnly: true },
  { left: '66%', top: '10%', size: 3.5, opacity: 0.3, drift: '6px', dur: '22s', delay: '2.6s', desktopOnly: false },
  { left: '4%', top: '82%', size: 3, opacity: 0.32, drift: '9px', dur: '23s', delay: '1.9s', desktopOnly: true },
  { left: '95%', top: '68%', size: 3.5, opacity: 0.28, drift: '-8px', dur: '21s', delay: '4.2s', desktopOnly: true }
];

const STARS = [
  { left: '9%', top: '14%', size: 16, delay: '0.3s', desktopOnly: false },
  { left: '91%', top: '16%', size: 18, delay: '1.6s', desktopOnly: false },
  { left: '13%', top: '56%', size: 12, delay: '2.8s', desktopOnly: true },
  { left: '87%', top: '40%', size: 14, delay: '0.9s', desktopOnly: true },
  { left: '6%', top: '74%', size: 11, delay: '3.4s', desktopOnly: true },
  { left: '92%', top: '78%', size: 13, delay: '2.1s', desktopOnly: false }
];

const SHAPES = [
  { left: '18%', top: '34%', size: 7, dur: '16s', delay: '0.5s' },
  { left: '82%', top: '62%', size: 8, dur: '18s', delay: '2.2s' },
  { left: '75%', top: '12%', size: 6, dur: '15s', delay: '1.4s' }
];

export function AmbientParticles({ className = '', showCelebration = true }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* Soft warm champagne/yellow ambient light glows */}
      {showCelebration && (
        <>
          <div
            className="np-soft-glow absolute -left-24 -top-24 h-80 w-80 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,212,0,0.16) 0%, rgba(255,212,0,0) 70%)'
            }}
          />
          <div
            className="np-soft-glow-delay absolute -right-24 top-1/3 h-96 w-96 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,212,0,0.12) 0%, rgba(255,212,0,0) 72%)'
            }}
          />
        </>
      )}

      {/* Floating golden dust particles */}
      {PARTICLES.map((p, index) => (
        <span
          key={`p-${index}`}
          className={`np-ambient-particle ${p.desktopOnly ? 'hidden sm:block' : ''}`}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            '--np-p-opacity': p.opacity,
            '--np-p-drift': p.drift,
            '--np-p-dur': p.dur,
            '--np-p-delay': p.delay
          }}
        />
      ))}

      {/* Delicate twinkling 4-point golden stars */}
      {showCelebration &&
        STARS.map((s, idx) => (
          <svg
            key={`s-${idx}`}
            viewBox="0 0 24 24"
            className={`np-star-float absolute text-np-yellow ${s.desktopOnly ? 'hidden md:block' : ''}`}
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay
            }}
          >
            <path
              fill="currentColor"
              d="M12 1.5c.6 5.2 5.3 9.9 10.5 10.5-5.2.6-9.9 5.3-10.5 10.5-.6-5.2-5.3-9.9-10.5-10.5C6.7 11.4 11.4 6.7 12 1.5z"
            />
          </svg>
        ))}

      {/* Tiny editorial diamond accents */}
      {showCelebration &&
        SHAPES.map((sh, idx) => (
          <span
            key={`sh-${idx}`}
            className="np-shape-drift absolute hidden border border-np-yellow/60 sm:block"
            style={{
              left: sh.left,
              top: sh.top,
              width: `${sh.size}px`,
              height: `${sh.size}px`,
              animationDuration: sh.dur,
              animationDelay: sh.delay
            }}
          />
        ))}
    </div>
  );
}
