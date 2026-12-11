import fs from 'node:fs';
import path from 'node:path';
import { BLOG_CATEGORIES } from '../src/data/blogSeed.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function getPublicSiteUrl(req) {
  const envUrl = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  if (req) {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = String(req.get('host') || '').replace(/^www\./i, '');
    if (host) return `${proto}://${host}`;
  }
  return 'https://chatnplay.chat';
}

let cachedShell = null;
let cachedMtime = 0;

function loadAstroBlogShell(distDir) {
  const filePath = path.join(distDir, 'blog', 'index.html');
  if (!fs.existsSync(filePath)) return null;
  try {
    const stat = fs.statSync(filePath);
    if (!cachedShell || stat.mtimeMs !== cachedMtime) {
      cachedShell = fs.readFileSync(filePath, 'utf8');
      cachedMtime = stat.mtimeMs;
    }
    return cachedShell;
  } catch {
    return null;
  }
}

function renderWithAstroShell(distDir, { title, description, canonicalUrl, ogType, ogImageUrl, ogImageAlt, schemas, mainHtml }) {
  const shell = loadAstroBlogShell(distDir);
  if (!shell) return null;

  let html = shell;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}">`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}">`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}">`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}">`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`
  );
  if (ogImageUrl) {
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(ogImageUrl)}">`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">`
    );
  }
  if (ogImageAlt) {
    html = html.replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">`
    );
    html = html.replace(
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}">`
    );
  }
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`
  );

  // Replace existing JSON-LD scripts with updated schemas
  const jsonLdScripts = schemas
    .map((s) => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
    .join('');

  let replacedSchemas = false;
  html = html.replace(/(?:<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*)+/i, () => {
    replacedSchemas = true;
    return jsonLdScripts;
  });
  if (!replacedSchemas) {
    html = html.replace('</head>', `${jsonLdScripts}</head>`);
  }

  // Replace <main ...>...</main> content
  html = html.replace(
    /<main\b[^>]*>[\s\S]*?<\/main>/i,
    `<main class="flex-1 flex flex-col min-h-0 z-10">${mainHtml}</main>`
  );

  return html;
}

export function renderBlogIndexHtml(distDir, posts, req) {
  const siteUrl = getPublicSiteUrl(req);
  const canonicalUrl = `${siteUrl}/blog`;
  const title = 'ChatNPlay Blog — Psychology, Presence & Communication';
  const description =
    "Explore ChatNPlay's guides on conversation skills, safe anonymous chatting, human psychology, presence, confidence, and emotional connection.";

  const categories = ['All', ...BLOG_CATEGORIES];
  // Include any custom categories created by admin dynamically
  for (const p of posts) {
    if (p.category && !categories.includes(p.category)) {
      categories.push(p.category);
    }
  }

  const filterChipsHtml = categories
    .map((cat, idx) => {
      const cls =
        idx === 0
          ? 'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-white border-transparent shadow-md shadow-indigo-600/25'
          : 'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border bg-white/[0.05] text-neutral-300 border-white/[0.1] hover:bg-indigo-500/10';
      return `<button type="button" data-blog-filter="${escapeHtml(cat)}" class="${cls}">${escapeHtml(cat)}</button>`;
    })
    .join('');

  const cardsHtml = posts
    .map(
      (post) => `
      <a href="/blog/${escapeHtml(post.slug)}" data-category="${escapeHtml(post.category)}" class="blog-card group glass-card rounded-3xl p-6 flex flex-col justify-between transition-all cursor-pointer">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-500/12 border border-pink-400/30 text-[11px] font-bold text-pink-300">
              <span>${escapeHtml(post.emoji)}</span>
              <span>${escapeHtml(post.topic)}</span>
            </div>
            <span class="text-[11px] font-semibold text-cyan-300 shrink-0">${escapeHtml(post.readTime)}</span>
          </div>
          <h2 class="text-base sm:text-lg font-extrabold text-white font-['Space_Grotesk',sans-serif] leading-snug group-hover:text-indigo-300 transition-colors mb-2.5">
            ${escapeHtml(post.title)}
          </h2>
          <p class="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
            ${escapeHtml(post.excerpt)}
          </p>
        </div>
        <div class="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-bold">
          <span class="text-neutral-500 font-medium">${escapeHtml(post.dateLabel)}</span>
          <span class="text-indigo-300 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
            <span>Read Full Article</span>
            <span>→</span>
          </span>
        </div>
      </a>`
    )
    .join('');

  const mainHtml = `
    <div class="max-w-6xl mx-auto px-4 py-10 sm:py-14 w-full">
      <div class="text-center mb-10">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-xs font-semibold text-indigo-300 mb-3">
          ChatNPlay Journal • ${posts.length} Articles
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-white font-['Space_Grotesk',sans-serif] tracking-tight">
          Psychology, Presence &amp; Art of Connection
        </h1>
        <p class="text-xs sm:text-sm text-neutral-400 mt-2.5 max-w-2xl mx-auto leading-relaxed">
          Pick any card below to open the full article—covering art of attraction lessons, human psychology, presence, confidence, posture, communication skills, attachments, and emotions.
        </p>
        <div class="mt-6 flex flex-wrap items-center justify-center gap-2" id="blogFilterBar">
          ${filterChipsHtml}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="blogCardsGrid">
        ${cardsHtml}
      </div>

      <div class="mt-12 glass-panel rounded-3xl p-6 sm:p-8 text-center">
        <h2 class="text-lg sm:text-xl font-extrabold text-white font-['Space_Grotesk',sans-serif]">
          Put These Communication Skills Into Practice Live
        </h2>
        <p class="text-xs sm:text-sm text-neutral-400 mt-1.5 max-w-lg mx-auto">
          Start a free anonymous chat on ChatNPlay—zero sign-up, zero stored logs, and 5 split-screen games.
        </p>
        <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a href="/" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 transition-all">
            Start Chatting Free →
          </a>
          <a href="/faq" class="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-neutral-200 text-xs sm:text-sm font-bold transition-all">
            Read FAQ
          </a>
        </div>
      </div>
    </div>
    <script>
      (function () {
        const buttons = document.querySelectorAll('[data-blog-filter]');
        const cards = document.querySelectorAll('.blog-card');
        buttons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const selected = btn.getAttribute('data-blog-filter') || 'All';
            buttons.forEach((b) => {
              const isSelected = b === btn;
              b.className = isSelected
                ? 'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-white border-transparent shadow-md shadow-indigo-600/25'
                : 'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border bg-white/[0.05] text-neutral-300 border-white/[0.1] hover:bg-indigo-500/10';
            });
            cards.forEach((card) => {
              const cat = card.getAttribute('data-category');
              if (selected === 'All' || cat === selected) {
                card.classList.remove('hidden');
              } else {
                card.classList.add('hidden');
              }
            });
          });
        });
      })();
    </script>
  `;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl }
    ]
  };

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'ChatNPlay Blog',
    url: canonicalUrl,
    description,
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedIso,
      dateModified: post.updatedIso || post.publishedIso,
      url: `${siteUrl}/blog/${post.slug}`
    }))
  };

  return renderWithAstroShell(distDir, {
    title,
    description,
    canonicalUrl,
    ogType: 'website',
    ogImageUrl: `${siteUrl}/og-image.png`,
    ogImageAlt: 'ChatNPlay Blog — Psychology, Presence & Communication',
    schemas: [breadcrumbSchema, blogSchema],
    mainHtml
  });
}

export function renderBlogPostHtml(distDir, post, allPosts, req) {
  const siteUrl = getPublicSiteUrl(req);
  const canonicalUrl = `${siteUrl}/blog/${post.slug}`;
  const title = `${post.title} | ChatNPlay`;
  const description = post.excerpt;
  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const sectionsHtml = (post.sections || [])
    .map(
      (sec) => `
      <section class="space-y-3">
        ${sec.heading ? `<h2 class="text-lg sm:text-xl font-extrabold text-white font-['Space_Grotesk',sans-serif]">${escapeHtml(sec.heading)}</h2>` : ''}
        <div class="space-y-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
          ${(sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </div>
      </section>`
    )
    .join('');

  const takeawaysHtml = (post.takeaways || []).length
    ? `
      <div class="rounded-2xl bg-[#0c0f1a]/90 border border-indigo-400/25 p-5 sm:p-6">
        <h2 class="text-xs font-extrabold uppercase tracking-wider text-indigo-300 mb-3">
          Key Lessons &amp; Takeaways
        </h2>
        <ul class="space-y-2 text-xs sm:text-sm text-neutral-200">
          ${post.takeaways
            .map(
              (tip) => `
            <li class="flex items-start gap-2.5">
              <span class="text-emerald-400 font-extrabold mt-0.5">✓</span>
              <span>${escapeHtml(tip)}</span>
            </li>`
            )
            .join('')}
        </ul>
      </div>`
    : '';

  const relatedHtml = related.length
    ? `
      <div class="mt-10">
        <h2 class="text-base sm:text-lg font-extrabold text-white font-['Space_Grotesk',sans-serif] mb-4">
          More Lessons &amp; Psychology Articles
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${related
            .map(
              (rel) => `
            <a href="/blog/${escapeHtml(rel.slug)}" class="glass-card rounded-2xl p-4 flex flex-col justify-between group transition-all">
              <div>
                <div class="inline-flex items-center gap-1 text-[11px] font-bold text-pink-300 mb-2">
                  <span>${escapeHtml(rel.emoji)}</span>
                  <span>${escapeHtml(rel.topic)}</span>
                </div>
                <h3 class="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-300 transition-colors leading-snug">
                  ${escapeHtml(rel.title)}
                </h3>
              </div>
              <div class="mt-3 text-[11px] font-semibold text-indigo-300">
                Read Article →
              </div>
            </a>`
            )
            .join('')}
        </div>
      </div>`
    : '';

  const mainHtml = `
    <article class="max-w-4xl mx-auto px-4 py-10 sm:py-14 w-full">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <a href="/blog" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-indigo-500/15 border border-white/[0.1] text-xs font-bold text-indigo-300 transition-all">
          <span>←</span>
          <span>Back to All Blog Articles</span>
        </a>
        <div class="flex items-center gap-2 text-xs text-neutral-400">
          <span>${escapeHtml(post.dateLabel)}</span>
          <span>•</span>
          <span class="text-cyan-300 font-semibold">${escapeHtml(post.readTime)}</span>
        </div>
      </div>

      <div class="glass-panel rounded-3xl p-6 sm:p-10 space-y-6">
        <div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-400/30 text-xs font-bold text-pink-300 mb-4">
            <span>${escapeHtml(post.emoji)}</span>
            <span>${escapeHtml(post.topic)}</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-extrabold text-white font-['Space_Grotesk',sans-serif] leading-tight">
            ${escapeHtml(post.title)}
          </h1>
          <p class="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed font-medium">
            ${escapeHtml(post.excerpt)}
          </p>
        </div>

        <div class="border-t border-white/[0.08] pt-6 space-y-7">
          ${sectionsHtml}
        </div>

        ${takeawaysHtml}

        <div class="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="text-sm font-extrabold text-white font-['Space_Grotesk',sans-serif]">
              Want to meet new people and practice live?
            </div>
            <p class="text-xs text-neutral-400 mt-0.5">
              Start a free anonymous chat or play split-screen games on ChatNPlay.
            </p>
          </div>
          <a href="/" class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 shrink-0 transition-all">
            Start Chatting Free →
          </a>
        </div>
      </div>

      ${relatedHtml}
    </article>
  `;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl }
    ]
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    articleSection: post.topic,
    image: `${siteUrl}/og-image.png`,
    datePublished: post.publishedIso,
    dateModified: post.updatedIso || post.publishedIso,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    author: {
      '@type': 'Organization',
      name: 'ChatNPlay Editorial Team',
      url: siteUrl
    },
    publisher: {
      '@type': 'Organization',
      name: 'ChatNPlay',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/apple-touch-icon.png`
      }
    },
    url: canonicalUrl
  };

  return renderWithAstroShell(distDir, {
    title,
    description,
    canonicalUrl,
    ogType: 'article',
    ogImageUrl: `${siteUrl}/og-image.png`,
    ogImageAlt: post.title,
    schemas: [breadcrumbSchema, articleSchema],
    mainHtml
  });
}

