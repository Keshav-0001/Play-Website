import React, { useState, useEffect, useRef, useId } from 'react';
import {
  X,
  Send,
  RefreshCw,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Gamepad2
} from 'lucide-react';

const BOT_NAME = 'Angel';
const BOT_TAGLINE = 'Welcome to the sea of strangers.';

const ALL_GAMES = [
  {
    id: 'vibe_sync',
    icon: '🔮',
    name: 'Vibe Sync',
    tag: 'Blind Reveal · 5 Categories',
    desc: 'Surprise Mix, Chill Vibes, Would You Rather, Deep 3AM, or Flirt & Spicy.'
  },
  {
    id: 'memory_flip',
    icon: '🃏',
    name: 'Flip the Card',
    tag: '4×4 Matrix · 3 or 5 Rounds',
    desc: 'Take turns flipping cards and matching pairs faster than your partner.'
  },
  {
    id: 'draw_guess',
    icon: '🎨',
    name: 'Draw & Guess',
    tag: 'Skribbl · 3, 5, or 10 Rounds',
    desc: 'Draw secret words live on a shared canvas while your partner guesses.'
  },
  {
    id: 'tic_tac_toe',
    icon: '❌⭕',
    name: 'Tic-Tac-Toe',
    tag: 'Quick Match',
    desc: 'Classic fast-paced 3×3 round right inside your chat.'
  },
  {
    id: 'rps',
    icon: '🪨📄✂️',
    name: 'Stone Paper Scissors',
    tag: 'Best of 3 Showdown',
    desc: 'Pick your move secretly—both choices reveal together each round.'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'chat', label: 'Chat & Calls' },
  { id: 'games', label: 'Games' },
  { id: 'safety', label: 'Safety' }
];

const GENERAL_QUESTIONS = [
  {
    id: 'free-no-signup',
    category: 'privacy',
    q: 'Do I need to pay or sign up to chat?',
    a: 'No! ChatNPlay is 100% free with zero paid tiers, and no sign-up, email, or phone number is needed—just pick a nickname and start chatting.',
    keywords: ['free', 'price', 'cost', 'pay', 'paying', 'anything', 'money', 'signup', 'sign up', 'register', 'account', 'login', 'email', 'phone'],
    followUps: ['data-stored', 'online-now']
  },
  {
    id: 'data-stored',
    category: 'privacy',
    q: 'Are my messages or personal data stored?',
    a: 'Your conversations are ephemeral: messages travel through active server memory for live delivery only and are cleared once a chat ends—zero chat logs are saved. Only your local preferences (like nickname and Vibe Pass token) stay in your browser.',
    keywords: ['data', 'stored', 'store', 'log', 'logs', 'history', 'save', 'saved', 'database', 'privacy', 'anonymous', 'anon', 'track'],
    link: { label: 'Read Privacy Policy', href: '/privacy' },
    followUps: ['free-no-signup', 'vibe-pass']
  },
  {
    id: 'online-now',
    category: 'chat',
    q: 'How many people are online right now?',
    a: null, // Dynamically fetched from /health
    keywords: ['online', 'active', 'users', 'people', 'live', 'many', 'lounges', 'status', 'who'],
    followUps: ['free-no-signup', 'explore-games']
  },
  {
    id: 'intro-limit',
    category: 'chat',
    q: 'Why is there a 2-message intro limit?',
    a: 'When messaging someone new directly, you can send up to 2 intro messages first. As soon as your partner replies, full unlimited chat and voice calling unlock automatically. This keeps cold-spam flooding out.',
    keywords: ['2', 'two', 'limit', 'intro', 'message', 'unlock', 'reply', 'spam', 'wait'],
    followUps: ['voice-calls', 'vibe-pass']
  },
  {
    id: 'voice-calls',
    category: 'chat',
    q: 'Can I make voice calls, and when do they unlock?',
    a: 'Yes—you can make audio-only calls (there is no webcam/video mode). In direct chats, the Call button unlocks once your partner replies to your intro message, and a live WebRTC audio call only starts if they accept.',
    keywords: ['voice', 'call', 'calls', 'audio', 'mic', 'when', 'unlock', 'video', 'camera', 'webcam', 'webrtc'],
    followUps: ['intro-limit', 'data-stored']
  },
  {
    id: 'explore-games',
    category: 'all_only',
    q: '🎮 Show me all ChatNPlay Games & how to play',
    type: 'show_games',
    keywords: ['game', 'games', 'play', 'list'],
    followUps: []
  },
  {
    id: 'vibe-pass',
    category: 'chat',
    q: 'What is Vibe Pass & Saved Vibes?',
    a: 'If both people mutually tap "Save Vibe" during a chat, your connection is saved with an anonymous Vibe Pass token stored locally in your browser. That lets you spot each other online again later without ever sharing phone numbers or socials.',
    keywords: ['vibe', 'pass', 'saved', 'bond', 'bonds', 'sparks', 'streak', 'friend', 'reconnect'],
    followUps: ['data-stored', 'explore-games']
  },
  {
    id: 'moderation-blocked',
    category: 'safety',
    q: 'Why was my message blocked by moderation?',
    a: 'ChatNPlay automatically filters abusive profanity, off-platform social media handle spam, and disguised phone numbers before delivery to keep conversations respectful and scam-free.',
    keywords: ['moderate', 'moderation', 'blocked', 'filter', 'censor', 'profanity', 'handle', 'instagram', 'snapchat', 'telegram'],
    link: { label: 'Community Guidelines', href: '/guidelines' },
    followUps: ['block-report', 'data-stored']
  },
  {
    id: 'block-report',
    category: 'safety',
    q: 'What if someone uses abusive words or I need to report?',
    a: 'ChatNPlay automatically blocks abusive profanity, social-handle spam, and phone numbers before delivery. You can also tap Block or Report anytime inside a chat—multiple community reports automatically mute repeat offenders.',
    keywords: ['abusive', 'abuse', 'bad', 'words', 'swear', 'curse', 'slur', 'block', 'report', 'harass', 'mute', 'ban', 'safe', 'safety', 'stranger', '18+'],
    link: { label: 'Safety Guidelines', href: '/safety' },
    followUps: ['moderation-blocked', 'data-stored']
  }
];

