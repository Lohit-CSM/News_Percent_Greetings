/**
 * Official NewsPercent Brand Logo
 * Uses the uploaded N% emblem located at /public/newspercent-logo.jpg
 */
export const LOGO_SRC = '/newspercent-logo.jpg';

export function BrandLogo({ compact = false, showTagline = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <img
        src={LOGO_SRC}
        alt="NewsPercent logo"
        className={`shrink-0 object-cover bg-np-black ${
          compact ? 'h-9 w-9' : 'h-12 w-12'
        }`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-sans font-extrabold tracking-[-0.03em] text-np-black ${
            compact ? 'text-[17px]' : 'text-[21px]'
          }`}
        >
          NewsPercent
        </span>
        {showTagline && (
          <span className="mt-1.5 border-t-2 border-np-yellow pt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-np-muted">
            Against Noisy Media
          </span>
        )}
      </div>
    </div>
  );
}
