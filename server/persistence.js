import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPathEnv = process.env.VIBECHAT_DB_PATH;
let dbFile = dbPathEnv || path.resolve(process.cwd(), 'server', 'data', 'vibechat.db');

if (dbFile !== ':memory:') {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
}

export const db = new DatabaseSync(dbFile);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS vibe_passes (
    vibe_pass TEXT PRIMARY KEY,
    nickname TEXT,
    age TEXT,
    gender TEXT,
    country TEXT,
    country_code TEXT,
    country_flag TEXT,
    streak_days INTEGER DEFAULT 1,
    last_active_day TEXT,
    sparks INTEGER DEFAULT 50,
    aura_style TEXT DEFAULT 'default',
    boost_until INTEGER DEFAULT 0,
    last_seen INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS vibe_bonds (
    bond_id TEXT PRIMARY KEY,
    pass_a TEXT NOT NULL,
    pass_b TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vibe_badges (
    vibe_pass TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    count INTEGER DEFAULT 0,
    PRIMARY KEY (vibe_pass, badge_id)
  );

  CREATE TABLE IF NOT EXISTS vibe_sync_answers (
    vibe_pass TEXT NOT NULL,
    prompt TEXT NOT NULL,
    option_index INTEGER NOT NULL,
    PRIMARY KEY (vibe_pass, prompt)
  );

  CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    topic TEXT NOT NULL,
    category TEXT NOT NULL,
    emoji TEXT DEFAULT '✨',
    read_time TEXT DEFAULT '5 min read',
    date_label TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    sections_json TEXT NOT NULL,
    takeaways_json TEXT NOT NULL,
    published_iso TEXT NOT NULL,
    updated_iso TEXT NOT NULL,
    is_published INTEGER DEFAULT 1
  );
`);

export function getTodayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

export function getYesterdayDateStr() {
  const d = new Date(Date.now() - 86400000);
  return d.toISOString().slice(0, 10);
}

export function upsertVibePassRecord(userObj, vibePass) {
  const existing = db.prepare('SELECT * FROM vibe_passes WHERE vibe_pass = ?').get(vibePass);
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  let streakDays = existing?.streak_days || 1;
  let sparks = existing ? existing.sparks : 50;
  let dailyBonusAwarded = false;

  if (existing) {
    if (existing.last_active_day === yesterday) {
      streakDays = (existing.streak_days || 1) + 1;
      sparks += 20;
      dailyBonusAwarded = true;
    } else if (existing.last_active_day !== today) {
      streakDays = 1;
      sparks += 10;
      dailyBonusAwarded = true;
    }
  } else {
    dailyBonusAwarded = true;
  }

  db.prepare(`
    INSERT INTO vibe_passes (
      vibe_pass, nickname, age, gender, country, country_code, country_flag,
      streak_days, last_active_day, sparks, aura_style, boost_until, last_seen
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(vibe_pass) DO UPDATE SET
      nickname = excluded.nickname,
      age = excluded.age,
      gender = excluded.gender,
      country = excluded.country,
      country_code = excluded.country_code,
      country_flag = excluded.country_flag,
      streak_days = excluded.streak_days,
      last_active_day = excluded.last_active_day,
      sparks = excluded.sparks,
      last_seen = excluded.last_seen
  `).run(
    vibePass,
    userObj.nickname || 'Stranger',
    userObj.age || '22',
    userObj.gender || 'male',
    userObj.country || 'India',
    userObj.countryCode || 'IN',
    userObj.countryFlag || '🇮🇳',
    streakDays,
    today,
    sparks,
    existing?.aura_style || 'default',
    existing?.boost_until || 0,
    Date.now()
  );

  return {
    vibePass,
    streakDays,
    sparks,
    auraStyle: existing?.aura_style || 'default',
    boostUntil: existing?.boost_until || 0,
    dailyBonusAwarded
  };
}

export function getVibePassMeta(vibePass) {
  if (!vibePass) return null;
  return db.prepare('SELECT * FROM vibe_passes WHERE vibe_pass = ?').get(vibePass) || null;
}

export function addSparks(vibePass, amount) {
  if (!vibePass || !amount) return null;
  db.prepare('UPDATE vibe_passes SET sparks = MAX(0, sparks + ?) WHERE vibe_pass = ?').run(amount, vibePass);
  return getVibePassMeta(vibePass);
}

export function setAuraStyle(vibePass, auraStyle, cost = 0) {
  const row = getVibePassMeta(vibePass);
  if (!row) return { error: 'Pass not found.' };
  if (cost > 0 && row.sparks < cost) return { error: `Need ${cost} Sparks (you have ${row.sparks}).` };
  db.prepare('UPDATE vibe_passes SET aura_style = ?, sparks = sparks - ? WHERE vibe_pass = ?').run(
    auraStyle,
    cost,
    vibePass
  );
  return { ok: true, meta: getVibePassMeta(vibePass) };
}

export function activateSpotlightBoost(vibePass, durationMs = 15 * 60 * 1000, cost = 40) {
  const row = getVibePassMeta(vibePass);
  if (!row) return { error: 'Pass not found.' };
  if (row.sparks < cost) return { error: `Need ${cost} Sparks for Spotlight Boost.` };
  const until = Date.now() + durationMs;
  db.prepare('UPDATE vibe_passes SET boost_until = ?, sparks = sparks - ? WHERE vibe_pass = ?').run(
    until,
    cost,
    vibePass
  );
  return { ok: true, meta: getVibePassMeta(vibePass) };
}

export function saveVibeBondDb(bondId, passA, passB, createdAt) {
  db.prepare(`
    INSERT OR IGNORE INTO vibe_bonds (bond_id, pass_a, pass_b, created_at)
    VALUES (?, ?, ?, ?)
  `).run(bondId, passA, passB, createdAt);
}

export function deleteVibeBondDb(bondId) {
  if (!bondId) return;
  db.prepare('DELETE FROM vibe_bonds WHERE bond_id = ?').run(bondId);
}

export function loadAllVibeBondsDb() {
  return db.prepare('SELECT * FROM vibe_bonds').all();
}

export function loadAllVibePassesDb() {
  return db.prepare('SELECT * FROM vibe_passes').all();
}

export function incrementBadgeDb(vibePass, badgeId) {
  db.prepare(`
    INSERT INTO vibe_badges (vibe_pass, badge_id, count) VALUES (?, ?, 1)
    ON CONFLICT(vibe_pass, badge_id) DO UPDATE SET count = count + 1
  `).run(vibePass, badgeId);
}

export function loadAllBadgesDb() {
  return db.prepare('SELECT * FROM vibe_badges').all();
}

export function saveVibeSyncAnswerDb(vibePass, prompt, optionIndex) {
  if (!vibePass || !prompt) return;
  db.prepare(`
    INSERT INTO vibe_sync_answers (vibe_pass, prompt, option_index) VALUES (?, ?, ?)
    ON CONFLICT(vibe_pass, prompt) DO UPDATE SET option_index = excluded.option_index
  `).run(vibePass, prompt, optionIndex);
}

export function getVibeSyncProfileDb(vibePass) {
  if (!vibePass) return {};
  const rows = db.prepare('SELECT prompt, option_index FROM vibe_sync_answers WHERE vibe_pass = ?').all(vibePass);
  const map = {};
  rows.forEach((r) => {
    map[r.prompt] = r.option_index;
  });
  return map;
}

// ==============================================================
// ANTI-ABUSE: TOKEN-BUCKET RATE LIMITER & REPORT SHADOW-MUTE
// ==============================================================

const rateBuckets = new Map(); // `${key}:${bucket}` -> Array<timestamp>
const reportStrikes = new Map(); // targetUserId/pass -> Set<reporterUserId>
const mutedUntilMap = new Map(); // userId/pass -> timestamp

export function checkRateLimit(actorKey, action, maxRequests = 8, windowMs = 10000) {
  if (!actorKey) return { allowed: true };
  const muteUntil = mutedUntilMap.get(actorKey) || 0;
  if (Date.now() < muteUntil) {
    return {
      allowed: false,
      reason: 'You are temporarily muted due to multiple community reports.'
    };
  }

  const key = `${actorKey}:${action}`;
  const now = Date.now();
  const arr = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (arr.length >= maxRequests) {
    rateBuckets.set(key, arr);
    return {
      allowed: false,
      reason: 'Slow down! Please wait a few seconds before sending again.'
    };
  }
  arr.push(now);
  rateBuckets.set(key, arr);
  return { allowed: true };
}

export function recordReportStrike(reporterKey, targetKey) {
  if (!reporterKey || !targetKey || reporterKey === targetKey) return { strikes: 0, muted: false };
  if (!reportStrikes.has(targetKey)) {
    reportStrikes.set(targetKey, new Set());
  }
  const set = reportStrikes.get(targetKey);
  set.add(reporterKey);
  const strikes = set.size;
  let muted = false;
  if (strikes >= 3) {
    mutedUntilMap.set(targetKey, Date.now() + 10 * 60 * 1000);
    muted = true;
  }
  return { strikes, muted };
}

// ==============================================================
// BLOG POSTS PERSISTENCE (SQLite)
// ==============================================================

function sanitizeSlug(raw) {
  const clean = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return clean || `post-${Date.now().toString(36)}`;
}

function formatMonthYear(iso) {
  try {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return 'December 2026';
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  } catch {
    return 'December 2026';
  }
}

function computeReadTime(sections = [], excerpt = '') {
  const words = [
    excerpt,
    ...sections.flatMap((s) => [s.heading || '', ...(s.paragraphs || [])])
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} min read`;
}

function hydrateBlogRow(row) {
  if (!row) return null;
  let sections = [];
  let takeaways = [];
  try {
    sections = JSON.parse(row.sections_json || '[]');
  } catch {}
  try {
    takeaways = JSON.parse(row.takeaways_json || '[]');
  } catch {}
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    topic: row.topic,
    category: row.category,
    emoji: row.emoji || '✨',
    readTime: row.read_time || '5 min read',
    dateLabel: row.date_label,
    excerpt: row.excerpt,
    sections: Array.isArray(sections) ? sections : [],
    takeaways: Array.isArray(takeaways) ? takeaways : [],
    publishedIso: row.published_iso,
    updatedIso: row.updated_iso,
    isPublished: Boolean(row.is_published)
  };
}

