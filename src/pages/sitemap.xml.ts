import type { APIRoute } from 'astro';
import { SITE_CONFIG, absoluteUrl } from '../config/site';
import { BLOG_POSTS } from '../data/blogPosts';
import {
  LOCALIZED_CORE_ROUTES,
  SUPPORTED_LOCALES,
  getHreflangAlternates,
  localizedAbsoluteUrl
} from '../i18n/config';

export const prerender = true;

export const GET: APIRoute = () => {
  const latestBlogLastmod = (BLOG_POSTS[0]?.updatedIso || SITE_CONFIG.legalUpdatedIso).slice(0, 10);

  const coreEntries = LOCALIZED_CORE_ROUTES.flatMap((route) => {
    const lastmod = route.path === '/blog' ? latestBlogLastmod : SITE_CONFIG.legalUpdatedIso;
    const alternates = getHreflangAlternates(route.path);
    const linksXml = alternates
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`
      )
      .join('\n');

    return SUPPORTED_LOCALES.map((loc) => `  <url>
    <loc>${localizedAbsoluteUrl(loc, route.path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
${linksXml}
  </url>`);
  });

  // Individual blog posts stay English-only without hreflang alternates in Phase 1
  const blogPostEntries = BLOG_POSTS.map((post) => {
    const lastmod = (post.updatedIso || post.publishedIso || SITE_CONFIG.legalUpdatedIso).slice(0, 10);
    return `  <url>
    <loc>${absoluteUrl(`/blog/${post.slug}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...coreEntries, ...blogPostEntries].join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};
