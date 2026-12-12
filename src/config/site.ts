// Centralized SEO & brand configuration.
// Update PUBLIC_SITE_URL in your environment (or change the fallback below)
// once your live production domain is finalized.

const rawSiteUrl = (import.meta.env.PUBLIC_SITE_URL || 'https://chatnplay.chat').trim();

export const SITE_CONFIG = {
  name: 'ChatNPlay',
  tagline: 'Talk to Strangers Online - Free Random Chat',
  url: rawSiteUrl.replace(/\/+$/, ''),
  isPlaceholderDomain: !import.meta.env.PUBLIC_SITE_URL,
  defaultTitle: 'Talk to Strangers Online - Free Random Chat — ChatNPlay',
  defaultDescription:
    'Talk to strangers online with free anonymous random chat on ChatNPlay. Join topic lounges, send voice notes, make private audio calls, and play 5 live games—100% free with no signup.',
  defaultKeywords:
    'free random chat, talk to strangers online, anonymous chat, topic chat lounges, camera-free voice chat, multiplayer chat games',
  ogImage: '/og-image.png',
  ogImageAlt: 'ChatNPlay — Free anonymous random chat, voice calls, topic lounges, and split-screen games',
  gtmId: (import.meta.env.PUBLIC_GTM_ID || 'GTM-P7XF2PQD').trim(),
  gaId: (import.meta.env.PUBLIC_GA_ID || '').trim(),
  supportEmail: import.meta.env.PUBLIC_SUPPORT_EMAIL || 'support@chatnplay.chat',
  safetyEmail: import.meta.env.PUBLIC_SAFETY_EMAIL || 'safety@chatnplay.chat',
  legalUpdatedLabel: 'December 2026',
  legalUpdatedIso: '2026-12-07'
} as const;

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const normalized = cleanPath.replace(/\/+$/, '') || '/';
  return normalized === '/' ? `${SITE_CONFIG.url}/` : `${SITE_CONFIG.url}${normalized}`;
}