export function seedBlogPostsIfEmpty(initialPosts = []) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM blog_posts').get();
  if ((row?.cnt || 0) > 0) return;

  const stmt = db.prepare(`
    INSERT INTO blog_posts (
      slug, title, topic, category, emoji, read_time, date_label, excerpt,
      sections_json, takeaways_json, published_iso, updated_iso, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const post of initialPosts) {
    const nowIso = post.publishedIso || new Date().toISOString();
    stmt.run(
      sanitizeSlug(post.slug || post.title),
      String(post.title || '').trim(),
      String(post.topic || post.category || 'Guide').trim(),
      String(post.category || 'Communication').trim(),
      String(post.emoji || '✨').trim(),
      String(post.readTime || computeReadTime(post.sections, post.excerpt)).trim(),
      String(post.dateLabel || formatMonthYear(nowIso)).trim(),
      String(post.excerpt || '').trim(),
      JSON.stringify(post.sections || []),
      JSON.stringify(post.takeaways || []),
      nowIso,
      nowIso
    );
  }
}

export function listBlogPostsDb({ includeDrafts = false } = {}) {
  const sql = includeDrafts
    ? 'SELECT * FROM blog_posts ORDER BY published_iso DESC, id DESC'
    : 'SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_iso DESC, id DESC';
  return db.prepare(sql).all().map(hydrateBlogRow);
}

export function getBlogPostBySlugDb(slug, { includeDrafts = false } = {}) {
  if (!slug) return null;
  const sql = includeDrafts
    ? 'SELECT * FROM blog_posts WHERE slug = ?'
    : 'SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1';
  return hydrateBlogRow(db.prepare(sql).get(String(slug).trim()));
}

export function saveBlogPostDb(input, existingSlug = null) {
  const title = String(input.title || '').trim();
  const topic = String(input.topic || input.category || 'Communication').trim();
  const category = String(input.category || 'Communication').trim();
  const emoji = String(input.emoji || '✨').trim().slice(0, 8) || '✨';
  const excerpt = String(input.excerpt || '').trim();
  const sections = Array.isArray(input.sections)
    ? input.sections
        .map((s) => ({
          heading: String(s?.heading || '').trim(),
          paragraphs: Array.isArray(s?.paragraphs)
            ? s.paragraphs.map((p) => String(p || '').trim()).filter(Boolean)
            : []
        }))
        .filter((s) => s.heading || s.paragraphs.length > 0)
    : [];
  const takeaways = Array.isArray(input.takeaways)
    ? input.takeaways.map((t) => String(t || '').trim()).filter(Boolean)
    : [];

  if (!title || !excerpt || sections.length === 0) {
    return { error: 'Title, excerpt, and at least one section with content are required.' };
  }

  const nowIso = new Date().toISOString();
  const readTime = String(input.readTime || '').trim() || computeReadTime(sections, excerpt);
  const isPublished = input.isPublished === false ? 0 : 1;

  if (existingSlug) {
    const existing = getBlogPostBySlugDb(existingSlug, { includeDrafts: true });
    if (!existing) {
      return { error: 'Article not found.' };
    }
    const targetSlug = input.slug ? sanitizeSlug(input.slug) : existing.slug;
    if (targetSlug !== existing.slug) {
      const collision = getBlogPostBySlugDb(targetSlug, { includeDrafts: true });
      if (collision) {
        return { error: `Another article already uses slug "${targetSlug}".` };
      }
    }
    const dateLabel = String(input.dateLabel || existing.dateLabel || formatMonthYear(existing.publishedIso)).trim();

    db.prepare(`
      UPDATE blog_posts SET
        slug = ?, title = ?, topic = ?, category = ?, emoji = ?,
        read_time = ?, date_label = ?, excerpt = ?, sections_json = ?,
        takeaways_json = ?, updated_iso = ?, is_published = ?
      WHERE id = ?
    `).run(
      targetSlug,
      title,
      topic,
      category,
      emoji,
      readTime,
      dateLabel,
      excerpt,
      JSON.stringify(sections),
      JSON.stringify(takeaways),
      nowIso,
      isPublished,
      existing.id
    );

    return { ok: true, post: getBlogPostBySlugDb(targetSlug, { includeDrafts: true }) };
  }

  let baseSlug = sanitizeSlug(input.slug || title);
  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (getBlogPostBySlugDb(uniqueSlug, { includeDrafts: true })) {
    uniqueSlug = `${baseSlug}-${suffix++}`;
  }

  const dateLabel = String(input.dateLabel || formatMonthYear(nowIso)).trim();

  db.prepare(`
    INSERT INTO blog_posts (
      slug, title, topic, category, emoji, read_time, date_label, excerpt,
      sections_json, takeaways_json, published_iso, updated_iso, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uniqueSlug,
    title,
    topic,
    category,
    emoji,
    readTime,
    dateLabel,
    excerpt,
    JSON.stringify(sections),
    JSON.stringify(takeaways),
    nowIso,
    nowIso,
    isPublished
  );

  return { ok: true, post: getBlogPostBySlugDb(uniqueSlug, { includeDrafts: true }) };
}

export function deleteBlogPostDb(slug) {
  if (!slug) return { error: 'Missing slug.' };
  const res = db.prepare('DELETE FROM blog_posts WHERE slug = ?').run(String(slug).trim());
  return { ok: res.changes > 0 };
}
