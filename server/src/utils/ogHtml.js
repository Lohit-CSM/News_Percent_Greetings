export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Injects dynamic Open Graph, Twitter Card, and SEO metadata into the SPA index.html
 * so shared links on WhatsApp, LinkedIn, X, and Facebook display the recipient's name.
 */
export function injectMetaTags(html, meta) {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const image = escapeHtml(meta.image);
  const url = escapeHtml(meta.url);
  const robots = meta.robots ? escapeHtml(meta.robots) : 'noindex, nofollow';

  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="NewsPercent" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    image ? `<meta property="og:image" content="${image}" />` : '',
    `<meta property="og:image:alt" content="${title}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    image ? `<meta name="twitter:image" content="${image}" />` : ''
  ]
    .filter(Boolean)
    .join('\n    ');

  let updated = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  updated = updated.replace(/<!--\s*OG_META_PLACEHOLDER\s*-->/i, tags);

  if (updated === html.replace(/<title>[\s\S]*?<\/title>/i, '')) {
    updated = updated.replace('</head>', `    ${tags}\n  </head>`);
  }

  return updated;
}
