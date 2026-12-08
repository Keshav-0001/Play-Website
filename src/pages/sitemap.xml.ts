import type { APIRoute } from 'astro';
import { SITE_CONFIG, absoluteUrl } from '../config/site';
import { BLOG_POSTS } from '../data/blogPosts';

export const prerender = true;

const PUBLIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/blog', changefreq: 'weekly', priority: '0.85' },
  ...BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}`,
    changefreq: 'monthly',
    priority: '0.75'
  })),
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/faq', changefreq: 'weekly', priority: '0.8' },
  { path: '/safety', changefreq: 'monthly', priority: '0.8' },
  { path: '/guidelines', changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.6' },
  { path: '/terms', changefreq: 'monthly', priority: '0.6' },
  { path: '/disclaimer', changefreq: 'monthly', priority: '0.6' },
  { path: '/cookies', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' }
];

export const GET: APIRoute = () => {
  const urls = PUBLIC_ROUTES.map(
    (route) => `  <url>
    <loc>${absoluteUrl(route.path)}</loc>
    <lastmod>${SITE_CONFIG.legalUpdatedIso}</lastmod>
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