const GAME_QUESTIONS = [
  {
    id: 'game-start',
    category: 'games',
    q: 'How do I start a game with my partner?',
    a: 'Open any active 1-on-1 chat (or pick a 1-tap starter game in a fresh chat) and click the Games button in the message bar. Choose any of the 5 games—your partner gets a live invite card right in the chat.',
    keywords: ['start game', 'launch game', 'how to play', 'invite', 'games button'],
    followUps: ['game-split-chat', 'game-draw-guess']
  },
  {
    id: 'game-split-chat',
    category: 'games',
    q: 'Can we keep chatting while playing a game?',
    a: 'Yes! ChatNPlay opens games in a 70/30 Split Studio—the game board stays on one side while your live text chat stays open right next to it so you never miss a message.',
    keywords: ['split', 'chat while playing', 'side by side', 'studio', 'messages during game'],
    followUps: ['game-draw-guess', 'game-vibe-sync']
  },
  {
    id: 'game-draw-guess',
    category: 'games',
    q: 'How does Draw & Guess work?',
    a: 'Pick 3, 5, or 10 rounds. You and your partner take turns picking a secret word and sketching it on the shared neon canvas while the other person types guesses in real time to earn points.',
    keywords: ['draw', 'guess', 'skribbl', 'canvas', 'sketch', 'drawing', 'rounds'],
    followUps: ['game-flip-card', 'game-split-chat']
  },
  {
    id: 'game-flip-card',
    category: 'games',
    q: 'How does Flip the Card (4×4) work?',
    a: 'It is a 4×4 memory card grid played across 3 or 5 rounds. Players take turns flipping two cards—find a matching pair to score a point and keep your streak going!',
    keywords: ['flip', 'card', 'memory', '4x4', 'matrix', 'pairs'],
    followUps: ['game-vibe-sync', 'game-ttt-rps']
  },
  {
    id: 'game-vibe-sync',
    category: 'games',
    q: 'What is Vibe Sync & its 5 categories?',
    a: 'Vibe Sync is a blind-reveal compatibility game. Both players answer the same prompt secretly before answers unlock together. Categories include Surprise Mix, Chill Vibes, Would You Rather, Deep 3AM, and Flirt & Spicy.',
    keywords: ['vibe sync', 'blind', 'reveal', 'would you rather', 'deep 3am', 'spicy', 'chill'],
    followUps: ['game-ttt-rps', 'game-start']
  },
  {
    id: 'game-ttt-rps',
    category: 'games',
    q: 'How do Tic-Tac-Toe & Stone Paper Scissors work?',
    a: 'Tic-Tac-Toe gives you an instant 3×3 match right in chat. Stone Paper Scissors (RPS) runs as a Best-of-3 showdown where both players lock in Rock, Paper, or Scissors secretly before each round reveals.',
    keywords: ['tic', 'tac', 'toe', 'rps', 'stone', 'paper', 'scissors', 'rock', 'best of 3'],
    followUps: ['game-start', 'game-split-chat']
  }
];

