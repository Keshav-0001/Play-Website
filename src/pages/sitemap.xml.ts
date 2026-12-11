import type { APIRoute } from 'astro';
import { SITE_CONFIG, absoluteUrl } from '../config/site';
import { BLOG_POSTS } from '../data/blogPosts';

export const prerender = true;

const PUBLIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/games', changefreq: 'weekly', priority: '0.9', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/lounges', changefreq: 'weekly', priority: '0.9', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/voice-chat', changefreq: 'weekly', priority: '0.9', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/blog', changefreq: 'weekly', priority: '0.85', lastmod: (BLOG_POSTS[0]?.updatedIso || SITE_CONFIG.legalUpdatedIso).slice(0, 10) },
  ...BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}`,
    changefreq: 'monthly',
    priority: '0.75',
    lastmod: (post.updatedIso || post.publishedIso || SITE_CONFIG.legalUpdatedIso).slice(0, 10)
  })),
  { path: '/about', changefreq: 'monthly', priority: '0.8', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/faq', changefreq: 'weekly', priority: '0.8', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/safety', changefreq: 'monthly', priority: '0.8', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/guidelines', changefreq: 'monthly', priority: '0.7', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/privacy', changefreq: 'monthly', priority: '0.6', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/terms', changefreq: 'monthly', priority: '0.6', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/disclaimer', changefreq: 'monthly', priority: '0.6', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/cookies', changefreq: 'monthly', priority: '0.6', lastmod: SITE_CONFIG.legalUpdatedIso },
  { path: '/contact', changefreq: 'monthly', priority: '0.6', lastmod: SITE_CONFIG.legalUpdatedIso }
];

export const GET: APIRoute = () => {
  const urls = PUBLIC_ROUTES.map(
    (route) => `  <url>
    <loc>${absoluteUrl(route.path)}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};
