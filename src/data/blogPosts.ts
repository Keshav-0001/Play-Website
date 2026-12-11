import { BLOG_CATEGORIES as RAW_CATEGORIES, INITIAL_BLOG_POSTS } from './blogSeed.js';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  topic: string;
  category:
    | 'Art of Attraction'
    | 'Human Psychology'
    | 'Presence & Confidence'
    | 'Communication'
    | 'Attachments & Emotions';
  emoji: string;
  readTime: string;
  date: string;
  publishedIso: string;
  updatedIso: string;
  excerpt: string;
  sections: BlogSection[];
  takeaways: string[];
}

export const BLOG_CATEGORIES = ['All', ...RAW_CATEGORIES] as const;

export const BLOG_POSTS: BlogPost[] = INITIAL_BLOG_POSTS.map((p) => ({
  slug: p.slug,
  title: p.title,
  topic: p.topic,
  category: p.category as BlogPost['category'],
  emoji: p.emoji,
  readTime: p.readTime,
  date: p.dateLabel,
  publishedIso: p.publishedIso || '2026-12-08T00:00:00Z',
  updatedIso: (p as { updatedIso?: string }).updatedIso || p.publishedIso || '2026-12-08T00:00:00Z',
  excerpt: p.excerpt,
  sections: p.sections,
  takeaways: p.takeaways
}));
