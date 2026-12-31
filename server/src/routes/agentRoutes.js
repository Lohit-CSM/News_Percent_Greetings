import { Router } from 'express';
import { env } from '../config/env.js';

const router = Router();

const PUBLIC_BRAND_INFO = {
  name: 'NewsPercent',
  tagline: 'A Movement Against Noisy Media.',
  description:
    'NewsPercent is a youth-led digital media initiative built with a simple belief: journalism should inform, not overwhelm.',
  mission:
    'To make information meaningful by delivering news that is clear, relevant, responsible and accessible to everyone.',
  vision:
    'To build a trusted, independent and innovative digital media platform that connects people with the stories that matter and creates opportunities for the next generation of media professionals.',
  coverage: [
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
  ],
  differentiators: [
    { title: 'Youth-led perspective', description: 'Bringing fresh ideas and new voices into digital journalism.' },
    { title: 'Responsible reporting', description: 'Prioritising accuracy, transparency and credible sources.' },
    { title: 'Digital-first approach', description: 'Using technology to make news more accessible and engaging.' },
    { title: 'Meaningful storytelling', description: 'Focusing on stories that inform, educate and create impact.' },
    { title: 'Community-driven', description: 'Encouraging young journalists, creators and innovators.' }
  ]
};

const PUBLIC_SCHOLARS_INFO = {
  name: 'NewsPercent Scholars',
  motto: 'Discover. Connect. Collaborate. Inspire.',
  tagline: 'Where Student Potential Meets Opportunity.',
  summary:
    'A student-focused platform created to bring talented, ambitious and innovative students together with opportunities, people and ideas that can shape their future.',
  pillars: [
    'Showcase Your Journey',
    'Connect with Like-minded Students',
    'Interact with Industry Leaders',
    'Discover Opportunities',
    'Share Ideas and Innovations',
    'Learn Through Experiences'
  ],
  vision:
    'To build a connected ecosystem where talent matters more than background, ideas receive attention and students have opportunities to learn, collaborate and grow beyond the boundaries of their institutions.',
  mission:
    'To bridge the gap between students, educational institutions, innovators, entrepreneurs and industry leaders by creating meaningful connections and providing a platform for discovery, recognition and collaboration.'
};

const PUBLIC_SOCIAL_LINKS = {
  website: 'https://newspercent.com',
  whatsapp: { display: '+91 81793 23368', url: 'https://wa.me/918179323368' },
  instagram: 'https://www.instagram.com/news_percent?hvrq=b3c3eDk0dzhnOGlm',
  youtube: 'https://youtube.com/@newspercent?si=34H0fX8Ss6z8aWDx',
  linkedin: 'https://www.linkedin.com/company/newspercent/',
  x: 'https://x.com/newspercentnews?s=11'
};

function getSiteOrigin() {
  return (env.publicSiteUrl || 'https://newspercent.com').replace(/\/+$/, '');
}