const ALL_QA_ITEMS = [...GENERAL_QUESTIONS, ...GAME_QUESTIONS];

function AngelAvatar({ size = 'md', className = '' }) {
  const uid = useId();
  const hairId = `angelHair-${uid}`;
  const dressId = `angelDress-${uid}`;
  const haloId = `angelHalo-${uid}`;
  const dims =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
      ? 'w-11 h-11'
      : size === 'xl'
      ? 'w-14 h-14 sm:w-16 sm:h-16'
      : 'w-9 h-9';

  return (
    <div
      className={`relative rounded-full p-[2px] bg-gradient-to-tr from-indigo-500 via-pink-400 to-amber-300 shadow-lg shadow-pink-500/25 shrink-0 ${dims} ${className}`}
    >
      <div className="w-full h-full rounded-full bg-[#121426] overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 64 64"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={hairId} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3b2667" />
              <stop offset="55%" stopColor="#261947" />
              <stop offset="100%" stopColor="#16102c" />
            </linearGradient>
            <linearGradient id={dressId} x1="18" y1="45" x2="46" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <linearGradient id={haloId} x1="20" y1="6" x2="44" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#fcd34d" />
            </linearGradient>
          </defs>

          {/* Subtle Cosmic Backdrop */}
          <circle cx="32" cy="32" r="32" fill="#13162b" />
          <circle cx="48" cy="16" r="1.4" fill="#fde68a" opacity="0.85" />
          <circle cx="15" cy="20" r="1.1" fill="#a5b4fc" opacity="0.8" />

          {/* Glowing Halo */}
          <ellipse
            cx="32"
            cy="10.5"
            rx="11"
            ry="2.8"
            stroke={`url(#${haloId})`}
            strokeWidth="2.1"
          />

          {/* Flowing Back Hair */}
          <path
            d="M15 30C15 18.5 22.5 13 32 13C41.5 13 49 18.5 49 30C49 39.5 47 47 44 51H20C17 47 15 39.5 15 30Z"
            fill={`url(#${hairId})`}
          />

          {/* Shoulders / Top */}
          <path
            d="M14 62C15.5 51.5 22.5 47 32 47C41.5 47 48.5 51.5 50 62H14Z"
            fill={`url(#${dressId})`}
          />

          {/* Neck */}
          <rect x="28" y="39" width="8" height="10" rx="4" fill="#f7c8ae" />

          {/* Face */}
          <ellipse cx="32" cy="30.5" rx="11.5" ry="12.8" fill="#fbd7c2" />

          {/* Soft Cheek Blush */}
          <ellipse cx="24.5" cy="33.2" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.35" />
          <ellipse cx="39.5" cy="33.2" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.35" />

          {/* Expressive Eyes & Eyelashes */}
          <path
            d="M24.2 29.3C25.2 27.9 27.6 27.9 28.6 29.3"
            stroke="#2a1c42"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="26.4" cy="29.8" r="1.4" fill="#24173b" />
          <circle cx="26.9" cy="29.3" r="0.45" fill="#ffffff" />

          <path
            d="M35.4 29.3C36.4 27.9 38.8 27.9 39.8 29.3"
            stroke="#2a1c42"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="37.6" cy="29.8" r="1.4" fill="#24173b" />
          <circle cx="38.1" cy="29.3" r="0.45" fill="#ffffff" />

          {/* Eyebrows */}
          <path d="M23.8 25.8C25 25 27.4 25 28.6 25.7" stroke="#3d275f" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M35.4 25.7C36.6 25 39 25 40.2 25.8" stroke="#3d275f" strokeWidth="1.2" strokeLinecap="round" />

          {/* Warm Smile */}
          <path
            d="M28.5 35.8C30.4 37.6 33.6 37.6 35.5 35.8"
            stroke="#be185d"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Front Hair / Parted Bangs */}
          <path
            d="M20 27C20.5 19 26 15.5 32 15.5C38 15.5 43.5 19 44 27C41.5 22.5 37 20.5 32.8 20.5C29.5 23.2 24 24.5 20 27Z"
            fill={`url(#${hairId})`}
          />
          {/* Hair Shine Highlight */}
          <path
            d="M24.5 18.5C27.5 16.8 31.5 16.5 35.5 17.3"
            stroke="#a78bfa"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      </div>
    </div>
  );
}

