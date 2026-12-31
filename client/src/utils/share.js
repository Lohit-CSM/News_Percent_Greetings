export const NEWSPERCENT_WHATSAPP_NUMBER = '918179323368';
export const NEWSPERCENT_WHATSAPP_DISPLAY = '+91 81793 23368';

export const NEWSPERCENT_SOCIALS = [
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Follow Our Updates',
    url: 'https://www.instagram.com/news_percent?hvrq=b3c3eDk0dzhnOGlm'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    subtitle: 'Watch & Discover',
    url: 'https://youtube.com/@newspercent?si=34H0fX8Ss6z8aWDx'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    subtitle: 'Connect Professionally',
    url: 'https://www.linkedin.com/company/newspercent/'
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    subtitle: 'Join the Conversation',
    url: 'https://x.com/newspercentnews?s=11'
  }
];

export function buildWhatsAppShareUrl(shareUrl) {
  const text = `I received a personalised New Year 2027 greeting from NewsPercent! Check it out: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppConnectUrl(
  message = 'Hello NewsPercent team, Happy New Year 2027! I would love to connect with you.'
) {
  return `https://wa.me/${NEWSPERCENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  // Fallback for older browsers / non-HTTPS local preview
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textArea);
  return ok;
}

export function canUseNativeShare() {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

export async function nativeShareGreeting({ fullName, shareUrl }) {
  if (!canUseNativeShare()) return false;
  await navigator.share({
    title: `Happy New Year 2027 — ${fullName} | NewsPercent`,
    text: `I received a personalised New Year 2027 greeting from NewsPercent! Check it out: ${shareUrl}`,
    url: shareUrl
  });
  return true;
}
