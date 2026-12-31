import { formatSubtitle, getInitials } from '../utils/format.js';

function loadImageCors(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split(/\n+/);
  const lines = [];

  for (let p = 0; p < paragraphs.length; p++) {
    const words = paragraphs[p].trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;

    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    if (p < paragraphs.length - 1) {
      lines.push('');
    }
  }
  return lines;
}

/**
 * Draws a high-resolution (1080 × 1350) editorial PNG greeting card
 * featuring NewsPercent branding, recipient photo (when available),
 * full name, designation, organisation, New Year 2027 message, and tagline.
 */
export async function downloadGreetingCardImage(greeting) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const isPressYellow = greeting.templateId === 'press-yellow';
  const isMonograph = greeting.templateId === 'classic-monograph';

  // Background paper
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, width, height);

  // Outer brand stripes
  ctx.fillStyle = isPressYellow ? '#FFD400' : '#000000';
  ctx.fillRect(0, 0, width, isPressYellow ? 24 : 14);
  ctx.fillStyle = isPressYellow ? '#000000' : '#FFD400';
  ctx.fillRect(0, height - 14, width, 14);

  // Inner white editorial sheet
  const padX = 72;
  const padY = 66;
  const sheetW = width - padX * 2;
  const sheetH = height - padY * 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(padX, padY, sheetW, sheetH);
  ctx.strokeStyle = isMonograph ? '#212529' : '#D8D0C0';
  ctx.lineWidth = isMonograph ? 2 : 1.5;
  ctx.strokeRect(padX, padY, sheetW, sheetH);

  if (isPressYellow) {
    ctx.fillStyle = '#FFD400';
    ctx.fillRect(padX, padY, sheetW, 138);
  }

  // Masthead Logo (official /newspercent-logo.jpg emblem + wordmark)
  const logoImg = await loadImageCors('/newspercent-logo.jpg');
  const logoX = isMonograph ? width / 2 - 130 : padX + 58;
  const logoY = padY + (isPressYellow ? 40 : 44);
  if (logoImg) {
    ctx.drawImage(logoImg, logoX, logoY, 60, 60);
  } else {
    ctx.fillStyle = '#000000';
    ctx.fillRect(logoX, logoY, 60, 60);
    ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('N', logoX + 20, logoY + 31);
    ctx.fillStyle = '#FFD400';
    ctx.fillText('%', logoX + 43, logoY + 31);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000000';
  ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('NewsPercent', logoX + 76, logoY + 23);
  ctx.fillStyle = isPressYellow ? '#212529' : '#5F6368';
  ctx.font = '700 11px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('AGAINST NOISY MEDIA', logoX + 76, logoY + 46);

  // Edition label on top right (non-monograph)
  if (!isMonograph) {
    ctx.textAlign = 'right';
    ctx.fillStyle = isPressYellow ? '#000000' : '#7D786D';
    ctx.font = '700 13px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('NEW YEAR EDITION · 2027', padX + sheetW - 58, logoY + 30);
  }

  // Divider line
  const dividerY = padY + 138;
  ctx.strokeStyle = isPressYellow ? '#000000' : '#D8D0C0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + 58, dividerY);
  ctx.lineTo(padX + sheetW - 58, dividerY);
  ctx.stroke();

  // Headline
  const headline = (greeting.brand?.headline || 'HAPPY NEW YEAR 2027').toUpperCase();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5F6368';
  ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(headline.replace(/\s*2027$/, '') || 'HAPPY NEW YEAR', width / 2, dividerY + 62);

  ctx.fillStyle = '#000000';
  ctx.font = '600 92px Newsreader, Georgia, serif';
  ctx.fillText(greeting.brand?.yearLabel || '2027', width / 2, dividerY + 138);

  // Yellow editorial rule
  ctx.fillStyle = '#FFD400';
  ctx.fillRect(width / 2 - 48, dividerY + 186, 96, 5);

  // Recipient Photo or Dignified Monogram Frame
  const photoImg = await loadImageCors(greeting.photoDesktopUrl || greeting.photoUrl);
  const frameSize = 186;
  const frameX = width / 2 - frameSize / 2;
  const frameY = dividerY + 226;

  ctx.save();
  ctx.fillStyle = '#F1ECE2';
  ctx.fillRect(frameX, frameY, frameSize, frameSize);
  ctx.beginPath();
  ctx.rect(frameX, frameY, frameSize, frameSize);
  ctx.clip();

  if (photoImg) {
    const imgRatio = photoImg.width / photoImg.height;
    let drawW = frameSize;
    let drawH = frameSize;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > 1) {
      drawW = frameSize * imgRatio;
      offsetX = -(drawW - frameSize) / 2;
    } else {
      drawH = frameSize / imgRatio;
      offsetY = -(drawH - frameSize) / 3;
    }
    ctx.drawImage(photoImg, frameX + offsetX, frameY + offsetY, drawW, drawH);
  } else {
    ctx.fillStyle = '#212529';
    ctx.font = '500 62px Newsreader, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(greeting.fullName), width / 2, frameY + frameSize / 2);
  }
  ctx.restore();

  ctx.strokeStyle = '#D8D0C0';
  ctx.lineWidth = 2;
  ctx.strokeRect(frameX, frameY, frameSize, frameSize);
  // Subtle yellow corner accent below photo
  ctx.fillStyle = '#FFD400';
  ctx.fillRect(frameX, frameY + frameSize - 5, frameSize, 5);

  // Recipient Name & Designation
  const nameY = frameY + frameSize + 58;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#7D786D';
  ctx.font = 'italic 24px Newsreader, Georgia, serif';
  ctx.fillText(`${greeting.brand?.salutationPrefix || 'Dear'}`, width / 2, nameY);

  ctx.fillStyle = '#000000';
  ctx.font = '600 42px Newsreader, Georgia, serif';
  const nameLines = wrapText(ctx, greeting.fullName, sheetW - 140);
  let cursorY = nameY + 46;
  for (const line of nameLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 48;
  }

  const subtitle = formatSubtitle(greeting.designation, greeting.organisation);
  if (subtitle) {
    ctx.fillStyle = '#5F6368';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(subtitle, width / 2, cursorY + 4);
    cursorY += 34;
  } else {
    cursorY += 12;
  }

  // Personalised Message
  ctx.fillStyle = '#2B2F33';
  ctx.font = '400 22px Newsreader, Georgia, serif';
  const messageLines = wrapText(ctx, greeting.message, sheetW - 170);
  let msgY = Math.max(cursorY + 26, dividerY + 558);
  const maxMsgBottom = padY + sheetH - 170;

  for (const line of messageLines) {
    if (msgY > maxMsgBottom) break;
    if (line === '') {
      msgY += 14;
      continue;
    }
    ctx.fillText(line, width / 2, msgY);
    msgY += 32;
  }

  // Footer closing
  const footerTop = padY + sheetH - 128;
  ctx.strokeStyle = '#E6DFD1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + 120, footerTop);
  ctx.lineTo(padX + sheetW - 120, footerTop);
  ctx.stroke();

  ctx.fillStyle = '#5F6368';
  ctx.font = 'italic 20px Newsreader, Georgia, serif';
  ctx.fillText(greeting.brand?.closingLabel || 'With warm wishes,', width / 2, footerTop + 38);

  ctx.fillStyle = '#000000';
  ctx.font = '800 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(greeting.brand?.senderName || 'TEAM NEWSPERCENT', width / 2, footerTop + 69);

  ctx.fillStyle = '#7D786D';
  ctx.font = '600 13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    greeting.brand?.tagline || 'A Movement Against Noisy Media.',
    width / 2,
    footerTop + 96
  );

  // Trigger download
  const safeName = String(greeting.slug || 'newspercent-2027').replace(/[^a-z0-9-_]/gi, '-');
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0));
  if (!blob) throw new Error('Unable to generate greeting image.');

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `newspercent-2027-${safeName}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