export function renderDynamicSitemapXml(posts, req) {
  const siteUrl = getPublicSiteUrl(req);
  const staticDate = '2026-12-09';

  const staticRoutes = [
    { path: '/', changefreq: 'daily', priority: '1.0', lastmod: staticDate },
    { path: '/games', changefreq: 'weekly', priority: '0.9', lastmod: staticDate },
    { path: '/lounges', changefreq: 'weekly', priority: '0.9', lastmod: staticDate },
    { path: '/voice-chat', changefreq: 'weekly', priority: '0.9', lastmod: staticDate },
    { path: '/blog', changefreq: 'weekly', priority: '0.85', lastmod: posts[0]?.updatedIso?.slice(0, 10) || staticDate },
    { path: '/about', changefreq: 'monthly', priority: '0.8', lastmod: staticDate },
    { path: '/faq', changefreq: 'weekly', priority: '0.8', lastmod: staticDate },
    { path: '/safety', changefreq: 'monthly', priority: '0.8', lastmod: staticDate },
    { path: '/guidelines', changefreq: 'monthly', priority: '0.7', lastmod: staticDate },
    { path: '/privacy', changefreq: 'monthly', priority: '0.6', lastmod: staticDate },
    { path: '/terms', changefreq: 'monthly', priority: '0.6', lastmod: staticDate },
    { path: '/disclaimer', changefreq: 'monthly', priority: '0.6', lastmod: staticDate },
    { path: '/cookies', changefreq: 'monthly', priority: '0.6', lastmod: staticDate },
    { path: '/contact', changefreq: 'monthly', priority: '0.6', lastmod: staticDate }
  ];

  const postRoutes = posts.map((post) => ({
    path: `/blog/${post.slug}`,
    changefreq: 'monthly',
    priority: '0.75',
    lastmod: (post.updatedIso || post.publishedIso || staticDate).slice(0, 10)
  }));

  const urlsXml = [...staticRoutes, ...postRoutes]
    .map((r) => {
      const loc = r.path === '/' ? `${siteUrl}/` : `${siteUrl}${r.path}`;
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${escapeXml(r.lastmod)}</lastmod>
    <changefreq>${escapeXml(r.changefreq)}</changefreq>
    <priority>${escapeXml(r.priority)}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}