function buildRobotsTxt(origin) {
  return [
    '# NewsPercent crawl policy & Content Signals',
    'User-agent: *',
    'Allow: /',
    'Allow: /llms.txt',
    'Allow: /sitemap.xml',
    'Allow: /.well-known/mcp/server-card.json',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    '# Explicitly allow AI search & assistant agents on public pages',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /greetings/',
    '',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');
}

function buildLlmsTxt(origin) {
  return [
    '# NewsPercent',
    '',
    '> A Movement Against Noisy Media. Youth-led digital media initiative delivering clear, relevant, reliable, and responsible journalism — plus the official NewsPercent New Year 2027 Greeting Platform and NewsPercent Scholars initiative.',
    '',
    '## Key Public Pages',
    '',
    `- [Home — New Year 2027 Greetings, Scholars & About](${origin}/): Public editorial landing page featuring the NewsPercent New Year 2027 message, NewsPercent Scholars overview, About NewsPercent mission/vision, and official social links.`,
    `- [XML Sitemap](${origin}/sitemap.xml): Canonical list of publicly indexable URLs.`,
    `- [Robots & Content Signals](${origin}/robots.txt): Crawl policy, sitemap pointer, and AI Content-Signal preferences (search=yes, ai-input=yes, ai-train=no).`,
    `- [MCP Server Card](${origin}/.well-known/mcp/server-card.json): Machine-readable SEP-1649 Server Card describing NewsPercent's read-only public MCP endpoint.`,
    '',
    '## About NewsPercent',
    '',
    PUBLIC_BRAND_INFO.description,
    '',
    `Topics covered: ${PUBLIC_BRAND_INFO.coverage.join(', ')}.`,
    '',
    `- **Mission:** ${PUBLIC_BRAND_INFO.mission}`,
    `- **Vision:** ${PUBLIC_BRAND_INFO.vision}`,
    `- **What Makes Us Different:** ${PUBLIC_BRAND_INFO.differentiators.map((d) => d.title).join(', ')}.`,
    '',
    '## NewsPercent Scholars',
    '',
    `> ${PUBLIC_SCHOLARS_INFO.motto} — ${PUBLIC_SCHOLARS_INFO.tagline}`,
    '',
    PUBLIC_SCHOLARS_INFO.summary,
    '',
    ...PUBLIC_SCHOLARS_INFO.pillars.map((p, i) => `${i + 1}. ${p}`),
    '',
    '## Official Channels & Contact',
    '',
    `- Website: ${origin}`,
    `- WhatsApp: ${PUBLIC_SOCIAL_LINKS.whatsapp.url} (${PUBLIC_SOCIAL_LINKS.whatsapp.display})`,
    `- Instagram: ${PUBLIC_SOCIAL_LINKS.instagram}`,
    `- YouTube: ${PUBLIC_SOCIAL_LINKS.youtube}`,
    `- LinkedIn: ${PUBLIC_SOCIAL_LINKS.linkedin}`,
    `- X (Twitter): ${PUBLIC_SOCIAL_LINKS.x}`,
    '',
    '## Privacy & Restricted Paths',
    '',
    'Personalised recipient greeting links (/greetings/*) and administrative routes (/admin/*, /api/*) are intentionally excluded from public listings and disallowed from crawling to protect recipient privacy and platform security.',
    ''
  ].join('\n');
}

function buildSitemapXml(origin) {
  const today = new Date().toISOString().slice(0, 10);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${origin}/</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '  <url>',
    `    <loc>${origin}/llms.txt</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.6</priority>',
    '  </url>',
    '</urlset>',
    ''
  ].join('\n');
}

function buildServerCard(origin) {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'newspercent-public',
    version: '1.0.0',
    title: 'NewsPercent Public MCP Server',
    description:
      'Read-only public MCP endpoint providing verified brand information about NewsPercent, NewsPercent Scholars, and official social channels. Does not expose private recipient data or admin functionality.',
    endpoint: `${origin}/api/mcp`,
    url: `${origin}/api/mcp`,
    transport: {
      type: 'streamable-http',
      url: `${origin}/api/mcp`
    },
    serverInfo: {
      name: 'newspercent-public',
      version: '1.0.0',
      title: 'NewsPercent Public Information Server'
    },
    protocolVersion: '2025-03-26',
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false }
    },
    authentication: { required: false },
    homepage: origin,
    documentationUrl: `${origin}/llms.txt`,
    contact: { url: PUBLIC_SOCIAL_LINKS.whatsapp.url }
  };
}

const MCP_TOOLS = [
  {
    name: 'get_brand_info',
    description: 'Returns official public information about NewsPercent, its mission, vision, coverage beats, and differentiators.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'get_scholars_info',
    description: 'Returns official public information about the NewsPercent Scholars student platform and its six pillars.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'get_social_links',
    description: 'Returns official NewsPercent social media channels and WhatsApp contact link.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  }
];

router.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildRobotsTxt(getSiteOrigin()));
});

router.get('/llms.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildLlmsTxt(getSiteOrigin()));
});

router.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildSitemapXml(getSiteOrigin()));
});

router.get('/.well-known/mcp/server-card.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.json(buildServerCard(getSiteOrigin()));
});

// Lightweight read-only public MCP endpoint (JSON-RPC 2.0)
router.get('/api/mcp', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json(buildServerCard(getSiteOrigin()));
});

router.post('/api/mcp', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { jsonrpc = '2.0', id = null, method, params } = req.body || {};

  if (method === 'initialize') {
    return res.json({
      jsonrpc,
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: 'newspercent-public',
          version: '1.0.0',
          title: 'NewsPercent Public Information Server'
        }
      }
    });
  }

  if (method === 'tools/list') {
    return res.json({
      jsonrpc,
      id,
      result: { tools: MCP_TOOLS }
    });
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    let payload = null;
    if (toolName === 'get_brand_info') payload = PUBLIC_BRAND_INFO;
    else if (toolName === 'get_scholars_info') payload = PUBLIC_SCHOLARS_INFO;
    else if (toolName === 'get_social_links') payload = PUBLIC_SOCIAL_LINKS;
    else {
      return res.status(404).json({
        jsonrpc,
        id,
        error: { code: -32601, message: `Unknown public tool: ${String(toolName || '')}` }
      });
    }

    return res.json({
      jsonrpc,
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }]
      }
    });
  }

  return res.status(400).json({
    jsonrpc,
    id,
    error: { code: -32601, message: `Unsupported MCP method: ${String(method || '')}` }
  });
});

export default router;
