import React, { useState, useEffect } from 'react';
import {
  Lock,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  FileText
} from 'lucide-react';
import { BLOG_CATEGORIES } from '../data/blogSeed.js';

const QUICK_EMOJIS = ['✨', '🧠', '🌟', '🦁', '🧘', '💬', '🔗', '🌊', '🎭', '💡'];

function getApiBaseUrl() {
  if (typeof window === 'undefined') return '';
  const envUrl = import.meta.env.PUBLIC_SOCKET_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (window.location.port === '4321') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return window.location.origin;
}

function emptyDraft() {
  return {
    editingSlug: null,
    title: '',
    slug: '',
    topic: '',
    category: BLOG_CATEGORIES[0],
    emoji: '✨',
    readTime: '',
    excerpt: '',
    sections: [
      { heading: '', paragraphsText: '' },
      { heading: '', paragraphsText: '' }
    ],
    takeawaysText: '',
    isPublished: true
  };
}

export default function AdminBlogPanel() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem('cnp_admin_token') || '';
    } catch {
      return '';
    }
  });

  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [posts, setPosts] = useState([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string, slug?: string }

  const apiBase = getApiBaseUrl();

  const authHeaders = (extra = {}) => {
    const headers = { ...extra };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const loadStatusAndPosts = async (currentToken = token) => {
    setStatusLoading(true);
    try {
      const headers = currentToken ? { Authorization: `Bearer ${currentToken}` } : {};
      const res = await fetch(`${apiBase}/api/admin/status`, {
        credentials: 'same-origin',
        headers
      });
      const data = await res.json();
      setConfigured(Boolean(data.configured));
      setAuthenticated(Boolean(data.authenticated));
      if (data.authenticated) {
        await fetchPosts(currentToken);
      }
    } catch {
      setAuthError('Could not connect to server API. Make sure `node server/index.js` is running.');
    } finally {
      setStatusLoading(false);
    }
  };

  const fetchPosts = async (currentToken = token) => {
    const headers = currentToken ? { Authorization: `Bearer ${currentToken}` } : {};
    const res = await fetch(`${apiBase}/api/admin/posts`, {
      credentials: 'same-origin',
      headers
    });
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts || []);
    }
  };

  useEffect(() => {
    loadStatusAndPosts();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch(`${apiBase}/api/admin/login`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Login failed.');
      } else {
        const nextToken = data.token || '';
        setToken(nextToken);
        try {
          if (nextToken) sessionStorage.setItem('cnp_admin_token', nextToken);
        } catch {}
        setPassword('');
        setAuthenticated(true);
        await fetchPosts(nextToken);
      }
    } catch {
      setAuthError('Network error while logging in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${apiBase}/api/admin/logout`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders()
      });
    } catch {}
    try {
      sessionStorage.removeItem('cnp_admin_token');
    } catch {}
    setToken('');
    setAuthenticated(false);
    setPosts([]);
  };

  const handleAddSection = () => {
    setDraft((prev) => ({
      ...prev,
      sections: [...prev.sections, { heading: '', paragraphsText: '' }]
    }));
  };

  const handleRemoveSection = (idx) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.length > 1 ? prev.sections.filter((_, i) => i !== idx) : prev.sections
    }));
  };

  const handleSectionChange = (idx, field, value) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    }));
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const parsedSections = draft.sections
      .map((s) => ({
        heading: s.heading.trim(),
        paragraphs: s.paragraphsText
          .split(/\n\s*\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
      }))
      .filter((s) => s.heading || s.paragraphs.length > 0);

    const parsedTakeaways = draft.takeawaysText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•✓*]\s*/, '').trim())
      .filter(Boolean);

    if (!draft.title.trim() || !draft.excerpt.trim() || parsedSections.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Please provide a Title, Excerpt, and at least one Section with content.'
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: draft.title.trim(),
        slug: draft.slug.trim() || undefined,
        topic: draft.topic.trim() || draft.category,
        category: draft.category,
        emoji: draft.emoji.trim() || '✨',
        readTime: draft.readTime.trim() || undefined,
        excerpt: draft.excerpt.trim(),
        sections: parsedSections,
        takeaways: parsedTakeaways,
        isPublished: draft.isPublished
      };

      const isEditing = Boolean(draft.editingSlug);
      const url = isEditing
        ? `${apiBase}/api/admin/posts/${encodeURIComponent(draft.editingSlug)}`
        : `${apiBase}/api/admin/posts`;

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not save article.' });
      } else {
        await fetchPosts();
        setFeedback({
          type: 'success',
          text: isEditing
            ? 'Article updated! Live on /blog and /sitemap.xml.'
            : 'Article published! New card added to /blog and URL added to /sitemap.xml.',
          slug: data.post?.slug
        });
        setDraft(emptyDraft());
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving article.' });
    } finally {
      setSaving(false);
    }
  };

  const handleEditPost = (post) => {
    setFeedback(null);
    setDraft({
      editingSlug: post.slug,
      title: post.title,
      slug: post.slug,
      topic: post.topic,
      category: post.category,
      emoji: post.emoji || '✨',
      readTime: post.readTime || '',
      excerpt: post.excerpt,
      sections:
        post.sections?.length > 0
          ? post.sections.map((s) => ({
              heading: s.heading || '',
              paragraphsText: (s.paragraphs || []).join('\n\n')
            }))
          : [{ heading: '', paragraphsText: '' }],
      takeawaysText: (post.takeaways || []).join('\n'),
      isPublished: Boolean(post.isPublished)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePublish = async (post) => {
    try {
      const res = await fetch(`${apiBase}/api/admin/posts/${encodeURIComponent(post.slug)}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...post,
          isPublished: !post.isPublished
        })
      });
      if (res.ok) {
        await fetchPosts();
      }
    } catch {}
  };

  const handleDeletePost = async (post) => {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    try {
      const res = await fetch(`${apiBase}/api/admin/posts/${encodeURIComponent(post.slug)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: authHeaders()
      });
      if (res.ok) {
        if (draft.editingSlug === post.slug) setDraft(emptyDraft());
        await fetchPosts();
      }
    } catch {}
  };

  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto my-20 glass-panel rounded-3xl p-8 text-center text-sm text-neutral-300">
        Checking admin session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto my-14 px-4 w-full">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white font-['Space_Grotesk',sans-serif]">
                ChatNPlay Blog Admin
              </h1>
              <p className="text-xs text-neutral-400">
                Private publisher panel (noindex • hidden from site nav)
              </p>
            </div>
          </div>

          {!configured && (
            <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 leading-relaxed">
              <strong>Setup required:</strong> Add <code className="font-mono">ADMIN_BLOG_PASSWORD=your-password</code> to your <code className="font-mono">.env</code> file and restart the Node server.
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_BLOG_PASSWORD"
                required
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn || !configured}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 disabled:opacity-50 cursor-pointer"
            >
              {loggingIn ? 'Unlocking...' : 'Unlock Blog Publisher'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 w-full space-y-8">
      {/* Admin Top Header */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white shadow-md">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white font-['Space_Grotesk',sans-serif]">
              Blog Publisher Dashboard
            </h1>
            <p className="text-xs text-neutral-400">
              Published articles automatically create cards on <a href="/blog" className="text-indigo-300 hover:underline">/blog</a> and update <a href="/sitemap.xml" className="text-indigo-300 hover:underline">/sitemap.xml</a>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/blog"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-indigo-500/15 border border-white/[0.1] text-xs font-bold text-indigo-300"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Blog</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-xs font-bold text-rose-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
          {feedback.slug && (
            <a
              href={`/blog/${feedback.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:opacity-90"
            >
              Open Article →
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Article Composer Form */}
        <form onSubmit={handleSavePost} className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <h2 className="text-base sm:text-lg font-extrabold text-white font-['Space_Grotesk',sans-serif] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span>{draft.editingSlug ? `Editing: ${draft.editingSlug}` : 'Write New Blog Article'}</span>
            </h2>
            {draft.editingSlug && (
              <button
                type="button"
                onClick={() => setDraft(emptyDraft())}
                className="text-xs font-bold text-indigo-300 hover:underline cursor-pointer"
              >
                + New Blank Article
              </button>
            )}
          </div>

          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                Article Title *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. The Art of Eye Contact & Vocal Warmth in Online Chats"
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                Topic Badge Label *
              </label>
              <input
                type="text"
                value={draft.topic}
                onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
                placeholder="e.g. Art of Seduction Lessons"
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                Category Filter
              </label>
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                URL Slug (auto if blank)
              </label>
              <input
                type="text"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="e.g. art-of-vocal-warmth"
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                Read Time (auto if blank)
              </label>
              <input
                type="text"
                value={draft.readTime}
                onChange={(e) => setDraft({ ...draft, readTime: e.target.value })}
                placeholder="e.g. 5 min read"
                className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Emoji Selector */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">
              Card Icon Emoji
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setDraft({ ...draft, emoji: em })}
                  className={`w-8 h-8 rounded-xl text-base flex items-center justify-center border transition-all cursor-pointer ${
                    draft.emoji === em
                      ? 'bg-indigo-600 text-white border-indigo-400 scale-105'
                      : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.1]'
                  }`}
                >
                  {em}
                </button>
              ))}
              <input
                type="text"
                value={draft.emoji}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                maxLength={4}
                className="w-14 bg-[#11131c]/90 border border-white/10 rounded-xl px-2 py-1.5 text-center text-sm text-white"
              />
            </div>
          </div>

          {/* Card Excerpt */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">
              Card Summary / Excerpt *
            </label>
            <textarea
              required
              rows={2}
              value={draft.excerpt}
              onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
              placeholder="Short 2-line preview shown on the blog card and Google meta description..."
              className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Sections Builder (matches [slug].astro format) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-300">
                Article Sections * <span className="font-normal text-neutral-500">(separate paragraphs with a blank line)</span>
              </label>
              <button
                type="button"
                onClick={handleAddSection}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-bold text-indigo-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>

            {draft.sections.map((sec, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#0c0f1a]/90 border border-white/[0.08] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-pink-300">Section {idx + 1}</span>
                  {draft.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSection(idx)}
                      className="text-[11px] text-rose-300 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={sec.heading}
                  onChange={(e) => handleSectionChange(idx, 'heading', e.target.value)}
                  placeholder="Section Heading (e.g. 1. Why Pacing Matters)"
                  className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
                />
                <textarea
                  rows={4}
                  value={sec.paragraphsText}
                  onChange={(e) => handleSectionChange(idx, 'paragraphsText', e.target.value)}
                  placeholder="Write paragraphs for this section. Press Enter twice for a new paragraph..."
                  className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            ))}
          </div>

          {/* Key Takeaways */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">
              Key Lessons &amp; Takeaways <span className="font-normal text-neutral-500">(one bullet per line)</span>
            </label>
            <textarea
              rows={3}
              value={draft.takeawaysText}
              onChange={(e) => setDraft({ ...draft, takeawaysText: e.target.value })}
              placeholder={"Listen more than you perform.\nKeep calm pacing and open curiosity."}
              className="w-full bg-[#11131c]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Publish Checkbox & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                className="rounded border-white/20 accent-indigo-500"
              />
              <span>Publish immediately on /blog &amp; /sitemap.xml</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : draft.editingSlug
                ? 'Save Changes'
                : draft.isPublished
                ? 'Publish Article →'
                : 'Save as Draft'}
            </button>
          </div>
        </form>

        {/* RIGHT: Live Card Preview + Existing Articles List */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Card Preview */}
          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Live /blog Card Preview
            </div>
            <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-500/12 border border-pink-400/30 text-[11px] font-bold text-pink-300">
                    <span>{draft.emoji || '✨'}</span>
                    <span>{draft.topic || draft.category}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-cyan-300">
                    {draft.readTime || 'Auto min read'}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-white font-['Space_Grotesk',sans-serif] leading-snug mb-2">
                  {draft.title || 'Your Article Headline Appears Here'}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {draft.excerpt || 'Your short 2-line article excerpt will preview right here before publishing.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs font-bold">
                <span className="text-neutral-500 font-medium">Today</span>
                <span className="text-indigo-300">Read Full Article →</span>
              </div>
            </div>
          </div>

          {/* Published & Draft Posts List */}
          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white font-['Space_Grotesk',sans-serif]">
                All Blog Articles ({posts.length})
              </h2>
            </div>

            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {posts.map((post) => (
                <div
                  key={post.slug}
                  className="p-3.5 rounded-2xl bg-[#0c0f1a]/90 border border-white/[0.08] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="text-xs">{post.emoji}</span>
                        <span className="text-[10px] font-bold text-pink-300">{post.topic}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            post.isPublished
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          {post.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-white leading-snug line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-semibold text-neutral-300"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleEditPost(post)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-[11px] font-semibold text-indigo-300 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(post)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-[11px] font-semibold text-amber-300 cursor-pointer"
                    >
                      {post.isPublished ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{post.isPublished ? 'Unpublish' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-[11px] font-semibold text-rose-300 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
