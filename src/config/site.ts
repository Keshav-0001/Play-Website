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
    'Talk to strangers online with free random chat on ChatNPlay. Enjoy free chats with strangers: be anonymous, instant chat, voice calls, and chat and play live games to make friends online—100% free with no signup.',
  defaultKeywords:
    'Talk to Strangers Online - Free Random Chat, Free Chats with Strangers : Be Anonymous, free chat with strangers, chat with stranger, stranger chat, talk to stranger, chatting online, online chatting, online chat, chat online, random chat, random chat online, instant chat, chat and make friends, make friends online, chat and play, chat with girls online',
  supportEmail: import.meta.env.PUBLIC_SUPPORT_EMAIL || 'support@chatnplay.chat',
  safetyEmail: import.meta.env.PUBLIC_SAFETY_EMAIL || 'safety@chatnplay.chat',
  legalUpdatedLabel: 'December 2026',
  legalUpdatedIso: '2026-12-07'
} as const;

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return cleanPath === '/' ? `${SITE_CONFIG.url}/` : `${SITE_CONFIG.url}${cleanPath}`;
}