function getBackendBaseUrl() {
  if (typeof window === 'undefined') return '';
  const envSocketUrl = import.meta.env.PUBLIC_SOCKET_URL?.trim();
  if (envSocketUrl) return envSocketUrl.replace(/\/+$/, '');
  if (window.location.port === '4321') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return window.location.origin;
}

function getActiveUsername() {
  if (typeof window === 'undefined') return 'Stranger';

  try {
    const liveInput = document.getElementById('nickInput');
    if (liveInput && typeof liveInput.value === 'string' && liveInput.value.trim()) {
      return liveInput.value.trim();
    }

    const sessionRaw = sessionStorage.getItem('vibechat_profile');
    if (sessionRaw) {
      const parsed = JSON.parse(sessionRaw);
      if (parsed?.nickname && String(parsed.nickname).trim()) {
        return String(parsed.nickname).trim();
      }
    }

    const localRaw =
      localStorage.getItem('vibechat_profile_pref') ||
      localStorage.getItem('vibechat_profile');
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed?.nickname && String(parsed.nickname).trim()) {
        return String(parsed.nickname).trim();
      }
    }
  } catch {
    // Ignore storage parse issues and fall back to Stranger
  }

  return 'Stranger';
}

function findBestQuestionMatch(input) {
  const clean = input.toLowerCase().trim();
  if (!clean) return null;

  const tokens = clean.split(/[^a-z0-9+]+/).filter((t) => t.length >= 2);
  let best = null;
  let bestScore = 0;

  for (const item of ALL_QA_ITEMS) {
    let score = 0;
    const qLower = item.q.toLowerCase();

    if (qLower.includes(clean)) score += 6;

    for (const kw of item.keywords || []) {
      if (clean.includes(kw)) {
        score += kw.includes(' ') ? 4 : 3;
      }
    }

    for (const token of tokens) {
      if (qLower.includes(token)) score += 1.5;
      if ((item.keywords || []).some((kw) => kw.includes(token))) score += 1.5;
    }

    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return bestScore >= 2 ? best : null;
}

function createInitialMessages(username) {
  const ts = Date.now();
  return [
    {
      id: `greet-${ts}`,
      sender: 'bot',
      type: 'greeting',
      text: `Hey ${username}! 👋 I'm ${BOT_NAME} — ${BOT_TAGLINE} Pick any question below to get an instant answer:`
    },
    {
      id: `questionnaire-initial-${ts}`,
      sender: 'bot',
      type: 'questionnaire'
    }
  ];
}

export default function HelpChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState('Stranger');
  const [activeCategory, setActiveCategory] = useState('all');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  const scrollEndRef = useRef(null);
  const timerRef = useRef(null);

  const openWidget = () => {
    const resolvedName = getActiveUsername();
    setUsername(resolvedName);
    setHasUnread(false);

    setMessages((prev) => {
      if (prev.length === 0) {
        return createInitialMessages(resolvedName);
      }
      const hasUserAsked = prev.some((m) => m.sender === 'user');
      if (!hasUserAsked) {
        return createInitialMessages(resolvedName);
      }
      return prev;
    });

    setIsOpen(true);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen, activeCategory]);

  const appendBotReply = async (item) => {
    if (item.type === 'show_games') {
      setMessages((prev) => [
        ...prev,
        {
          id: 'bot-games-' + Date.now(),
          sender: 'bot',
          type: 'games_showcase',
          text: `Here are all ${ALL_GAMES.length} live games you can play side-by-side while chatting! Pick any game question below to learn how it works:`
        }
      ]);
      return;
    }

    let replyText = item.a;
    const replyLink = item.link || null;

    if (item.id === 'online-now') {
      try {
        const res = await fetch(`${getBackendBaseUrl()}/health`);
        if (res.ok) {
          const data = await res.json();
          const count = data.registeredOnline || data.online || 0;
          const lounges = data.lounges || 5;
          const activeRooms = data.activeRooms || 0;
          replyText =
            count > 0
              ? `Right now there ${count === 1 ? 'is' : 'are'} ${count} user${count === 1 ? '' : 's'} online across ${lounges} Topic Lounges${activeRooms > 0 ? ` (${activeRooms} active 1-on-1 room${activeRooms === 1 ? '' : 's'})` : ''}.`
              : `${lounges} Topic Lounges are currently open and ready for you! Click "Start Chatting" anytime to jump in.`;
        } else {
          replyText = 'Live rooms and 5 Topic Lounges are ready—click "Start Chatting" on the home page to jump straight in!';
        }
      } catch {
        replyText = 'Live rooms and Topic Lounges are ready—click "Start Chatting" on the home page to connect right away!';
      }
    }

    const followUps = (item.followUps || [])
      .map((fid) => ALL_QA_ITEMS.find((q) => q.id === fid))
      .filter(Boolean);

    setMessages((prev) => [
      ...prev,
      {
        id: 'bot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        sender: 'bot',
        type: 'answer',
        text: replyText,
        link: replyLink,
        followUps
      }
    ]);
  };

  const handleSelectQuestion = (item) => {
    if (isTyping) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    setMessages((prev) => [
      ...prev,
      {
        id: 'usr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        sender: 'user',
        text: item.q
      }
    ]);

    setIsTyping(true);
    timerRef.current = setTimeout(async () => {
      await appendBotReply(item);
      setIsTyping(false);
    }, 220);
  };

  const handleSelectGameCategory = () => {
    setActiveCategory('games');
  };

  const handleShowQuestionnaire = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: 'questionnaire-' + Date.now(),
        sender: 'bot',
        type: 'questionnaire'
      }
    ]);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(false);
    setActiveCategory('all');
    const resolvedName = getActiveUsername();
    setUsername(resolvedName);
    setMessages(createInitialMessages(resolvedName));
  };

  const handleSendText = (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isTyping) return;

    setInputText('');
    setMessages((prev) => [
      ...prev,
      {
        id: 'usr-' + Date.now(),
        sender: 'user',
        text: trimmed
      }
    ]);

    const match = findBestQuestionMatch(trimmed);
    setIsTyping(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      if (match) {
        await appendBotReply(match);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: 'bot-' + Date.now(),
            sender: 'bot',
            type: 'answer',
            text: `I only answer pre-loaded ChatNPlay questions, ${username}. Try picking one of these popular questions or check our full FAQ:`,
            link: { label: 'Open Full FAQ', href: '/faq' },
            followUps: GENERAL_QUESTIONS.slice(0, 3)
          }
        ]);
      }
      setIsTyping(false);
    }, 240);
  };

  const getQuestionsForCategory = () => {
    if (activeCategory === 'games') return GAME_QUESTIONS;
    if (activeCategory === 'all') {
      return GENERAL_QUESTIONS;
    }
    return GENERAL_QUESTIONS.filter((q) => q.category === activeCategory);
  };

  const filteredQuestions = getQuestionsForCategory();

  return (
    <div className="fixed bottom-20 right-3 md:bottom-6 md:right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={`${BOT_NAME} — ${BOT_TAGLINE}`}
          className="mb-3 w-[calc(100vw-1.5rem)] sm:w-[400px] h-[530px] max-h-[calc(100dvh-11rem)] md:max-h-[calc(100dvh-6.5rem)] rounded-3xl bg-[#0d101b]/95 backdrop-blur-2xl border border-white/[0.12] shadow-2xl shadow-indigo-950/60 flex flex-col overflow-hidden"
        >
          {/* Header with Angel Lady Icon + Name + Tagline */}
          <div className="shrink-0 px-4 py-3 bg-gradient-to-r from-indigo-600/20 via-violet-600/15 to-pink-500/20 border-b border-white/[0.08] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <AngelAvatar size="lg" />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0d101b]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-white font-['Space_Grotesk',sans-serif] truncate">
                    {BOT_NAME}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full bg-pink-500/15 border border-pink-400/30 text-[9px] font-bold uppercase tracking-wider text-pink-300">
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-indigo-200/90 italic truncate">
                  {BOT_TAGLINE}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Restart chat"
                aria-label="Restart chat"
                className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close Angel"
                aria-label="Close Angel"
                className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Messages + Inline Questionnaire */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3">
            {messages.map((msg) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-white text-xs sm:text-[13px] font-medium leading-relaxed shadow-md shadow-indigo-900/30">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (msg.type === 'questionnaire') {
                return (
                  <div
                    key={msg.id}
                    className="bg-[#15192a]/90 border border-white/[0.09] rounded-2xl p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        Quick Questionnaire
                      </span>
                      <span className="text-[10px] text-neutral-500">Tap a question</span>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {CATEGORIES.map((cat) => {
                        const active = activeCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() =>
                              cat.id === 'games'
                                ? handleSelectGameCategory()
                                : setActiveCategory(cat.id)
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                              active
                                ? 'bg-indigo-500/25 border border-indigo-400/60 text-indigo-200'
                                : 'bg-white/[0.04] border border-white/[0.07] text-neutral-400 hover:text-white hover:bg-white/[0.08]'
                            }`}
                          >
                            {cat.id === 'games' ? '🎮 Games' : cat.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* If user selects Games: FIRST show all 5 games, THEN game questions */}
                    {activeCategory === 'games' && (
                      <div className="rounded-xl bg-[#0d101d] border border-pink-500/25 p-2.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>All 5 Live Games on ChatNPlay</span>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {ALL_GAMES.map((g) => (
                            <div
                              key={g.id}
                              className="flex items-start gap-2 px-2.5 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06]"
                            >
                              <span className="text-base leading-none mt-0.5">{g.icon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-white">{g.name}</span>
                                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                                    {g.tag}
                                  </span>
                                </div>
                                <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                                  {g.desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 pt-1">
                          Now ask a question about these games:
                        </div>
                      </div>
                    )}

                    {/* Clickable Question List */}
                    <div className="space-y-1.5">
                      {filteredQuestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectQuestion(item)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#0c0f1a]/90 hover:bg-indigo-500/15 border border-white/[0.07] hover:border-indigo-400/45 text-xs text-neutral-200 hover:text-white transition-all flex items-center justify-between gap-2 group cursor-pointer"
                        >
                          <span className="leading-snug">{item.q}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-indigo-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              if (msg.type === 'games_showcase') {
                return (
                  <div key={msg.id} className="flex items-start gap-2">
                    <AngelAvatar size="sm" className="mt-0.5" />
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#161a2b] border border-white/[0.09] text-neutral-200 text-xs sm:text-[13px] leading-relaxed space-y-2.5">
                        <p>{msg.text}</p>

                        <div className="space-y-1.5">
                          {ALL_GAMES.map((g) => (
                            <div
                              key={g.id}
                              className="flex items-start gap-2 px-2.5 py-2 rounded-xl bg-[#0d101c] border border-white/[0.07]"
                            >
                              <span className="text-base leading-none mt-0.5">{g.icon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-white">{g.name}</span>
                                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-pink-500/15 text-pink-300 border border-pink-400/25">
                                    {g.tag}
                                  </span>
                                </div>
                                <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                                  {g.desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 px-1">
                          Ask a game question:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {GAME_QUESTIONS.map((gq) => (
                            <button
                              key={gq.id}
                              type="button"
                              onClick={() => handleSelectQuestion(gq)}
                              className="px-2.5 py-1.5 rounded-xl bg-indigo-500/12 hover:bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-medium text-indigo-200 transition-colors cursor-pointer text-left"
                            >
                              {gq.q}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={handleShowQuestionnaire}
                            className="px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[11px] font-semibold text-neutral-300 transition-colors cursor-pointer"
                          >
                            📋 All Questions
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2">
                  <AngelAvatar size="sm" className="mt-0.5" />
                  <div className="flex flex-col items-start gap-2 min-w-0 flex-1">
                    <div className="max-w-[95%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#161a2b] border border-white/[0.09] text-neutral-200 text-xs sm:text-[13px] leading-relaxed shadow-sm">
                      <p>{msg.text}</p>

                      {msg.link && (
                        <a
                          href={msg.link.href}
                          className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 hover:underline"
                        >
                          <span>{msg.link.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {msg.type === 'answer' && (
                      <div className="flex flex-wrap gap-1.5 max-w-full">
                        {msg.followUps?.map((fq) => (
                          <button
                            key={fq.id}
                            type="button"
                            onClick={() => handleSelectQuestion(fq)}
                            className="px-2.5 py-1 rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/30 text-[11px] font-medium text-indigo-200 transition-colors cursor-pointer text-left"
                          >
                            {fq.q}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleShowQuestionnaire}
                          className="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[11px] font-semibold text-neutral-300 transition-colors cursor-pointer"
                        >
                          📋 All Questions
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2">
                <AngelAvatar size="sm" />
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#161a2b] border border-white/[0.09] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Keyword Input Bar */}
          <form
            onSubmit={handleSendText}
            className="shrink-0 p-2.5 border-t border-white/[0.08] bg-[#0a0c15]/90 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask ${BOT_NAME} (e.g. games, free, voice)...`}
              maxLength={120}
              className="flex-1 bg-[#141726] border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              aria-label="Send question"
              className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-500 text-white disabled:opacity-40 hover:opacity-95 transition-opacity cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Free-Floating Angel Launcher (no background box, gentle float & ambient glow) */}
      <button
        type="button"
        onClick={() => (isOpen ? setIsOpen(false) : openWidget())}
        aria-label={isOpen ? `Close ${BOT_NAME}` : `Chat with ${BOT_NAME} — ${BOT_TAGLINE}`}
        className="group relative flex items-center gap-2.5 bg-transparent border-0 p-1 focus:outline-none cursor-pointer select-none animate-float-1 hover:scale-105 active:scale-95 transition-transform duration-300"
      >
        {/* Subtle Ambient Halo Glow behind Angel */}
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-indigo-500/35 via-pink-500/35 to-amber-300/25 blur-xl opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none"
        />

        {/* Floating Text Label (no box, crisp text shadow in dark mode) */}
        <div
          data-angel-label="true"
          className="relative text-right leading-tight pointer-events-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
        >
          <div className="text-xs sm:text-sm font-extrabold font-['Space_Grotesk',sans-serif] bg-gradient-to-r from-white via-pink-200 to-amber-200 bg-clip-text text-transparent">
            {BOT_NAME}
          </div>
          <div className="hidden sm:block text-[10px] font-medium text-indigo-100/90 max-w-[170px] truncate">
            {isOpen ? 'Tap to minimize' : BOT_TAGLINE}
          </div>
        </div>

        {/* Free-Floating Lady Avatar */}
        <div className="relative">
          <AngelAvatar
            size="xl"
            className="shadow-[0_10px_28px_rgba(236,72,153,0.42)] group-hover:shadow-[0_12px_34px_rgba(129,140,248,0.55)] transition-shadow"
          />
          {isOpen ? (
            <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#121426] border border-pink-400/60 text-white flex items-center justify-center shadow-md">
              <X className="w-3 h-3" />
            </span>
          ) : (
            <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#06070a]">
              {hasUnread && (
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
              )}
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
