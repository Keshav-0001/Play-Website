import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { 
  Dices, 
  Send, 
  SkipForward, 
  Flag, 
  ShieldAlert, 
  Sparkles, 
  Loader2, 
  RefreshCw, 
  X, 
  MessageSquareOff,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Users,
  MessageCircle,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  LogOut,
  Smile,
  Bell,
  Check,
  CheckCheck,
  Ban,
  Lock,
  Unlock,
  CheckCircle2,
  User,
  Zap,
  Pencil,
  Gamepad2,
  Flame,
  Heart,
  Copy,
  Key,
  Timer,
  Award,
  Music,
  ArrowLeft,
  Sun,
  Moon,
  Share2
} from 'lucide-react';
import { sounds } from '../utils/soundEffects.js';
import { ambientAudio, AMBIENT_MODES } from '../utils/ambientAudio.js';
import { GameLauncherDrawer, GameMessageCard } from './ChatGames.jsx';
import { PublicLoungeView } from './PublicLoungeView.jsx';
import { SkribblArena } from './SkribblArena.jsx';
import { GameSplitArena } from './GameSplitArena.jsx';
import { ConnectionWalker } from './ConnectionWalker.jsx';

const BADGE_OPTIONS = [
  { id: 'funny', label: 'Funny', icon: '😂' },
  { id: 'listener', label: 'Good Listener', icon: '🎧' },
  { id: 'voice', label: 'Great Voice', icon: '🎙️' },
  { id: 'energy', label: 'High Energy', icon: '🔥' },
  { id: 'respectful', label: 'Respectful', icon: '✨' }
];

// Visual Avatar Component with Distinct Male (Cyan/Blue), Female (Rose/Pink) & Cosmic Aura Styling
const AURA_RING_MAP = {
  gold: 'ring-2 ring-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.65)]',
  neon: 'ring-2 ring-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.65)]',
  rose: 'ring-2 ring-pink-400 shadow-[0_0_16px_rgba(244,114,182,0.65)]',
  default: ''
};

function UserAvatar({ gender, size = 'md', isOnline = true, showRing = true, auraStyle = 'default', className = '' }) {
  const isFemale = gender === 'female';
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-2xl',
    '2xl': 'w-20 h-20 text-3xl'
  };
  const dotMap = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
    xl: 'w-4 h-4',
    '2xl': 'w-5 h-5'
  };

  const selectedSize = sizeMap[size] || sizeMap.md;
  const selectedDot = dotMap[size] || dotMap.md;
  const auraClass = AURA_RING_MAP[auraStyle] || '';

  return (
    <div
      className={`relative ${selectedSize} rounded-full shrink-0 flex items-center justify-center shadow-lg transition-transform ${
        isFemale
          ? 'bg-gradient-to-tr from-rose-500 via-pink-500 to-rose-400 text-white shadow-rose-500/25 border border-pink-400/40'
          : 'bg-gradient-to-tr from-cyan-600 via-sky-500 to-blue-500 text-white shadow-cyan-500/25 border border-sky-400/40'
      } ${auraClass} ${className}`}
    >
      <svg
        className="w-3/5 h-3/5 text-white drop-shadow-sm"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="8" cy="10" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="16" cy="10" r="1.3" fill="currentColor" stroke="none" />
        <path d="M7.5 14.5c1.5 2.2 7.5 2.2 9 0" />
      </svg>

      {showRing && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 ${selectedDot} rounded-full border-2 border-[#12141c] ${
            isOnline ? 'bg-emerald-400' : 'bg-red-500'
          }`}
        >
          {isOnline && (
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60"></span>
          )}
        </span>
      )}
    </div>
  );
}

const COUNTRIES_LIST = [
  { code: 'ALL', name: 'All Countries', flag: '🌍' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'GLOBAL', name: 'Worldwide / Other', flag: '🌍' }
];

const COUNTRY_NAME_TO_CODE = {
  'india': 'in',
  'united states': 'us',
  'united states of america': 'us',
  'usa': 'us',
  'united kingdom': 'gb',
  'uk': 'gb',
  'great britain': 'gb',
  'canada': 'ca',
  'australia': 'au',
  'germany': 'de',
  'france': 'fr',
  'japan': 'jp',
  'brazil': 'br',
  'united arab emirates': 'ae',
  'uae': 'ae',
  'singapore': 'sg',
  'indonesia': 'id',
  'philippines': 'ph',
  'russia': 'ru',
  'spain': 'es',
  'italy': 'it',
  'south korea': 'kr',
  'korea': 'kr',
  'netherlands': 'nl',
  'mexico': 'mx',
  'south africa': 'za',
  'new zealand': 'nz'
};

function CountryFlag({ country, countryCode, size = 'sm', className = '' }) {
  const rawCode = (countryCode || '').trim().toLowerCase();
  if (
    rawCode === 'all' ||
    rawCode === 'global' ||
    country?.toLowerCase() === 'worldwide' ||
    country?.toLowerCase() === 'all countries'
  ) {
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`} title={country || 'Worldwide'}>
        <img src="/flags/globe.svg" alt="Worldwide" className="w-4 h-4 inline-block" />
      </span>
    );
  }

  const resolvedCode = (rawCode && rawCode.length === 2 && rawCode !== 'gl')
    ? rawCode
    : (COUNTRY_NAME_TO_CODE[country?.toLowerCase()?.trim()] || 'in');

  const sizeClasses = {
    xs: 'w-4 h-2.5',
    sm: 'w-4.5 h-3',
    md: 'w-5 h-3.5',
    lg: 'w-6 h-4'
  }[size] || 'w-4.5 h-3';

  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${className}`} title={country || resolvedCode.toUpperCase()}>
      <img
        src={`/flags/${resolvedCode}.png`}
        alt={country || resolvedCode.toUpperCase()}
        className={`${sizeClasses} rounded-[2px] object-cover shadow-xs border border-white/20 inline-block align-middle`}
        onError={(e) => {
          if (!e.currentTarget.dataset.retried) {
            e.currentTarget.dataset.retried = 'true';
            e.currentTarget.src = `https://flagcdn.com/w40/${resolvedCode}.png`;
          }
        }}
      />
    </span>
  );
}

function TypingDots({ color = 'bg-emerald-400', size = 'w-1.5 h-1.5' }) {
  return (
    <span className="inline-flex items-center gap-0.5 ml-0.5">
      <span className={`${size} rounded-full ${color} animate-bounce`} style={{ animationDelay: '-0.32s' }}></span>
      <span className={`${size} rounded-full ${color} animate-bounce`} style={{ animationDelay: '-0.16s' }}></span>
      <span className={`${size} rounded-full ${color} animate-bounce`} style={{ animationDelay: '0s' }}></span>
    </span>
  );
}

function formatSystemMessage(text) {
  if (!text) return null;
  const parts = text.split(/(offline|online)/gi);
  return parts.map((part, i) => {
    const lower = part.toLowerCase();
    if (lower === 'offline') {
      return (
        <span key={i} className="text-red-400 font-bold">
          {part}
        </span>
      );
    }
    if (lower === 'online') {
      return (
        <span key={i} className="text-emerald-400 font-bold">
          {part}
        </span>
      );
    }
    return part;
  });
}

const EMOJI_CATEGORIES = [
  {
    id: 'smileys',
    name: 'Smileys',
    icon: '😊',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥹', '😊',
      '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙',
      '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎',
      '🥸', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁',
      '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😮‍💨', '😤',
      '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰',
      '😥', '😓', '🤗', '🤔', '🫣', '🤭', '🫢', '🫡', '🤫', '🫠',
      '🤥', '😶', '🫥', '😐', '😑', '😬', '🙄', '😯', '😦', '😧',
      '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '😵‍💫', '🤐', '🥴',
      '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿',
      '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃', '😺', '😸', '😹'
    ]
  },
  {
    id: 'gestures',
    name: 'Hands & Love',
    icon: '❤️',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
      '❤️‍🔥', '❤️‍🩹', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝',
      '👋', '🤚', '🖐️', '✋', '🖖', '🫱', '🫲', '🫳', '🫴', '👌',
      '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉',
      '👆', '🖕', '👇', '☝️', '🫵', '👍', '👎', '✊', '👊', '🤛',
      '🤜', '👏', '🙌', '🫶', '👐', '🤲', '🤝', '🙏', '✍️', '💅',
      '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '👀',
      '👁️', '👅', '👄', '🫦', '💋', '🫂', '🧑‍🤝‍🧑', '👫', '👬', '👭'
    ]
  },
  {
    id: 'vibes',
    name: 'Vibes & Sparkles',
    icon: '🔥',
    emojis: [
      '🔥', '✨', '⭐', '🌟', '💫', '💥', '💯', '💢', '🎉', '🎊',
      '🎈', '🎁', '🏆', '🥇', '🥈', '🥉', '👑', '💎', '🚀', '⚡',
      '🌈', '☀️', '🌙', '🪄', '🔮', '🎮', '🕹️', '🎲', '🎯', '🎳',
      '🎧', '🎵', '🎶', '🎸', '🎹', '🎤', '🎬', '🍿', '🕶️', '💃',
      '🕺', '🪩', '🍻', '🥂', '🍾', '🥃', '🍸', '🍹', '🧉', '☕',
      '📱', '💻', '💡', '🔔', '📣', '📢', '💸', '💰', '💳', '🧿'
    ]
  },
  {
    id: 'food',
    name: 'Food & Drinks',
    icon: '🍕',
    emojis: [
      '🍕', '🍔', '🍟', '🌭', '🍿', '🥓', '🥞', '🧇', '🥪', '🌮',
      '🌯', '🫔', '🥗', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟',
      '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🍧', '🍨', '🍦', '🥧',
      '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍩', '🍪', '☕',
      '🧋', '🍵', '🧃', '🥤', '🍺', '🍻', '🍷', '🥂', '🍾', '🥃',
      '🍎', '🍓', '🍒', '🍇', '🍉', '🍌', '🥭', '🍍', '🍑', '🥑'
    ]
  },
  {
    id: 'nature',
    name: 'Animals & Nature',
    icon: '🐶',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨',
      '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒',
      '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗',
      '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰',
      '🌸', '🌺', '🌹', '🌷', '💐', '🌻', '🌼', '🍀', '🌿', '🌱',
      '🌴', '🌵', '🍁', '🍂', '🍄', '🌍', '🌎', '🌏', '🌊', '🔥'
    ]
  }
];

export default function ChatRoom() {
  const [socket, setSocket] = useState(null);
  const [profile, setProfile] = useState({
    userId: '',
    nickname: 'Stranger',
    age: '22',
    gender: 'male',
    country: 'India',
    countryCode: 'IN',
    countryFlag: '🇮🇳',
    topics: ['#casual-banter']
  });

  // Navigation & Rail State
  const [sidebarTab, setSidebarTab] = useState('people'); // 'people' | 'chats'
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'male' | 'female'
  const [userList, setUserList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState('ALL');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [showDirectoryFilters, setShowDirectoryFilters] = useState(false);
  const [minAgeFilter, setMinAgeFilter] = useState(18);
  const [maxAgeFilter, setMaxAgeFilter] = useState(65); // 65 includes 60+
  const [mobileView, setMobileView] = useState('chat'); // 'users' | 'chat'
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('chatnplay_chat_theme') || 'dark';
      setTheme(saved);
      if (saved === 'light') {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light-theme');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light-theme');
      }
    } catch {}
  }, []);

  const handleToggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem('chatnplay_chat_theme', next);
    } catch {}
    if (next === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light-theme');
    }
  };
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editNickname, setEditNickname] = useState('');
  const [editCountryCode, setEditCountryCode] = useState('IN');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedEmojiCategory, setSelectedEmojiCategory] = useState('smileys');

  // Unread Message Notifications & Message Previews (userId -> count / text)
  const [unreadCounts, setUnreadCounts] = useState({});
  const [lastMessages, setLastMessages] = useState({});
  const [notificationToast, setNotificationToast] = useState(null);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [contactProfiles, setContactProfiles] = useState({});

  // Persistent conversation store: userId -> Array<Message>
  const [conversations, setConversations] = useState({});

  // Blocked users map: userId -> { isBlocked, iBlockedThem, theyBlockedMe }
  const [blockedMap, setBlockedMap] = useState({});
  const [showPartnerProfileModal, setShowPartnerProfileModal] = useState(false);
  const [blockConfirmModal, setBlockConfirmModal] = useState({
    isOpen: false,
    type: 'block', // 'block' | 'unblock'
    targetUserId: null,
    targetNickname: 'Stranger'
  });

  // Track user IDs that have been seen online during this active session
  const seenOnlineUserIdsRef = useRef(new Set());

  // Chat State: 'IDLE' | 'SEARCHING' | 'MATCHED' | 'DISCONNECTED'
  const [status, setStatus] = useState('IDLE');
  const [chatMode, setChatMode] = useState('direct'); // 'direct' | 'random'
  const [partner, setPartner] = useState(null);
  const [sharedTopics, setSharedTopics] = useState([]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [walkerState, setWalkerState] = useState(null);
  const [isTabVisible, setIsTabVisible] = useState(
    () => (typeof document === 'undefined' ? true : !document.hidden)
  );
  const walkShownPartnersRef = useRef(new Set());
  const pendingWalkKeysRef = useRef(new Set());
  const prevWalkConnRef = useRef({ key: null, bothActive: false });
  const [typingUsers, setTypingUsers] = useState({}); // { [userId]: boolean }
  const typingTimeoutsRef = useRef({});
  const [searchTime, setSearchTime] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [moderationNotice, setModerationNotice] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState('');

  // Phase 2 & Phase 3 State: Mini-Games, Public Lounges, Mutual Save Vibe Pass
  const [showGameDrawer, setShowGameDrawer] = useState(false);
  const [dismissedGamesNudgeMap, setDismissedGamesNudgeMap] = useState({}); // { [partnerUserId]: true }
  const [chatViewMode, setChatViewMode] = useState('chat'); // 'chat' | 'lounge'
  const [loungesSummary, setLoungesSummary] = useState([]);
  const [activeLounge, setActiveLounge] = useState(null);
  const [vibePass, setVibePass] = useState(() => {
    try {
      return localStorage.getItem('vibechat_vibe_pass') || '';
    } catch {
      return '';
    }
  });
  const [savedVibes, setSavedVibes] = useState(() => {
    try {
      const raw = localStorage.getItem('vibechat_saved_vibes');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [restorePassInput, setRestorePassInput] = useState('');
  const [vibePassCopied, setVibePassCopied] = useState(false);
  const [vibeRequestMap, setVibeRequestMap] = useState({}); // partnerUserId -> { isMutual, requestedByMe, requestedByPartner }
  const activeLoungeRef = useRef(null);
  const savedVibesRef = useRef(savedVibes);

  // Phase 4 & Phase 5 State: Speed Vibe, Compliment Badges, 6s Voice Intro, Confessions, Ambient Audio
  const [isSpeedMode, setIsSpeedMode] = useState(false);
  const [speedEndsAt, setSpeedEndsAt] = useState(null);
  const [speedSecondsLeft, setSpeedSecondsLeft] = useState(null);
  const [speedVoteStatus, setSpeedVoteStatus] = useState(null); // null | 'waiting' | 'partner_kept'
  const [givenBadgesMap, setGivenBadgesMap] = useState({}); // partnerUserId -> Array<badgeId>
  const [complimentDoneMap, setComplimentDoneMap] = useState({}); // partnerUserId -> true
  const [badgeCelebration, setBadgeCelebration] = useState(null); // { id, fromNickname, badgeId, badgeLabel, badgeIcon }
  const [badgeSentNotice, setBadgeSentNotice] = useState(null);
  const [incomingGameInvite, setIncomingGameInvite] = useState(null); // Floating invite if away from sender's chat
  const [gameAcceptedNotice, setGameAcceptedNotice] = useState(null); // KBC accept notification
  const [gameReadyUsers, setGameReadyUsers] = useState({}); // { [userId]: { gameLabel, gameIcon } } for yellow Chats highlight
  const [activeSkribblMsgId, setActiveSkribblMsgId] = useState(null); // 70/30 Split-Screen Skribbl Studio active message ID
  const openedSkribblIdsRef = useRef(new Set());
  const [ambientMode, setAmbientMode] = useState('off'); // 'off' | 'rain' | 'cosmic'

  // Phase 7 & 9 State: Daily Streak, Vibe Radar, Browser Alerts, Perks Wallet
  const [dailyVibe, setDailyVibe] = useState({
    streakDays: 1,
    sparks: 50,
    auraStyle: 'default',
    boostUntil: 0,
    dailyPrompt: ''
  });
  const [vibeRadar, setVibeRadar] = useState([]);
  const [showSoloShareModal, setShowSoloShareModal] = useState(false);
  const [soloLinkCopied, setSoloLinkCopied] = useState(false);
  const [humanJoinedNotice, setHumanJoinedNotice] = useState(null); // { userId, nickname }
  const myUserIdRef = useRef('');
  const soloPromptCheckedRef = useRef(false);
  const prevHumanOnlineCountRef = useRef(null);
  const [alertsEnabled, setAlertsEnabled] = useState(() => {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('vibechat_alerts') !== '0';
    } catch {
      return false;
    }
  });
  const alertsEnabledRef = useRef(alertsEnabled);
  const askedAlertsRef = useRef(false);

  // Voice Note Playback State (for legacy messages if present)
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const audioElementsRef = useRef({});
  const [playingIntroUserId, setPlayingIntroUserId] = useState(null);
  const introAudioRef = useRef(null);

  // WebRTC Live Voice Call State: 'IDLE' | 'CALLING' | 'INCOMING' | 'CONNECTED'
  const [callStatus, setCallStatus] = useState('IDLE');
  const [callPartner, setCallPartner] = useState(null); // { userId, nickname, chatMode }
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const peerConnRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const pendingIceRef = useRef([]);
  const ringTimeoutRef = useRef(null);
  const callStatusRef = useRef(callStatus);
  const callPartnerRef = useRef(callPartner);

  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const socketRef = useRef(null);
  const statusRef = useRef(status);
  const partnerRef = useRef(partner);
  const chatModeRef = useRef(chatMode);
  const conversationsRef = useRef(conversations);
  const messagesRef = useRef(messages);
  const soundEnabledRef = useRef(soundEnabled);
  const mobileViewRef = useRef(mobileView);

  useEffect(() => {
    socketRef.current = socket;
    statusRef.current = status;
    partnerRef.current = partner;
    chatModeRef.current = chatMode;
    conversationsRef.current = conversations;
    messagesRef.current = messages;
    soundEnabledRef.current = soundEnabled;
    mobileViewRef.current = mobileView;
    activeLoungeRef.current = activeLounge;
    savedVibesRef.current = savedVibes;
    alertsEnabledRef.current = alertsEnabled;
    callStatusRef.current = callStatus;
    callPartnerRef.current = callPartner;
  }, [socket, status, partner, chatMode, conversations, messages, soundEnabled, mobileView, activeLounge, savedVibes, alertsEnabled, callStatus, callPartner]);

  // Restore document title when user returns to the browser tab
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const defaultTitle = document.title || 'ChatNPlay — Real-Time Anonymous Chat';
    const restoreTitle = () => {
      if (!document.hidden) {
        document.title = defaultTitle;
      }
    };
    document.addEventListener('visibilitychange', restoreTitle);
    window.addEventListener('focus', restoreTitle);
    return () => {
      document.removeEventListener('visibilitychange', restoreTitle);
      window.removeEventListener('focus', restoreTitle);
    };
  }, []);

  // Load preferences from sessionStorage (isolated per tab) or localStorage preferences
  useEffect(() => {
    try {
      let uid = sessionStorage.getItem('vibechat_uid');
      if (!uid) {
        uid = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
        sessionStorage.setItem('vibechat_uid', uid);
      }

      const savedSession = sessionStorage.getItem('vibechat_profile');
      const savedPref = localStorage.getItem('vibechat_profile_pref') || localStorage.getItem('vibechat_profile');

      let p = {
        userId: uid,
        nickname: 'Stranger',
        age: '22',
        gender: 'male',
        country: 'India',
        countryCode: 'IN',
        countryFlag: '🇮🇳',
        topics: ['#casual-banter']
      };

      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          p = { ...p, ...parsed, userId: uid };
        } catch (e) {}
      } else if (savedPref) {
        try {
          const parsed = JSON.parse(savedPref);
          p = { ...p, ...parsed, userId: uid };
        } catch (e) {}
      }

      sessionStorage.setItem('vibechat_profile', JSON.stringify(p));
      myUserIdRef.current = p.userId || '';
      setProfile(p);
      setEditNickname(p.nickname || 'Stranger');
      setEditCountryCode(p.countryCode || 'IN');
    } catch (e) {
      console.error(e);
    }
  }, []);

  // WebRTC Helper: Cleanup Voice Call
  const endCallCleanup = () => {
    if (ringTimeoutRef.current) {
      clearTimeout(ringTimeoutRef.current);
      ringTimeoutRef.current = null;
    }
    pendingIceRef.current = [];
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerConnRef.current) {
      peerConnRef.current.ontrack = null;
      peerConnRef.current.onicecandidate = null;
      peerConnRef.current.onconnectionstatechange = null;
      peerConnRef.current.close();
      peerConnRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    setCallStatus('IDLE');
    setCallPartner(null);
    setCallSeconds(0);
    setIsMuted(false);
  };

  const flushPendingIce = async (pc) => {
    if (!pc || !pc.remoteDescription || pendingIceRef.current.length === 0) return;
    const queued = pendingIceRef.current.splice(0, pendingIceRef.current.length);
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.warn('Queued ICE candidate error', e);
      }
    }
  };

  // Socket setup (supports local Astro dev on :4321, single-origin HTTPS production, and optional PUBLIC_SOCKET_URL)
  useEffect(() => {
    const envSocketUrl = import.meta.env.PUBLIC_SOCKET_URL?.trim();
    const isLocalAstroDev = window.location.port === '4321';
    const serverUrl = envSocketUrl
      ? envSocketUrl
      : isLocalAstroDev
      ? `${window.location.protocol}//${window.location.hostname}:4000`
      : window.location.origin;

    const s = io(serverUrl, { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => {
      let uid = sessionStorage.getItem('vibechat_uid');
      if (!uid) {
        uid = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
        sessionStorage.setItem('vibechat_uid', uid);
      }

      let p = {
        userId: uid,
        nickname: 'Stranger',
        age: '22',
        gender: 'male',
        country: 'India',
        countryCode: 'IN',
        countryFlag: '🇮🇳',
        topics: ['#casual-banter']
      };

      try {
        const savedSession = sessionStorage.getItem('vibechat_profile');
        const savedPref = localStorage.getItem('vibechat_profile_pref') || localStorage.getItem('vibechat_profile');
        if (savedSession) {
          p = { ...p, ...JSON.parse(savedSession), userId: uid };
        } else if (savedPref) {
          p = { ...p, ...JSON.parse(savedPref), userId: uid };
        }
      } catch (e) {}

      sessionStorage.setItem('vibechat_profile', JSON.stringify(p));
      myUserIdRef.current = p.userId || '';
      setProfile(p);
      setEditNickname(p.nickname || 'Stranger');
      setEditCountryCode(p.countryCode || 'IN');

      let storedPass = '';
      let knownPasses = [];
      try {
        storedPass = sessionStorage.getItem('vibechat_vibe_pass') || localStorage.getItem('vibechat_vibe_pass') || '';
        const rawSaved = localStorage.getItem('vibechat_saved_vibes');
        if (rawSaved) {
          knownPasses = JSON.parse(rawSaved).map((v) => v.vibePass).filter(Boolean);
        }
      } catch {}

      s.emit('register_user', { ...p, vibePass: storedPass, knownSavedPasses: knownPasses });
      s.emit('get_user_list');
      s.emit('get_lounges_summary');
    });

    s.on('user_list', (users) => {
      if (Array.isArray(users)) {
        const myId = myUserIdRef.current;
        users.forEach((u) => {
          if (u.isOnline && u.userId !== myId) {
            seenOnlineUserIdsRef.current.add(u.userId);
          }
        });

        const selfRegistered = Boolean(myId && users.some((u) => u.userId === myId && u.isOnline));
        if (selfRegistered) {
          const onlineHumans = users.filter((u) => u.isOnline && !u.isAi && u.userId !== myId);
          if (!soloPromptCheckedRef.current) {
            soloPromptCheckedRef.current = true;
            if (onlineHumans.length === 0) {
              setShowSoloShareModal(true);
            }
          } else if (prevHumanOnlineCountRef.current === 0 && onlineHumans.length > 0) {
            setShowSoloShareModal(false);
            setHumanJoinedNotice({ userId: onlineHumans[0].userId, nickname: onlineHumans[0].nickname });
          }
          prevHumanOnlineCountRef.current = onlineHumans.length;
        }
      }
      setUserList(users || []);
      const knownPasses = savedVibesRef.current.map((v) => v.vibePass).filter(Boolean);
      if (knownPasses.length > 0 || localStorage.getItem('vibechat_vibe_pass')) {
        s.emit('get_saved_vibes', { knownSavedPasses: knownPasses });
      }

      // Keep active partner's live online status synchronized in real time
      setPartner((currentPartner) => {
        if (!currentPartner) return null;
        const updated = (users || []).find((u) => u.userId === currentPartner.userId);
        if (updated && updated.isOnline !== currentPartner.isOnline) {
          if (!updated.isOnline && currentPartner.isOnline) {
            setMessages((prev) => {
              const lastMsg = prev[prev.length - 1];
              if (lastMsg?.isSystem && lastMsg?.text?.includes('is currently offline')) return prev;
              return [
                ...prev,
                {
                  id: `offline_${Date.now()}`,
                  isSystem: true,
                  text: `${currentPartner.nickname} is currently offline.`
                }
              ];
            });
          } else if (updated.isOnline && !currentPartner.isOnline) {
            setMessages((prev) => {
              const lastMsg = prev[prev.length - 1];
              if (lastMsg?.isSystem && lastMsg?.text?.includes('is back online')) return prev;
              return [
                ...prev,
                {
                  id: `online_${Date.now()}`,
                  isSystem: true,
                  text: `${currentPartner.nickname} is back online.`
                }
              ];
            });
          }
          return { ...currentPartner, isOnline: updated.isOnline };
        }
        return currentPartner;
      });
    });

    s.on('direct_chat_error', ({ message }) => {
      alert(message || 'Unable to connect to user.');
      setStatus('IDLE');
    });

    // ==============================================================
    // DIRECT CHAT SOCKET LISTENERS (Persistent, Non-Intrusive)
    // ==============================================================

    // Received direct chat ready (for requester who clicked on a contact)
    s.on('direct_chat_ready', (data) => {
      setStatus('MATCHED');
      setChatMode('direct');
      setPartner(data.partner);
      if (data.partner?.userId) {
        setPartnerTyping(!!typingUsers[data.partner.userId]);
      }
      if (data.partner) {
        setContactProfiles((prev) => ({
          ...prev,
          [data.partner.userId]: data.partner
        }));
      }
      setSharedTopics(data.partner?.topics || []);

      const msgList = data.messages || [];
      setConversations((prev) => ({
        ...prev,
        [data.partner.userId]: msgList
      }));
      setMessages(msgList);

      if (data.blockStatus) {
        setBlockedMap((prev) => ({
          ...prev,
          [data.partner.userId]: data.blockStatus
        }));
      }

      // Clear unread badge & accepted-game yellow highlight for this partner
      setUnreadCounts((prev) => ({ ...prev, [data.partner.userId]: 0 }));
      setGameReadyUsers((prev) => {
        if (!prev[data.partner.userId]) return prev;
        const next = { ...prev };
        delete next[data.partner.userId];
        return next;
      });
      setNotificationToast(null);
      setChatViewMode('chat');

      if (data.partner?.userId) {
        setVibeRequestMap((prev) => ({
          ...prev,
          [data.partner.userId]: {
            isMutual: !!data.partner.isMutualVibe,
            requestedByMe: !!data.partner.vibeRequestByMe,
            requestedByPartner: !!data.partner.vibeRequestByPartner
          }
        }));
      }
    });

    // Real-time Block Status updates (when someone blocks or unblocks)
    s.on('block_updated', (data) => {
      setBlockedMap((prev) => ({
        ...prev,
        [data.targetUserId]: {
          isBlocked: data.isBlocked,
          iBlockedThem: data.iBlockedThem,
          theyBlockedMe: data.theyBlockedMe
        }
      }));
    });

    s.on('conversation_history', (data) => {
      if (data.blockStatus) {
        setBlockedMap((prev) => ({
          ...prev,
          [data.targetUserId]: data.blockStatus
        }));
      }
      if (data.messages) {
        setConversations((prev) => ({
          ...prev,
          [data.targetUserId]: data.messages
        }));
        if (partnerRef.current?.userId === data.targetUserId) {
          setMessages(data.messages);
        }
      }
    });

    s.on('direct_chat_blocked_notice', ({ message }) => {
      setModerationNotice(message || 'This conversation is blocked.');
      setTimeout(() => setModerationNotice(null), 4500);
    });

    s.on('direct_chat_limit_notice', ({ message }) => {
      setModerationNotice(message || 'Message limit reached (2/2). Waiting for partner reply.');
      setTimeout(() => setModerationNotice(null), 4500);
    });

    // Confirmation that our direct message was stored on server
    s.on('direct_message_sent', (msg) => {
      const targetId = msg.recipientUserId;
      setConversations((prev) => {
        const list = prev[targetId] || [];
        if (list.some((m) => m.id === msg.id)) return prev;
        return { ...prev, [targetId]: [...list, msg] };
      });

      if (partnerRef.current?.userId === targetId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }

      setLastMessages((prev) => ({
        ...prev,
        [targetId]: msg.text || (msg.isVoiceNote ? '🎤 Voice note' : 'Message')
      }));
    });

    // Helper for background browser notifications & flashing tab title when user is off-screen / another tab
    const triggerBackgroundAlert = (title, body, onClickAction) => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        document.title = `🔔 ${title}`;
        const canNotify =
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted' &&
          (alertsEnabledRef.current || localStorage.getItem('vibechat_alerts') !== '0');
        if (canNotify) {
          try {
            const n = new Notification(title, { body, tag: `vibechat_${Date.now()}` });
            n.onclick = () => {
              try {
                window.focus();
                if (typeof onClickAction === 'function') onClickAction();
                n.close();
              } catch {}
            };
          } catch {}
        }
      }
    };

    // Incoming direct message from another user
    s.on('new_direct_message', (msg) => {
      const senderId = msg.senderUserId;
      if (soundEnabledRef.current) {
        sounds.playMessagePop();
      }
      triggerBackgroundAlert(
        msg.isGame
          ? `${msg.gameInvite?.gameIcon || '🎮'} Game request from ${msg.senderNickname || 'Stranger'}`
          : `New message from ${msg.senderNickname || 'Stranger'}`,
        msg.text || (msg.isVoiceNote ? '🎤 Sent a voice note' : 'New ChatNPlay message'),
        () => handleStartDirectChat(senderId)
      );

      // Add to conversation store
      setConversations((prev) => {
        const list = prev[senderId] || [];
        if (list.some((m) => m.id === msg.id)) return prev;
        return { ...prev, [senderId]: [...list, msg] };
      });

      if (msg.senderNickname) {
        setContactProfiles((prev) => ({
          ...prev,
          [senderId]: {
            userId: senderId,
            nickname: msg.senderNickname,
            gender: msg.senderGender,
            age: msg.senderAge
          }
        }));
      }

      setLastMessages((prev) => ({
        ...prev,
        [senderId]: msg.text || (msg.isVoiceNote ? '🎤 Voice note' : 'Message')
      }));

      // Clear typing indicator for this sender upon receiving message
      if (typingTimeoutsRef.current[senderId]) {
        clearTimeout(typingTimeoutsRef.current[senderId]);
        delete typingTimeoutsRef.current[senderId];
      }
      setTypingUsers((prev) => ({ ...prev, [senderId]: false }));

      // Check if current user is actively chatting with this sender
      const isCurrentlyChatting = 
        statusRef.current === 'MATCHED' && 
        chatModeRef.current === 'direct' && 
        partnerRef.current?.userId === senderId;

      if (isCurrentlyChatting) {
        // Recipient is viewing this chat panel: display message immediately
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        setPartnerTyping(false);
        // Recipient is actively viewing this chat: mark read immediately so sender gets blue tick
        s.emit('mark_direct_messages_read', { senderUserId: senderId });
      } else {
        // Recipient is NOT in this chat: DO NOT open message panel!
        // Highlight Message Module and User list with RED DOT!
        setUnreadCounts((prev) => ({
          ...prev,
          [senderId]: (prev[senderId] || 0) + 1
        }));

        if (!(msg.isGame && msg.gameInvite?.status === 'pending')) {
          setNotificationToast({
            senderUserId: msg.senderUserId,
            senderNickname: msg.senderNickname,
            senderGender: msg.senderGender,
            senderAge: msg.senderAge,
            text: msg.text || (msg.isVoiceNote ? '🎤 Sent a voice note' : 'Message'),
            timestamp: msg.timestamp
          });
          setTimeout(() => {
            setNotificationToast((curr) => (curr?.timestamp === msg.timestamp ? null : curr));
          }, 7000);
        }
      }
    });

    s.on('partner_direct_typing', ({ fromUserId, isTyping }) => {
      if (typingTimeoutsRef.current[fromUserId]) {
        clearTimeout(typingTimeoutsRef.current[fromUserId]);
        delete typingTimeoutsRef.current[fromUserId];
      }

      setTypingUsers((prev) => ({ ...prev, [fromUserId]: !!isTyping }));

      if (partnerRef.current?.userId === fromUserId) {
        setPartnerTyping(!!isTyping);
      }

      // Safety timeout: auto-clear after 3.5s if stop-typing was dropped
      if (isTyping) {
        typingTimeoutsRef.current[fromUserId] = setTimeout(() => {
          setTypingUsers((prev) => ({ ...prev, [fromUserId]: false }));
          if (partnerRef.current?.userId === fromUserId) {
            setPartnerTyping(false);
          }
        }, 3500);
      }
    });



    // Direct message edited by sender or peer
    s.on('direct_message_edited', ({ messageId, senderUserId, targetUserId, newText, editedAt }) => {
      const otherUserId = senderUserId === profile.userId ? targetUserId : senderUserId;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, text: newText, isEdited: true, editedAt } : m
        )
      );

      setConversations((prev) => {
        const list = prev[otherUserId] || [];
        return {
          ...prev,
          [otherUserId]: list.map((m) =>
            m.id === messageId ? { ...m, text: newText, isEdited: true, editedAt } : m
          )
        };
      });

      setLastMessages((prev) => {
        const list = conversationsRef.current[otherUserId] || [];
        const last = list[list.length - 1];
        if (last && last.id === messageId) {
          return { ...prev, [otherUserId]: newText };
        }
        return prev;
      });
    });

    // Random chat message edited
    s.on('message_edited', ({ messageId, newText, editedAt }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, text: newText, isEdited: true, editedAt } : m
        )
      );
    });

    // Direct messages read receipt (turns tick blue)
    s.on('direct_messages_read', ({ readerUserId }) => {
      setMessages((prev) =>
        prev.map((m) => {
          const isMyMsg = m.senderUserId === profile.userId || m.senderId === s.id;
          if (isMyMsg && (m.recipientUserId === readerUserId || !m.recipientUserId)) {
            return { ...m, read: true };
          }
          return m;
        })
      );

      setConversations((prev) => {
        const list = prev[readerUserId];
        if (!list) return prev;
        return {
          ...prev,
          [readerUserId]: list.map((m) => {
            const isMyMsg = m.senderUserId === profile.userId || m.senderId === s.id;
            return isMyMsg ? { ...m, read: true } : m;
          })
        };
      });
    });

    // Random room message read receipt (turns tick blue)
    s.on('room_message_read', ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, read: true } : m))
      );
    });

    s.on('direct_incoming_call', ({ fromUserId, fromNickname }) => {
      if (callStatusRef.current !== 'IDLE') {
        s.emit('direct_call_answer', { targetUserId: fromUserId, accepted: false, reason: 'busy' });
        return;
      }
      if (soundEnabledRef.current) sounds.playMatchChime();
      const targetInfo = { userId: fromUserId, nickname: fromNickname || 'Partner', chatMode: 'direct' };
      callPartnerRef.current = targetInfo;
      setCallPartner(targetInfo);
      setCallStatus('INCOMING');
    });

    s.on('direct_call_unavailable', ({ reason }) => {
      endCallCleanup();
      setModerationNotice(reason || 'User is unavailable for a call.');
      setTimeout(() => setModerationNotice(null), 4000);
    });

    s.on('direct_call_answered', async ({ accepted, reason }) => {
      if (ringTimeoutRef.current) {
        clearTimeout(ringTimeoutRef.current);
        ringTimeoutRef.current = null;
      }
      if (!accepted) {
        endCallCleanup();
        const text =
          reason === 'busy'
            ? 'Partner is currently on another call.'
            : reason === 'mic_denied'
            ? 'Call failed: partner could not access their microphone.'
            : 'Voice call invitation declined.';
        setModerationNotice(text);
        setTimeout(() => setModerationNotice(null), 4000);
        setMessages((prev) => [
          ...prev,
          { id: `call_dec_${Date.now()}`, isSystem: true, text }
        ]);
      } else {
        setCallStatus('CONNECTED');
        await initiateWebRTCOffer(s, callPartnerRef.current);
      }
    });

    s.on('direct_webrtc_signal', async ({ fromUserId, signal }) => {
      const targetInfo = callPartnerRef.current || {
        userId: fromUserId || partnerRef.current?.userId,
        nickname: partnerRef.current?.nickname || 'Partner',
        chatMode: 'direct'
      };
      if (!peerConnRef.current) {
        await setupPeerConnection(s, targetInfo);
      }
      const pc = peerConnRef.current;
      if (!pc) return;
      if (signal.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        if (targetInfo.userId) {
          s.emit('direct_webrtc_signal', { targetUserId: targetInfo.userId, signal: answer });
        } else {
          s.emit('webrtc_signal', { signal: answer });
        }
        setCallStatus('CONNECTED');
      } else if (signal.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        await flushPendingIce(pc);
      } else if (signal.candidate) {
        if (!pc.remoteDescription) {
          pendingIceRef.current.push(signal.candidate);
        } else {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          } catch (e) {
            console.warn('ICE candidate error', e);
          }
        }
      }
    });

    s.on('direct_call_ended', () => {
      const wasConnected = callStatusRef.current === 'CONNECTED';
      endCallCleanup();
      setMessages((prev) => [
        ...prev,
        {
          id: `call_end_${Date.now()}`,
          isSystem: true,
          text: wasConnected ? 'Live voice call ended.' : 'Voice call request cancelled.'
        }
      ]);
    });

    // ==============================================================
    // RANDOM STRANGER CHAT LISTENERS
    // ==============================================================

    s.on('searching', ({ speedMode } = {}) => {
      setStatus('SEARCHING');
      setPartner(null);
      setMessages([]);
      setSearchTime(0);
      setIsSpeedMode(!!speedMode);
      setSpeedEndsAt(null);
      setSpeedSecondsLeft(null);
      setSpeedVoteStatus(null);
      endCallCleanup();
    });

    s.on('matched', (data) => {
      if (soundEnabledRef.current) sounds.playMatchChime();
      setStatus('MATCHED');
      setPartnerTyping(false);
      setChatMode('random');
      setPartner(data.partner);
      setSharedTopics(data.sharedTopics || []);
      setIsSpeedMode(!!data.isSpeedMode);
      setSpeedEndsAt(data.speedEndsAt || null);
      setSpeedSecondsLeft(data.isSpeedMode ? (data.speedDurationSec || 180) : null);
      setSpeedVoteStatus(null);
      setActiveSkribblMsgId(null);
      if (data.partner?.userId) {
        setComplimentDoneMap((prev) => {
          if (!prev[data.partner.userId]) return prev;
          const next = { ...prev };
          delete next[data.partner.userId];
          return next;
        });
      }

      setMessages([
        {
          id: 'sys_match',
          isSystem: true,
          text: data.isSpeedMode
            ? `⏱️ 3-Minute Speed Vibe started with ${data.partner.nickname}! Vote Keep Talking before time runs out to save this Vibe.`
            : `Connected with ${data.partner.nickname}! Shared interests: ${data.sharedTopics?.length ? data.sharedTopics.join(', ') : 'Open exploration'}. Live voice calls & games are enabled.`
        }
      ]);
    });

    s.on('new_message', (msg) => {
      if (msg.senderId !== s.id) {
        if (soundEnabledRef.current) sounds.playMessagePop();
        triggerBackgroundAlert(
          msg.isGame
            ? `${msg.gameInvite?.gameIcon || '🎮'} Game request in chat`
            : `New message from ${partnerRef.current?.nickname || 'Stranger'}`,
          msg.text || (msg.isVoiceNote ? '🎤 Sent a voice note' : 'New message')
        );
      }
      setMessages((prev) => [...prev, msg]);
      setPartnerTyping(false);
      if (msg.senderId !== s.id) {
        s.emit('mark_room_message_read', { messageId: msg.id });
      }
    });

    s.on('partner_typing', ({ isTyping }) => {
      setPartnerTyping(isTyping);
    });

    s.on('message_moderated', ({ reason }) => {
      setModerationNotice(reason);
      setTimeout(() => setModerationNotice(null), 4000);
    });

    s.on('icebreaker_prompt', ({ question, rolledBy }) => {
      if (soundEnabledRef.current) sounds.playDiceRoll();
      const isMe = rolledBy === s.id;
      setMessages((prev) => [
        ...prev,
        {
          id: `ice_${Date.now()}`,
          isIcebreaker: true,
          text: question,
          rolledBy: isMe ? 'You' : 'Stranger'
        }
      ]);
    });



    s.on('incoming_call', ({ fromUserId, fromNickname } = {}) => {
      if (callStatusRef.current !== 'IDLE') {
        s.emit('call_answer', { accepted: false, reason: 'busy' });
        return;
      }
      if (soundEnabledRef.current) sounds.playMatchChime();
      const targetInfo = {
        userId: fromUserId || partnerRef.current?.userId || null,
        nickname: fromNickname || partnerRef.current?.nickname || 'Stranger',
        chatMode: 'random'
      };
      callPartnerRef.current = targetInfo;
      setCallPartner(targetInfo);
      setCallStatus('INCOMING');
    });

    s.on('call_unavailable', ({ reason }) => {
      endCallCleanup();
      setModerationNotice(reason || 'Partner is unavailable for a call.');
      setTimeout(() => setModerationNotice(null), 4000);
    });

    s.on('call_answered', async ({ accepted, reason }) => {
      if (ringTimeoutRef.current) {
        clearTimeout(ringTimeoutRef.current);
        ringTimeoutRef.current = null;
      }
      if (!accepted) {
        endCallCleanup();
        const text =
          reason === 'busy'
            ? 'Partner is currently on another call.'
            : reason === 'mic_denied'
            ? 'Call failed: partner could not access their microphone.'
            : 'Voice call invitation declined.';
        setModerationNotice(text);
        setTimeout(() => setModerationNotice(null), 4000);
        setMessages((prev) => [
          ...prev,
          { id: `call_dec_${Date.now()}`, isSystem: true, text }
        ]);
      } else {
        setCallStatus('CONNECTED');
        await initiateWebRTCOffer(s, callPartnerRef.current);
      }
    });

    s.on('webrtc_signal', async ({ signal }) => {
      const targetInfo = callPartnerRef.current || {
        userId: null,
        nickname: partnerRef.current?.nickname || 'Stranger',
        chatMode: 'random'
      };
      if (!peerConnRef.current) {
        await setupPeerConnection(s, targetInfo);
      }
      const pc = peerConnRef.current;
      if (!pc) return;
      if (signal.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        s.emit('webrtc_signal', { signal: answer });
        setCallStatus('CONNECTED');
      } else if (signal.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        await flushPendingIce(pc);
      } else if (signal.candidate) {
        if (!pc.remoteDescription) {
          pendingIceRef.current.push(signal.candidate);
        } else {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          } catch (e) {
            console.warn('ICE candidate error', e);
          }
        }
      }
    });

    s.on('call_ended', () => {
      const wasConnected = callStatusRef.current === 'CONNECTED';
      endCallCleanup();
      setMessages((prev) => [
        ...prev,
        {
          id: `call_end_${Date.now()}`,
          isSystem: true,
          text: wasConnected ? 'Live voice call ended.' : 'Voice call request cancelled.'
        }
      ]);
    });

    s.on('partner_disconnected', ({ reason }) => {
      if (chatModeRef.current === 'random') {
        setStatus('DISCONNECTED');
        setPartnerTyping(false);
        endCallCleanup();
        setMessages((prev) => [
          ...prev,
          {
            id: `disc_${Date.now()}`,
            isSystem: true,
            text: reason === 'skipped' ? 'Stranger skipped to the next person.' : 'Stranger has disconnected.'
          }
        ]);
      }
    });

    // ==============================================================
    // PHASE 2 & PHASE 3 REAL-TIME LISTENERS
    // ==============================================================

    s.on('game_state_updated', ({ chatMode: mode, partnerUserId, message }) => {
      if (!message) return;
      const myUid = sessionStorage.getItem('vibechat_uid');
      const prevList = mode === 'direct' && partnerUserId
        ? (conversationsRef.current[partnerUserId] || messagesRef.current)
        : messagesRef.current;
      const prevMsg = (prevList || []).find((m) => m.id === message.id);
      const prevGs = prevMsg?.gameState || {};
      const gs = message.gameState || {};

      if (soundEnabledRef.current) {
        if (message.gameType === 'draw_guess') {
          if (!prevGs.seriesWinner && gs.seriesWinner) {
            if (gs.seriesWinner === myUid) sounds.playGameWin();
            else if (gs.seriesWinner === 'tie') sounds.playDiceRoll();
            else sounds.playGameLose();
          } else if (!prevGs.solved && gs.solved) {
            sounds.playGameWin();
          } else if (!prevGs.revealed && gs.revealed && !gs.solved) {
            sounds.playGameLose();
          } else if ((gs.guesses?.length || 0) > (prevGs.guesses?.length || 0)) {
            const latestEntry = gs.guesses[gs.guesses.length - 1];
            if (latestEntry?.isChat) {
              if (latestEntry.userId && latestEntry.userId !== myUid) {
                sounds.playMessagePop();
              }
            } else if (latestEntry?.correct === false) {
              sounds.playWrongGuess();
            }
          }
        } else if (message.gameType === 'tic_tac_toe') {
          if (!prevGs.seriesWinner && gs.seriesWinner) {
            if (gs.seriesWinner === myUid) sounds.playGameWin();
            else sounds.playGameLose();
          } else if (!prevGs.boardWinner && !prevGs.winner && (gs.boardWinner || gs.winner)) {
            const bw = gs.boardWinner || gs.winner;
            if (bw === myUid) sounds.playGameWin();
            else sounds.playGameLose();
          } else if (!prevGs.isDraw && gs.isDraw) {
            sounds.playDiceRoll();
          }
        } else if (message.gameType === 'rps') {
          const prevW = prevGs.seriesWinner || prevGs.winner;
          const nextW = gs.seriesWinner || gs.winner;
          if (!prevW && nextW) {
            if (nextW === myUid) sounds.playGameWin();
            else sounds.playGameLose();
          } else if (gs.lastRound && gs.lastRound.round !== prevGs.lastRound?.round) {
            if (gs.lastRound.winner === myUid) sounds.playGameWin();
            else if (gs.lastRound.winner === 'tie') sounds.playDiceRoll();
            else sounds.playGameLose();
          } else if (
            gs.pickedUserIds?.length === 1 &&
            myUid &&
            !gs.pickedUserIds.includes(myUid) &&
            (prevGs.pickedUserIds?.length || 0) === 0
          ) {
            sounds.playMessagePop();
          }
        } else if (message.gameType === 'memory_flip') {
          if (prevGs.phase !== 'series_over' && gs.phase === 'series_over') {
            if (gs.seriesWinner === myUid) sounds.playGameWin();
            else if (gs.seriesWinner === 'tie') sounds.playDiceRoll();
            else sounds.playGameLose();
          } else if (prevGs.phase !== 'round_over' && gs.phase === 'round_over') {
            if (gs.roundWinner === myUid) sounds.playGameWin();
            else if (gs.roundWinner === 'tie') sounds.playDiceRoll();
            else sounds.playGameLose();
          } else if (
            gs.lastAction?.timestamp &&
            gs.lastAction.timestamp !== prevGs.lastAction?.timestamp
          ) {
            if (gs.lastAction.type === 'match') {
              if (gs.lastAction.byUserId === myUid) sounds.playGameWin();
              else sounds.playMessagePop();
            } else if (gs.lastAction.type === 'miss') {
              sounds.playWrongGuess();
            } else if (gs.lastAction.type === 'flip1' && gs.lastAction.byUserId !== myUid) {
              sounds.playMessagePop();
            }
          }
        } else if (message.gameType === 'vibe_sync') {
          if (!prevGs.revealed && gs.revealed) {
            if (gs.isMatch) sounds.playGameWin();
            else sounds.playDiceRoll();
          }
        }
      }
      if (mode === 'direct' && partnerUserId) {
        setConversations((prev) => {
          const list = prev[partnerUserId] || [];
          return {
            ...prev,
            [partnerUserId]: list.map((m) => (m.id === message.id ? message : m))
          };
        });
      }
      setMessages((prev) => prev.map((m) => (m.id === message.id ? message : m)));
      setIncomingGameInvite((curr) => (curr && curr.messageId === message.id ? null : curr));

      if (gs.phase === 'ended') {
        setActiveSkribblMsgId((curr) => (curr === message.id ? null : curr));
        if (prevGs.phase !== 'ended' && gs.endedBy && gs.endedBy !== myUid) {
          const labels = {
            draw_guess: 'Skribbl',
            memory_flip: 'Flip the Card',
            tic_tac_toe: 'Tic-Tac-Toe',
            rps: 'Stone Paper Scissors',
            vibe_sync: 'Vibe Sync'
          };
          const gameLabel = labels[message.gameType] || 'Game';
          setModerationNotice(`🛑 ${gs.endedByNickname || 'Partner'} ended the ${gameLabel} game.`);
          setTimeout(() => setModerationNotice(null), 4000);
        }
      }

      // Automatically open 70/30 Split Arena when any game invite is accepted
      if (
        message.gameInvite?.status === 'accepted' &&
        gs.phase !== 'ended' &&
        !openedSkribblIdsRef.current.has(message.id)
      ) {
        openedSkribblIdsRef.current.add(message.id);
        const isViewingThisPartner =
          statusRef.current === 'MATCHED' &&
          ((mode === 'direct' && partnerRef.current?.userId === partnerUserId) || mode === 'random');
        if (isViewingThisPartner) {
          setActiveSkribblMsgId(message.id);
        }
      }
    });

    // Keep live Skribbl strokes buffered in parent state even if minimized to chat
    s.on('game_draw_stroke_live', ({ messageId, stroke }) => {
      if (!messageId || !stroke) return;
      const appendStroke = (m) => {
        if (m.id !== messageId || !m.gameState) return m;
        return {
          ...m,
          gameState: {
            ...m.gameState,
            strokes: [...(m.gameState.strokes || []), stroke]
          }
        };
      };
      setMessages((prev) => prev.map(appendStroke));
      setConversations((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((pid) => {
          if (next[pid]?.some((m) => m.id === messageId)) {
            next[pid] = next[pid].map(appendStroke);
          }
        });
        return next;
      });
    });

    // Game Challenge Invite Flow (Accept / Reject + KBC Fanfare + Yellow Chats Highlight)
    s.on('game_invite_received', (data) => {
      if (!data) return;
      if (soundEnabledRef.current) sounds.playGameInviteTone();
      triggerBackgroundAlert(
        `${data.gameIcon || '🎮'} Game Request from ${data.fromNickname || 'Partner'}`,
        `Wants to play ${data.gameLabel || 'a game'}! Click to Accept or Reject.`,
        () => {
          if (data.chatMode === 'direct' && data.fromUserId) {
            handleStartDirectChat(data.fromUserId);
          }
        }
      );
      const isViewingSender =
        statusRef.current === 'MATCHED' &&
        (typeof window === 'undefined' || window.innerWidth >= 1024 || mobileViewRef.current === 'chat') &&
        ((data.chatMode === 'direct' && chatModeRef.current === 'direct' && partnerRef.current?.userId === data.fromUserId) ||
          (data.chatMode === 'random' && chatModeRef.current === 'random'));

      if (!isViewingSender) {
        setIncomingGameInvite({
          ...data,
          id: Date.now()
        });
      }
    });

    s.on('game_invite_accepted', (data) => {
      if (!data) return;
      if (soundEnabledRef.current) sounds.playGameAcceptedFanfare();
      triggerBackgroundAlert(
        `${data.gameIcon || '🎮'} ${data.accepterNickname || 'Partner'} accepted!`,
        `You can start playing ${data.gameLabel || 'the game'} now!`,
        () => {
          if (data.chatMode === 'direct' && data.accepterUserId) {
            handleStartDirectChat(data.accepterUserId);
          }
        }
      );

      const isViewingAccepter =
        statusRef.current === 'MATCHED' &&
        (typeof window === 'undefined' || window.innerWidth >= 1024 || mobileViewRef.current === 'chat') &&
        ((data.chatMode === 'direct' && chatModeRef.current === 'direct' && partnerRef.current?.userId === data.accepterUserId) ||
          (data.chatMode === 'random' && chatModeRef.current === 'random'));

      if (!isViewingAccepter && data.chatMode === 'direct' && data.accepterUserId) {
        setGameReadyUsers((prev) => ({
          ...prev,
          [data.accepterUserId]: {
            gameLabel: data.gameLabel || 'Game',
            gameIcon: data.gameIcon || '🎮'
          }
        }));
      }

      const noticeId = Date.now();
      setGameAcceptedNotice({
        ...data,
        id: noticeId
      });
      setTimeout(() => {
        setGameAcceptedNotice((curr) => (curr && curr.id === noticeId ? null : curr));
      }, 6500);
    });

    s.on('game_invite_rejected', (data) => {
      if (!data) return;
      setModerationNotice(`${data.gameIcon || '🎮'} ${data.rejecterNickname || 'Partner'} declined ${data.gameLabel || 'the game'}.`);
      setTimeout(() => setModerationNotice(null), 4000);
    });

    s.on('message_reacted', ({ messageId, reactions }) => {
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
      const activePid = partnerRef.current?.userId;
      if (activePid) {
        setConversations((prev) => {
          const list = prev[activePid];
          if (!list) return prev;
          return {
            ...prev,
            [activePid]: list.map((m) => (m.id === messageId ? { ...m, reactions } : m))
          };
        });
      }
    });

    // Public Topic Lounges
    s.on('lounges_summary', (summary) => {
      setLoungesSummary(summary || []);
    });

    s.on('lounge_joined', (loungeData) => {
      setActiveLounge(loungeData);
      setChatViewMode('lounge');
      setMobileView('chat');
    });

    s.on('lounge_members_updated', ({ loungeId, members }) => {
      setActiveLounge((prev) => (prev && prev.id === loungeId ? { ...prev, members } : prev));
    });

    s.on('new_lounge_message', (msg) => {
      setActiveLounge((prev) => {
        if (!prev || prev.id !== msg.loungeId) return prev;
        if (prev.messages?.some((m) => m.id === msg.id)) return prev;
        return { ...prev, messages: [...(prev.messages || []), msg] };
      });
    });

    s.on('lounge_message_reacted', ({ loungeId, messageId, reactions }) => {
      setActiveLounge((prev) => {
        if (!prev || prev.id !== loungeId) return prev;
        return {
          ...prev,
          messages: (prev.messages || []).map((m) => (m.id === messageId ? { ...m, reactions } : m))
        };
      });
    });

    s.on('lounge_prompt_updated', ({ loungeId, ...topicMeta }) => {
      setActiveLounge((prev) => (prev && prev.id === loungeId ? { ...prev, ...topicMeta } : prev));
    });

    // Mutual Save Vibe & Reconnect Pass
    s.on('vibe_pass_assigned', ({ vibePass: assigned }) => {
      if (!assigned) return;
      setVibePass(assigned);
      try {
        sessionStorage.setItem('vibechat_vibe_pass', assigned);
        localStorage.setItem('vibechat_vibe_pass', assigned);
      } catch {}
    });

    s.on('saved_vibes_status', (serverList) => {
      if (!Array.isArray(serverList)) return;
      setSavedVibes(serverList);
      try {
        localStorage.setItem('vibechat_saved_vibes', JSON.stringify(serverList));
      } catch {}
    });

    s.on('save_vibe_pending', ({ partnerUserId, partnerNickname, requestedByMe, requestedByPartner }) => {
      setVibeRequestMap((prev) => ({
        ...prev,
        [partnerUserId]: {
          isMutual: false,
          requestedByMe: !!requestedByMe,
          requestedByPartner: !!requestedByPartner
        }
      }));
      if (requestedByPartner && partnerRef.current?.userId === partnerUserId) {
        setMessages((prev) => [
          ...prev,
          {
            id: `vreq_${Date.now()}`,
            isSystem: true,
            text: `🤝 ${partnerNickname || 'Partner'} wants to save this Vibe connection! Click "Accept Vibe" at the top to stay connected.`
          }
        ]);
      }
    });

    s.on('vibe_bond_confirmed', ({ partnerUserId, partnerPass, partnerProfile, bondId, createdAt }) => {
      if (soundEnabledRef.current) sounds.playMatchChime();
      setVibeRequestMap((prev) => ({
        ...prev,
        [partnerUserId]: { isMutual: true, requestedByMe: true, requestedByPartner: true }
      }));

      setSavedVibes((prev) => {
        const next = [
          {
            vibePass: partnerPass,
            bondId,
            createdAt,
            userId: partnerUserId,
            nickname: partnerProfile?.nickname || 'Saved Vibe',
            age: partnerProfile?.age || '22',
            gender: partnerProfile?.gender || 'male',
            country: partnerProfile?.country || 'India',
            countryCode: partnerProfile?.countryCode || 'IN',
            isOnline: true
          },
          ...prev.filter((v) => v.vibePass !== partnerPass)
        ];
        try {
          localStorage.setItem('vibechat_saved_vibes', JSON.stringify(next));
        } catch {}
        return next;
      });

      if (partnerRef.current?.userId === partnerUserId) {
        setMessages((prev) => [
          ...prev,
          {
            id: `vbond_${Date.now()}`,
            isSystem: true,
            text: `✨ Mutual Vibe saved! Both of you are now in each other's Saved Vibes list for easy reconnecting.`
          }
        ]);
      }
    });

    // ==============================================================
    // PHASE 4 & PHASE 5 REAL-TIME LISTENERS
    // ==============================================================

    s.on('speed_vibe_waiting', () => {
      setSpeedVoteStatus('waiting');
    });

    s.on('speed_vibe_partner_kept', ({ partnerNickname }) => {
      setSpeedVoteStatus('partner_kept');
      setMessages((prev) => [
        ...prev,
        {
          id: `spd_kept_${Date.now()}`,
          isSystem: true,
          text: `💘 ${partnerNickname || 'Partner'} voted to KEEP TALKING! Tap Keep & Save Vibe if you agree.`
        }
      ]);
    });

    s.on('speed_vibe_result', ({ outcome }) => {
      if (outcome === 'keep') {
        if (soundEnabledRef.current) sounds.playMatchChime();
        setIsSpeedMode(false);
        setSpeedEndsAt(null);
        setSpeedSecondsLeft(null);
        setSpeedVoteStatus(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `spd_win_${Date.now()}`,
            isSystem: true,
            text: `🎉 Mutual Keep! Speed Vibe timer unlocked — enjoy unlimited chat!`
          }
        ]);
      } else if (outcome === 'next') {
        setIsSpeedMode(false);
        setSpeedEndsAt(null);
        setSpeedSecondsLeft(null);
        setSpeedVoteStatus(null);
        setStatus('DISCONNECTED');
      }
    });

    s.on('vibe_badge_sent', ({ targetUserId, targetNickname, badgeId, badgeLabel, badgeIcon, badges }) => {
      const bObj = BADGE_OPTIONS.find((b) => b.id === badgeId);
      setGivenBadgesMap((prev) => {
        const arr = prev[targetUserId] || [];
        if (arr.includes(badgeId)) return prev;
        return { ...prev, [targetUserId]: [...arr, badgeId] };
      });
      setComplimentDoneMap((prev) => ({ ...prev, [targetUserId]: true }));
      if (badges) {
        setPartner((prev) => (prev && prev.userId === targetUserId ? { ...prev, badges } : prev));
      }
      const label = badgeLabel || bObj?.label || badgeId;
      const icon = badgeIcon || bObj?.icon || '✨';
      const partnerName = targetNickname || partnerRef.current?.nickname || 'your partner';
      const inlineMsg = {
        id: `vibe_sent_${Date.now()}_${badgeId}`,
        isSystem: true,
        isComplimentEvent: true,
        text: `${icon} You complimented ${partnerName} with "${label}"!`
      };
      if (partnerRef.current?.userId === targetUserId) {
        setMessages((prev) => [...prev, inlineMsg]);
      }
      if (chatModeRef.current === 'direct' && targetUserId) {
        setConversations((prev) => {
          const list = prev[targetUserId] || [];
          return { ...prev, [targetUserId]: [...list, inlineMsg] };
        });
      }
      setBadgeSentNotice(`${icon} Sent "${label}" compliment to ${partnerName}!`);
      setTimeout(() => setBadgeSentNotice(null), 3500);
    });

    s.on('vibe_badge_received', ({ fromUserId, fromNickname, badgeId, badgeLabel, badgeIcon }) => {
      if (soundEnabledRef.current) sounds.playMatchChime();
      const bObj = BADGE_OPTIONS.find((b) => b.id === badgeId);
      const label = badgeLabel || bObj?.label || badgeId;
      const icon = badgeIcon || bObj?.icon || '🎉';
      setComplimentDoneMap((prev) => {
        const next = { ...prev };
        if (fromUserId) next[fromUserId] = true;
        if (partnerRef.current?.userId) next[partnerRef.current.userId] = true;
        return next;
      });
      const inlineMsg = {
        id: `vibe_recv_${Date.now()}_${badgeId}`,
        isSystem: true,
        isComplimentEvent: true,
        text: `🎉 ${fromNickname || 'Your partner'} gave you "${icon} ${label}" compliment! (+25 ✨ Sparks)`
      };
      if ((fromUserId && partnerRef.current?.userId === fromUserId) || chatModeRef.current === 'random') {
        setMessages((prev) => [...prev, inlineMsg]);
      }
      if (fromUserId) {
        setConversations((prev) => {
          const list = prev[fromUserId] || [];
          return { ...prev, [fromUserId]: [...list, inlineMsg] };
        });
      }
      const celId = Date.now();
      setBadgeCelebration({
        id: celId,
        fromNickname: fromNickname || 'Your partner',
        badgeId,
        badgeLabel: label,
        badgeIcon: icon
      });
      setTimeout(() => {
        setBadgeCelebration((cur) => (cur && cur.id === celId ? null : cur));
      }, 5500);
    });

    // ==============================================================
    // PHASE 7, 8 & 9 REAL-TIME LISTENERS
    // ==============================================================

    s.on('daily_vibe_status', (data) => {
      if (!data) return;
      setDailyVibe((prev) => ({
        ...prev,
        streakDays: data.streakDays || prev.streakDays,
        sparks: data.sparks ?? prev.sparks,
        auraStyle: data.auraStyle || prev.auraStyle,
        boostUntil: data.boostUntil || 0,
        dailyPrompt: data.dailyPrompt || prev.dailyPrompt
      }));
    });

    s.on('vibe_radar', ({ matches }) => {
      setVibeRadar(matches || []);
    });

    s.on('vibe_wallet_updated', ({ sparks, auraStyle, boostUntil }) => {
      setDailyVibe((prev) => ({
        ...prev,
        sparks: sparks ?? prev.sparks,
        auraStyle: auraStyle || prev.auraStyle,
        boostUntil: boostUntil ?? prev.boostUntil
      }));
    });

    s.on('rewind_match_target', ({ targetUserId }) => {
      if (targetUserId) {
        s.emit('start_direct_chat', { targetUserId });
      }
    });

    return () => {
      endCallCleanup();
      ambientAudio.stop();
      s.disconnect();
    };
  }, []);

  // WebRTC Peer Connection Initializer
  const resolveCallTarget = (explicitTarget = null) => {
    if (explicitTarget) return explicitTarget;
    if (callPartnerRef.current) return callPartnerRef.current;
    return {
      userId: chatModeRef.current === 'direct' ? partnerRef.current?.userId || null : null,
      nickname: partnerRef.current?.nickname || 'Stranger',
      chatMode: chatModeRef.current
    };
  };

  const setupPeerConnection = async (s, explicitTarget = null) => {
    try {
      const targetInfo = resolveCallTarget(explicitTarget);
      if (peerConnRef.current) {
        try { peerConnRef.current.close(); } catch {}
        peerConnRef.current = null;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      localStreamRef.current = stream;

      const iceServers = [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ];
      const turnUrl = import.meta.env.PUBLIC_TURN_URL?.trim();
      if (turnUrl) {
        const turnEntry = { urls: turnUrl };
        const turnUser = import.meta.env.PUBLIC_TURN_USER?.trim();
        const turnPass = import.meta.env.PUBLIC_TURN_PASS?.trim();
        if (turnUser) turnEntry.username = turnUser;
        if (turnPass) turnEntry.credential = turnPass;
        iceServers.push(turnEntry);
      }

      const pc = new RTCPeerConnection({ iceServers });

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        if (remoteAudioRef.current && event.streams[0]) {
          remoteAudioRef.current.srcObject = event.streams[0];
          remoteAudioRef.current.play().catch(console.error);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
            s.emit('direct_webrtc_signal', { targetUserId: targetInfo.userId, signal: { candidate: event.candidate } });
          } else {
            s.emit('webrtc_signal', { signal: { candidate: event.candidate } });
          }
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed') {
          setModerationNotice('Voice connection failed (network firewall blocked peer-to-peer audio).');
          setTimeout(() => setModerationNotice(null), 4500);
          handleEndCall();
        }
      };

      peerConnRef.current = pc;
      return pc;
    } catch (err) {
      console.error('Audio permission error', err);
      setModerationNotice('Microphone permission is required for voice calls (HTTPS/localhost needed).');
      setTimeout(() => setModerationNotice(null), 4500);
      endCallCleanup();
      return null;
    }
  };

  const initiateWebRTCOffer = async (s, explicitTarget = null) => {
    const targetInfo = resolveCallTarget(explicitTarget);
    const pc = await setupPeerConnection(s, targetInfo);
    if (!pc) return;
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
      s.emit('direct_webrtc_signal', { targetUserId: targetInfo.userId, signal: offer });
    } else {
      s.emit('webrtc_signal', { signal: offer });
    }
  };

  const handleRequestCall = () => {
    if (!socket || status !== 'MATCHED' || callStatus !== 'IDLE') return;
    if (chatMode === 'direct' && !partnerHasReplied) {
      setModerationNotice(`Unlock full chat first (wait for ${partner?.nickname || 'them'} to reply) before calling.`);
      setTimeout(() => setModerationNotice(null), 4000);
      return;
    }
    const targetInfo = {
      userId: chatMode === 'direct' ? partner?.userId || null : null,
      nickname: partner?.nickname || 'Stranger',
      chatMode
    };
    callPartnerRef.current = targetInfo;
    setCallPartner(targetInfo);
    setCallStatus('CALLING');
    if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
      socket.emit('direct_call_invite', { targetUserId: targetInfo.userId });
    } else {
      socket.emit('call_invite');
    }

    if (ringTimeoutRef.current) clearTimeout(ringTimeoutRef.current);
    ringTimeoutRef.current = setTimeout(() => {
      if (callStatusRef.current === 'CALLING') {
        handleEndCall('no_answer');
      }
    }, 35000);
  };

  const handleAnswerCall = async (accepted) => {
    if (!socket) return;
    const targetInfo = resolveCallTarget();

    if (!accepted) {
      if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
        socket.emit('direct_call_answer', { targetUserId: targetInfo.userId, accepted: false });
      } else {
        socket.emit('call_answer', { accepted: false });
      }
      endCallCleanup();
      return;
    }

    // Request mic + build PeerConnection BEFORE notifying caller we accepted
    const pc = await setupPeerConnection(socket, targetInfo);
    if (!pc) {
      if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
        socket.emit('direct_call_answer', { targetUserId: targetInfo.userId, accepted: false, reason: 'mic_denied' });
      } else {
        socket.emit('call_answer', { accepted: false, reason: 'mic_denied' });
      }
      endCallCleanup();
      return;
    }

    setCallStatus('CONNECTED');
    if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
      socket.emit('direct_call_answer', { targetUserId: targetInfo.userId, accepted: true });
    } else {
      socket.emit('call_answer', { accepted: true });
    }
  };

  const handleEndCall = (reason = null) => {
    const targetInfo = resolveCallTarget();
    if (socket) {
      if (targetInfo.chatMode === 'direct' && targetInfo.userId) {
        socket.emit('direct_call_end', { targetUserId: targetInfo.userId });
      } else {
        socket.emit('call_end');
      }
    }
    endCallCleanup();
    if (reason === 'no_answer') {
      setModerationNotice('No answer — call request timed out.');
      setTimeout(() => setModerationNotice(null), 4000);
    }
  };

  // Live Call Timer when CONNECTED
  useEffect(() => {
    if (callStatus !== 'CONNECTED') return;
    setCallSeconds(0);
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [callStatus]);

  const handleToggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  // Search timer for random match
  useEffect(() => {
    let interval;
    if (status === 'SEARCHING') {
      interval = setInterval(() => {
        setSearchTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  // Speed Vibe countdown timer (Phase 4)
  useEffect(() => {
    if (!isSpeedMode || !speedEndsAt || status !== 'MATCHED') return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((speedEndsAt - Date.now()) / 1000));
      setSpeedSecondsLeft(remaining);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isSpeedMode, speedEndsAt, status]);

  // Scroll messages smoothly inside container
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, partnerTyping]);



  // ==============================================================
  // ACTIVE DIRECT CHAT LIMITATION & BLOCK STATUS COMPUTATIONS
  // ==============================================================
  const currentPartnerId = partner?.userId;
  const currentBlockStatus = currentPartnerId ? blockedMap[currentPartnerId] : null;
  const isPartnerBlocked = !!currentBlockStatus?.isBlocked;
  const theyBlockedMe = !!currentBlockStatus?.theyBlockedMe;
  const iBlockedThem = !!currentBlockStatus?.iBlockedThem;

  // 2-Message Limitation check for direct chat:
  // Has the partner replied with at least 1 message, interacted with a game, or formed a Mutual Vibe?
  const currentVibeState = currentPartnerId ? vibeRequestMap[currentPartnerId] : null;
  const isMutualVibeWithPartner = !!currentVibeState?.isMutual || savedVibes.some((v) => v.userId === currentPartnerId);

  const partnerHasReplied = chatMode === 'direct' && currentPartnerId
    ? isMutualVibeWithPartner || messages.some(
        (m) =>
          !m.isSystem &&
          (m.senderUserId === currentPartnerId ||
            (Array.isArray(m.participants) && m.participants.includes(currentPartnerId)))
      )
    : true;

  // Vibe Sync Compatibility score for current chat
  const revealedSyncs = messages.filter((m) => m.isGame && m.gameType === 'vibe_sync' && m.gameState?.revealed);
  const matchedSyncs = revealedSyncs.filter((m) => m.gameState?.isMatch).length;
  const vibeCompatibilityPct = revealedSyncs.length > 0
    ? Math.round((matchedSyncs / revealedSyncs.length) * 100)
    : null;

  // Live Chemistry Streak Tier (Phase 4)
  const nonSystemCount = messages.filter((m) => !m.isSystem).length;
  const chemistryStreak = nonSystemCount >= 50
    ? { label: 'Cosmic Match', icon: '💫', style: 'bg-purple-500/20 border-purple-400/50 text-purple-200' }
    : nonSystemCount >= 25
    ? { label: 'Great Chemistry', icon: '⚡', style: 'bg-amber-500/20 border-amber-400/50 text-amber-200' }
    : nonSystemCount >= 10
    ? { label: 'Warming Up', icon: '🔥', style: 'bg-orange-500/20 border-orange-400/50 text-orange-200' }
    : null;

  // How many non-system messages has the current user sent in this direct conversation?
  const mySentMessagesCount = chatMode === 'direct' && currentPartnerId
    ? messages.filter((m) => (m.senderUserId === profile.userId || m.senderId === socket?.id) && !m.isSystem).length
    : 0;

  const bothParticipatedInDirect = chatMode === 'direct' && Boolean(currentPartnerId) && mySentMessagesCount >= 1 && partnerHasReplied;
  const resolvedWalkGender =
    partner?.gender === 'female' || partner?.gender === 'male'
      ? partner.gender
      : profile.gender === 'female'
        ? 'male'
        : 'female';

  // Track browser tab visibility so the walk waits if the user is on another browser tab
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const isChatWindowVisible =
    chatViewMode === 'chat' &&
    isTabVisible &&
    (typeof window === 'undefined' || window.innerWidth >= 1024 || mobileView === 'chat');

  // Trigger walking character when two users connect (Random) or complete mutual reply (Direct),
  // waiting until the user actually has this chat window visible on screen.
  useEffect(() => {
    if (status !== 'MATCHED' || !partner?.userId) {
      setWalkerState(null);
      prevWalkConnRef.current = { key: null, bothActive: false };
      return;
    }

    const connKey = `${chatMode}:${partner.userId}`;

    // Remember pending one-way direct chats so if she replies while you're away, we play it when you return
    if (chatMode === 'direct' && mySentMessagesCount >= 1 && !partnerHasReplied && !walkShownPartnersRef.current.has(connKey)) {
      pendingWalkKeysRef.current.add(connKey);
    }

    // Wait until the chat window & tab are actually visible on screen
    if (!isChatWindowVisible) {
      return;
    }

    const prev = prevWalkConnRef.current;
    const isPendingOrFresh = pendingWalkKeysRef.current.has(connKey) || nonSystemCount <= 4;

    if (prev.key !== connKey) {
      prevWalkConnRef.current = { key: connKey, bothActive: bothParticipatedInDirect };

      if (chatMode === 'random' && nonSystemCount === 0 && !walkShownPartnersRef.current.has(connKey)) {
        walkShownPartnersRef.current.add(connKey);
        pendingWalkKeysRef.current.delete(connKey);
        setWalkerState({
          partnerId: partner.userId,
          partnerName: partner.nickname || 'Stranger',
          walkGender: resolvedWalkGender,
          msgCountAtStart: nonSystemCount
        });
        return;
      }

      if (chatMode === 'direct' && bothParticipatedInDirect && isPendingOrFresh && !walkShownPartnersRef.current.has(connKey)) {
        walkShownPartnersRef.current.add(connKey);
        pendingWalkKeysRef.current.delete(connKey);
        setWalkerState({
          partnerId: partner.userId,
          partnerName: partner.nickname || 'Stranger',
          walkGender: resolvedWalkGender,
          msgCountAtStart: nonSystemCount
        });
      }
      return;
    }

    if (chatMode === 'direct' && !prev.bothActive && bothParticipatedInDirect && !walkShownPartnersRef.current.has(connKey)) {
      walkShownPartnersRef.current.add(connKey);
      pendingWalkKeysRef.current.delete(connKey);
      setWalkerState({
        partnerId: partner.userId,
        partnerName: partner.nickname || 'Stranger',
        walkGender: resolvedWalkGender,
        msgCountAtStart: nonSystemCount
      });
    }

    prevWalkConnRef.current = { key: connKey, bothActive: bothParticipatedInDirect };
  }, [
    status,
    chatMode,
    partner?.userId,
    partner?.nickname,
    resolvedWalkGender,
    bothParticipatedInDirect,
    mySentMessagesCount,
    partnerHasReplied,
    nonSystemCount,
    isChatWindowVisible
  ]);

  // Disappear immediately as soon as either user starts chatting or typing
  useEffect(() => {
    if (!walkerState) return;
    if (
      status !== 'MATCHED' ||
      partner?.userId !== walkerState.partnerId ||
      nonSystemCount > walkerState.msgCountAtStart ||
      inputText.trim().length > 0 ||
      partnerTyping
    ) {
      setWalkerState(null);
    }
  }, [walkerState, status, partner?.userId, nonSystemCount, inputText, partnerTyping]);

  // Is chat locked due to reaching 2 messages without partner replying?
  const isChatLockedByLimit = chatMode === 'direct' && !partnerHasReplied && mySentMessagesCount >= 2;
  const remainingMessagesBeforeLock = (chatMode === 'direct' && !partnerHasReplied)
    ? Math.max(0, 2 - mySentMessagesCount)
    : null;

  // Block & Unblock Action Handlers with Confirmation (Yes/No Modal)
  const requestBlockUser = (targetUserId, targetNickname) => {
    setBlockConfirmModal({
      isOpen: true,
      type: 'block',
      targetUserId,
      targetNickname: targetNickname || partner?.nickname || 'Stranger'
    });
  };

  const requestUnblockUser = (targetUserId, targetNickname) => {
    setBlockConfirmModal({
      isOpen: true,
      type: 'unblock',
      targetUserId,
      targetNickname: targetNickname || partner?.nickname || 'Stranger'
    });
  };

  const handleConfirmBlockAction = () => {
    if (!socket || !blockConfirmModal.targetUserId) return;
    if (blockConfirmModal.type === 'block') {
      socket.emit('block_user', { targetUserId: blockConfirmModal.targetUserId });
    } else {
      socket.emit('unblock_user', { targetUserId: blockConfirmModal.targetUserId });
    }
    setBlockConfirmModal({ isOpen: false, type: 'block', targetUserId: null, targetNickname: 'Stranger' });
  };

  const handleCancelBlockAction = () => {
    setBlockConfirmModal({ isOpen: false, type: 'block', targetUserId: null, targetNickname: 'Stranger' });
  };

  const handleBlockUser = (targetUserId, targetNickname) => {
    requestBlockUser(targetUserId, targetNickname);
  };

  const handleUnblockUser = (targetUserId, targetNickname) => {
    requestUnblockUser(targetUserId, targetNickname);
  };

  // Message Edit Handler (Only allowed before partner replies)
  const handleSaveMessageEdit = (messageId) => {
    const trimmed = (editingText || '').trim();
    if (!trimmed || !socket) return;

    // Guard: Verify partner hasn't replied after this message
    const targetIdx = messages.findIndex((m) => m.id === messageId);
    if (targetIdx !== -1) {
      const hasRepliedAfter = messages.slice(targetIdx + 1).some((m) => {
        const isPartnerMsg = m.senderUserId 
          ? m.senderUserId !== profile.userId 
          : m.senderId !== socket?.id;
        return isPartnerMsg && !m.isSystem;
      });
      if (hasRepliedAfter) {
        setModerationNotice('Message cannot be edited after a reply has been sent.');
        setTimeout(() => setModerationNotice(null), 3500);
        setEditingMessageId(null);
        setEditingText('');
        return;
      }
    }

    const now = Date.now();

    // Optimistically update message text locally
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, text: trimmed, isEdited: true, editedAt: now } : m
      )
    );

    if (chatMode === 'direct' && partner?.userId) {
      setConversations((prev) => {
        const list = prev[partner.userId] || [];
        return {
          ...prev,
          [partner.userId]: list.map((m) =>
            m.id === messageId ? { ...m, text: trimmed, isEdited: true, editedAt: now } : m
          )
        };
      });
      setLastMessages((prev) => ({ ...prev, [partner.userId]: trimmed }));

      socket.emit('edit_direct_message', {
        messageId,
        targetUserId: partner.userId,
        newText: trimmed
      });
    } else {
      socket.emit('edit_message', {
        messageId,
        newText: trimmed
      });
    }

    setEditingMessageId(null);
    setEditingText('');
  };

  // Voice Playback Cleanup
  const stopAllVoicePlayback = () => {
    Object.values(audioElementsRef.current).forEach((audio) => {
      try {
        audio.pause();
      } catch (e) {}
    });
    setPlayingVoiceId(null);
  };

  const togglePlayVoiceNote = (id, audioData) => {
    if (!audioData) return;

    if (playingVoiceId === id) {
      const currentAudio = audioElementsRef.current[id];
      if (currentAudio) {
        currentAudio.pause();
        setPlayingVoiceId(null);
      }
      return;
    }

    if (playingVoiceId && audioElementsRef.current[playingVoiceId]) {
      audioElementsRef.current[playingVoiceId].pause();
    }

    let audio = audioElementsRef.current[id];
    if (!audio) {
      audio = new Audio(audioData);
      audio.onended = () => setPlayingVoiceId((curr) => (curr === id ? null : curr));
      audio.onerror = () => {
        setPlayingVoiceId((curr) => (curr === id ? null : curr));
        setModerationNotice('Unable to play this voice note.');
        setTimeout(() => setModerationNotice(null), 3500);
      };
      audioElementsRef.current[id] = audio;
    } else if (audio.ended) {
      audio.currentTime = 0;
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setPlayingVoiceId(id))
        .catch((err) => {
          console.error('Voice note playback error:', err);
          setPlayingVoiceId(null);
          setModerationNotice('Could not play voice note.');
          setTimeout(() => setModerationNotice(null), 3500);
        });
    } else {
      setPlayingVoiceId(id);
    }
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !socket || status !== 'MATCHED') return;
    ensureNotificationPermission();

    if (chatMode === 'direct') {
      if (isPartnerBlocked) {
        setModerationNotice('This conversation is blocked.');
        setTimeout(() => setModerationNotice(null), 4000);
        return;
      }
      if (isChatLockedByLimit) {
        setModerationNotice(`Wait for ${partner?.nickname || 'the other person'} to reply before sending more messages.`);
        setTimeout(() => setModerationNotice(null), 4500);
        return;
      }
    }

    clearTimeout(typingTimeoutRef.current);
    if (chatMode === 'direct' && partner?.userId) {
      socket.emit('send_direct_message', {
        targetUserId: partner.userId,
        text: inputText
      });
      socket.emit('direct_typing', { targetUserId: partner.userId, isTyping: false });
    } else {
      socket.emit('send_message', { text: inputText });
      socket.emit('typing', { isTyping: false });
    }

    setInputText('');
    setShowEmojiPicker(false);
  };

  const handleSendStarter = (text) => {
    if (!socket || status !== 'MATCHED') return;
    if (chatMode === 'direct') {
      if (isPartnerBlocked) {
        setModerationNotice('This conversation is blocked.');
        setTimeout(() => setModerationNotice(null), 4000);
        return;
      }
      if (isChatLockedByLimit) {
        setModerationNotice(`Wait for ${partner?.nickname || 'the other person'} to reply before sending more messages.`);
        setTimeout(() => setModerationNotice(null), 4500);
        return;
      }
    }
    if (chatMode === 'direct' && partner?.userId) {
      socket.emit('send_direct_message', {
        targetUserId: partner.userId,
        text
      });
    } else {
      socket.emit('send_message', { text });
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    if (socket && status === 'MATCHED') {
      if (chatMode === 'direct' && partner?.userId) {
        if (!val.trim()) {
          clearTimeout(typingTimeoutRef.current);
          socket.emit('direct_typing', { targetUserId: partner.userId, isTyping: false });
        } else {
          socket.emit('direct_typing', { targetUserId: partner.userId, isTyping: true });
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => {
            socket.emit('direct_typing', { targetUserId: partner.userId, isTyping: false });
          }, 2500);
        }
      } else {
        if (!val.trim()) {
          clearTimeout(typingTimeoutRef.current);
          socket.emit('typing', { isTyping: false });
        } else {
          socket.emit('typing', { isTyping: true });
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => {
            socket.emit('typing', { isTyping: false });
          }, 2500);
        }
      }
    }
  };

  const handleStartRandomChat = (speedMode = false) => {
    if (!socket) return;
    if (callStatusRef.current !== 'IDLE') handleEndCall();
    setChatViewMode('chat');
    setChatMode('random');
    setStatus('SEARCHING');
    setIsSpeedMode(!!speedMode);
    setMobileView('chat');
    socket.emit('find_partner', { ...profile, speedMode: !!speedMode });
  };

  const handleSpeedVibeVote = (vote) => {
    if (!socket || !isSpeedMode) return;
    socket.emit('speed_vibe_vote', { vote });
    if (vote === 'next') {
      handleStartRandomChat(true);
    }
  };

  const handleGiveBadge = (targetUserId, badgeId, hideCard = true) => {
    if (!socket || !targetUserId || !badgeId) return;
    if (hideCard) {
      setComplimentDoneMap((prev) => ({ ...prev, [targetUserId]: true }));
    }
    socket.emit('give_vibe_badge', { targetUserId, badgeId });
  };

  const handleToggleVoiceIntroPlay = (userId, audioData) => {
    if (!audioData) return;
    if (playingIntroUserId === userId && introAudioRef.current) {
      introAudioRef.current.pause();
      introAudioRef.current = null;
      setPlayingIntroUserId(null);
      return;
    }
    if (introAudioRef.current) {
      introAudioRef.current.pause();
    }
    const audio = new Audio(audioData);
    introAudioRef.current = audio;
    setPlayingIntroUserId(userId);
    audio.onended = () => setPlayingIntroUserId(null);
    audio.onerror = () => setPlayingIntroUserId(null);
    audio.play().catch(() => setPlayingIntroUserId(null));
  };

  const handleSelectAmbient = (modeId) => {
    setAmbientMode(modeId);
    ambientAudio.start(modeId);
    const meta = AMBIENT_MODES.find((m) => m.id === modeId);
    setModerationNotice(
      meta
        ? `${meta.icon} Soundscape: ${meta.label} — ${meta.subtitle}`
        : '🔇 Ambient Soundscape turned off'
    );
    setTimeout(() => setModerationNotice(null), 2600);
  };

  const handleCycleAmbient = () => {
    const order = ['off', ...AMBIENT_MODES.map((m) => m.id)];
    const next = order[(order.indexOf(ambientMode) + 1) % order.length];
    handleSelectAmbient(next);
  };

  const handleToggleAlerts = async () => {
    if (typeof Notification === 'undefined') {
      setModerationNotice('Browser notifications are not supported on this device.');
      setTimeout(() => setModerationNotice(null), 3500);
      return;
    }
    if (alertsEnabled) {
      setAlertsEnabled(false);
      try { localStorage.setItem('vibechat_alerts', '0'); } catch {}
      return;
    }
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm === 'granted') {
      setAlertsEnabled(true);
      try { localStorage.setItem('vibechat_alerts', '1'); } catch {}
    } else {
      setModerationNotice('Please allow notifications in your browser to receive offline alerts.');
      setTimeout(() => setModerationNotice(null), 3500);
    }
  };

  const handleSetAura = (auraStyle) => {
    socket?.emit('set_aura_style', { auraStyle });
  };

  const handleActivateBoost = () => {
    socket?.emit('activate_spotlight_boost');
  };

  const handleRewindMatch = () => {
    socket?.emit('rewind_last_match');
  };

  const ensureNotificationPermission = () => {
    if (typeof Notification === 'undefined' || askedAlertsRef.current) return;
    if (Notification.permission === 'default') {
      askedAlertsRef.current = true;
      try {
        if (localStorage.getItem('vibechat_alerts') === '0') return;
      } catch {}
      Notification.requestPermission()
        .then((perm) => {
          if (perm === 'granted') {
            setAlertsEnabled(true);
            try { localStorage.setItem('vibechat_alerts', '1'); } catch {}
          }
        })
        .catch(() => {});
    }
  };

  const handleLaunchGame = (gameType, payload = {}) => {
    if (!socket || status !== 'MATCHED') return;
    ensureNotificationPermission();
    if (chatMode === 'direct') {
      if (isPartnerBlocked) {
        setModerationNotice('This conversation is blocked.');
        setTimeout(() => setModerationNotice(null), 4000);
        return;
      }
      if (isChatLockedByLimit) {
        setModerationNotice(`Wait for ${partner?.nickname || 'the other person'} to reply before sending more.`);
        setTimeout(() => setModerationNotice(null), 4500);
        return;
      }
    }
    socket.emit('launch_chat_game', {
      chatMode,
      targetUserId: partner?.userId,
      gameType,
      payload
    });
  };

  const handleReactMessage = (messageId, emoji) => {
    if (!socket || status !== 'MATCHED') return;
    socket.emit('react_message', {
      chatMode,
      targetUserId: partner?.userId,
      messageId,
      emoji
    });
  };

  const handleJoinLounge = (loungeId) => {
    if (!socket) return;
    socket.emit('join_lounge', { loungeId });
  };

  const handleRequestSaveVibe = () => {
    if (!socket || status !== 'MATCHED' || !partner?.userId) return;
    socket.emit('request_save_vibe', {
      chatMode,
      targetUserId: partner.userId
    });
  };

  const handleReconnectSavedVibe = (vibe) => {
    if (!socket || !vibe) return;
    if (!vibe.isOnline) {
      setModerationNotice(`${vibe.nickname} is offline right now. They'll turn green here as soon as they're back!`);
      setTimeout(() => setModerationNotice(null), 4000);
      return;
    }
    if (callStatusRef.current !== 'IDLE' && callPartnerRef.current?.userId !== vibe.userId) {
      handleEndCall();
    }
    stopAllVoicePlayback();
    setChatViewMode('chat');
    setChatMode('direct');
    setMobileView('chat');
    setActiveSkribblMsgId(null);
    socket.emit('start_direct_chat', {
      targetUserId: vibe.userId,
      targetVibePass: vibe.vibePass
    });
  };

  const handleRestoreVibePass = (e) => {
    e.preventDefault();
    const cleaned = restorePassInput.trim().toUpperCase();
    if (!cleaned.startsWith('VIBE-') || !socket) return;
    setVibePass(cleaned);
    try {
      localStorage.setItem('vibechat_vibe_pass', cleaned);
    } catch {}
    const knownPasses = savedVibes.map((v) => v.vibePass).filter(Boolean);
    socket.emit('register_user', { ...profile, vibePass: cleaned, knownSavedPasses: knownPasses });
    setRestorePassInput('');
  };

  const handleNext = () => {
    if (!socket) return;
    if (callStatusRef.current !== 'IDLE') handleEndCall();
    setChatMode('random');
    setStatus('SEARCHING');
    socket.emit('next_partner', { ...profile, speedMode: isSpeedMode });
  };

  const handleCancelSearch = () => {
    if (socket) socket.emit('cancel_search');
    setStatus('IDLE');
    setSearchTime(0);
  };

  const handleBackToDirectory = () => {
    if (chatMode === 'random' && socket) {
      socket.emit('cancel_search');
    }
    if (callStatusRef.current !== 'IDLE') handleEndCall();
    setStatus('IDLE');
    setPartner(null);
    setMessages([]);
    setMobileView('users');
  };

  const handleRollIcebreaker = () => {
    if (!socket || status !== 'MATCHED') return;
    if (chatMode === 'direct' && (isPartnerBlocked || isChatLockedByLimit)) {
      setModerationNotice(isPartnerBlocked ? 'This conversation is blocked.' : `Wait for ${partner?.nickname || 'the other person'} to reply before sending more messages.`);
      setTimeout(() => setModerationNotice(null), 4000);
      return;
    }
    if (chatMode === 'direct' && partner?.userId) {
      socket.emit('roll_direct_icebreaker', { targetUserId: partner.userId });
    } else {
      socket.emit('roll_icebreaker');
    }
  };

  const handleRollHotTake = () => {
    if (!socket || status !== 'MATCHED') return;
    if (chatMode === 'direct' && (isPartnerBlocked || isChatLockedByLimit)) {
      setModerationNotice(isPartnerBlocked ? 'This conversation is blocked.' : `Wait for ${partner?.nickname || 'the other person'} to reply before sending more messages.`);
      setTimeout(() => setModerationNotice(null), 4000);
      return;
    }
    const hotTakes = [
      "What's a hill you will unconditionally die on? 🌶️",
      "Pineapple on pizza: crime against humanity or culinary masterpiece? 🍕",
      "What's the most useless random talent you have? 😂",
      "If you could teleport anywhere on Earth right now, where? ✈️",
      "Are you spontaneous or do you overthink literally everything? 🧠",
      "What movie does everyone love that you secretly think is overrated? 🎬",
      "What song is on repeat in your head today? 🎧",
      "Rating your day out of 10 — what would make it an instant 10? ✨"
    ];
    const randomQuestion = hotTakes[Math.floor(Math.random() * hotTakes.length)];
    handleSendStarter(randomQuestion);
  };

  const handleReport = (reason) => {
    if (!socket) return;
    if (callStatusRef.current !== 'IDLE') handleEndCall();
    socket.emit('report_partner', { reason });
    setShowReportModal(false);
    setStatus('DISCONNECTED');
  };

  // Click on a user from directory list or message module
  const handleStartDirectChat = (targetUserId) => {
    const myId = myUserIdRef.current || profile?.userId;
    if (!socket || !targetUserId || targetUserId === myId) return;
    if (callStatusRef.current !== 'IDLE' && callPartnerRef.current?.userId !== targetUserId) {
      handleEndCall();
    }
    stopAllVoicePlayback();
    setChatViewMode('chat');
    setChatMode('direct');
    setMobileView('chat');
    setActiveSkribblMsgId(null);

    // Clear unread badge & accepted-game yellow highlight for this user
    setUnreadCounts((prev) => ({ ...prev, [targetUserId]: 0 }));
    setGameReadyUsers((prev) => {
      if (!prev[targetUserId]) return prev;
      const next = { ...prev };
      delete next[targetUserId];
      return next;
    });
    setNotificationToast(null);

    const targetUser = directoryList.find((u) => u.userId === targetUserId) ||
                       userList.find((u) => u.userId === targetUserId);
    if (targetUser) {
      setPartner(targetUser);
      setSharedTopics(targetUser.topics || []);
    }
    setStatus('MATCHED');
    setPartnerTyping(!!typingUsers[targetUserId]);

    // Immediately load cached messages so the chat screen never flashes empty
    const cachedMessages = conversationsRef.current[targetUserId] || [];
    setMessages(cachedMessages);

    // Fetch full history from server & mark any unread messages as read
    socket.emit('start_direct_chat', { targetUserId });
    socket.emit('mark_direct_messages_read', { senderUserId: targetUserId });
  };

  // Directory filtering: A user starting chat starts fresh with ONLY online users.
  // Any user who was already offline before this session started will NOT be displayed.
  // If someone was seen online in this session and subsequently disconnects, they stay visible as offline.
  const now = Date.now();
  const fiveMinsAgo = now - 5 * 60 * 1000;

  const directoryList = userList.filter((u) => {
    if (u.userId === profile.userId) return false;

    const wasSeenOnlineInSession = seenOnlineUserIdsRef.current.has(u.userId);
    const hasActiveThread = !!(conversations[u.userId]?.length || unreadCounts[u.userId]);

    // If user was never online in this session and has no ongoing chat history, hide them
    if (!u.isOnline && !wasSeenOnlineInSession && !hasActiveThread) {
      return false;
    }

    // Purge after 5 minutes of being offline unless there's an ongoing chat history
    if (!u.isOnline && u.lastSeen && u.lastSeen < fiveMinsAgo && !hasActiveThread) {
      return false;
    }

    return true;
  });

  const maleCount = directoryList.filter((u) => u.gender === 'male').length;
  const femaleCount = directoryList.filter((u) => u.gender === 'female').length;
  const onlineCount = directoryList.filter((u) => u.isOnline).length;
  const onlineHumanCount = directoryList.filter((u) => u.isOnline && !u.isAi).length;
  const aiCompanionsList = directoryList.filter((u) => u.isAi);
  const totalAvailable = directoryList.length;

  const handleShareWebsite = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : 'https://chatnplay.chat';
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'ChatNPlay — Live Anonymous Chat & Games',
          text: 'Join me on ChatNPlay right now to chat & play Draw & Guess live!',
          url: shareUrl
        });
        return;
      }
    } catch {}
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setSoloLinkCopied(true);
        setTimeout(() => setSoloLinkCopied(false), 2500);
      }
    } catch {}
  };
  const totalUnreads = Object.values(unreadCounts).reduce((a, b) => a + (b || 0), 0);
  const gameReadyCount = Object.keys(gameReadyUsers).length;

  const isAgeFilterActive = minAgeFilter > 18 || maxAgeFilter < 65;

  // Filtered users for the People Directory: sorted with unread message senders at top
  const filteredUsers = directoryList.filter((u) => {
    if (activeTab === 'male' && u.gender !== 'male') return false;
    if (activeTab === 'female' && u.gender !== 'female') return false;
    if (isAgeFilterActive) {
      const isSixtyPlus = String(u.age) === '60+';
      const numericAge = isSixtyPlus ? 60 : (parseInt(u.age, 10) || 22);
      if (numericAge < minAgeFilter) return false;
      if (maxAgeFilter < 65 && (isSixtyPlus || numericAge > maxAgeFilter)) return false;
    }
    if (selectedCountryFilter !== 'ALL') {
      const matchCode = u.countryCode?.toUpperCase() === selectedCountryFilter.toUpperCase();
      const countryObj = COUNTRIES_LIST.find((c) => c.code === selectedCountryFilter);
      const matchName = countryObj && u.country?.toLowerCase() === countryObj.name.toLowerCase();
      if (!matchCode && !matchName) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = u.nickname?.toLowerCase().includes(q);
      const matchCountry = u.country?.toLowerCase().includes(q);
      const matchTopic = u.topics?.some((t) => t.toLowerCase().includes(q));
      return matchName || matchCountry || matchTopic;
    }
    return true;
  }).sort((a, b) => {
    const unreadA = unreadCounts[a.userId] || 0;
    const unreadB = unreadCounts[b.userId] || 0;
    if (unreadA !== unreadB) return unreadB - unreadA;
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
    if (Boolean(a.isBoosted) !== Boolean(b.isBoosted)) return a.isBoosted ? -1 : 1;
    return 0;
  });

  // Message Module: ONLY include conversations where messages have actually been received or exchanged
  const messageUserIds = Array.from(new Set([
    ...Object.keys(gameReadyUsers),
    ...Object.keys(unreadCounts).filter((id) => (unreadCounts[id] || 0) > 0),
    ...Object.keys(lastMessages).filter((id) => lastMessages[id]),
    ...Object.keys(conversations).filter((id) => conversations[id] && conversations[id].length > 0)
  ]));

  const activeChatThreads = messageUserIds.map((userId) => {
    const userFromDir = directoryList.find((u) => u.userId === userId) ||
                        userList.find((u) => u.userId === userId) ||
                        contactProfiles[userId] || {
                          userId,
                          nickname: 'User',
                          gender: 'male',
                          age: 22,
                          isOnline: false
                        };
    const unread = unreadCounts[userId] || 0;
    const latestMessageObj = conversations[userId]?.length
      ? conversations[userId][conversations[userId].length - 1]
      : null;
    const lastMsg = lastMessages[userId] ||
                    (latestMessageObj ? (latestMessageObj.text || (latestMessageObj.isVoiceNote ? '🎤 Voice note' : 'Message')) : 'Message');
    const lastTime = latestMessageObj ? latestMessageObj.timestamp : 0;

    return {
      ...userFromDir,
      unread,
      lastMsg,
      lastTime
    };
  }).filter((thread) => {
    if (!chatSearchQuery.trim()) return true;
    const q = chatSearchQuery.toLowerCase();
    const matchName = thread.nickname?.toLowerCase().includes(q);
    const matchMsg = typeof thread.lastMsg === 'string' && thread.lastMsg.toLowerCase().includes(q);
    return matchName || matchMsg;
  }).sort((a, b) => {
    const readyA = gameReadyUsers[a.userId] ? 1 : 0;
    const readyB = gameReadyUsers[b.userId] ? 1 : 0;
    if (readyA !== readyB) return readyB - readyA;
    if (a.unread !== b.unread) return b.unread - a.unread;
    return (b.lastTime || 0) - (a.lastTime || 0);
  });

  return (
    <div className="flex-1 w-full h-full flex flex-col-reverse lg:flex-row overflow-hidden bg-[#0a0b10] text-[#e0e2ec] font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Hidden WebRTC Remote Audio Player */}
      <audio ref={remoteAudioRef} autoPlay />

      {/* ============================================================== */}
      {/* 1. RESPONSIVE APP RAIL (Bottom bar < lg, Slim left rail lg+)   */}
      {/* ============================================================== */}
      <nav className="rail-chill-bg w-full h-16 px-2 border-t border-white/[0.08] lg:border-t-0 lg:w-[74px] lg:h-full lg:px-0 shrink-0 bg-[#0c0d15] lg:border-r lg:border-white/[0.06] flex flex-row lg:flex-col items-center lg:py-4 justify-around lg:justify-between select-none z-30">
        
        {/* Top / Main Nav Items */}
        <div className="flex flex-row lg:flex-col items-center justify-around lg:justify-start gap-1 xs:gap-2 lg:gap-3.5 w-full">
          {/* Logo (Desktop Rail — Chill Breathing Glow) */}
          <a
            href="/"
            title="ChatNPlay Home"
            className="hidden lg:flex w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-500 to-pink-500 items-center justify-center text-white animate-chill-breathe hover:scale-110 hover:rotate-6 active:scale-95 transition-all duration-300"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          {/* Profile Icon (Clean single online dot) */}
          <div
            onClick={() => {
              setEditNickname(profile.nickname || 'Stranger');
              setShowProfileModal(true);
            }}
            title={`Your Profile: ${profile.nickname} (Click to view)`}
            className="cursor-pointer group relative hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 shrink-0"
          >
            <UserAvatar gender={profile.gender} size="md" isOnline={true} auraStyle={dailyVibe.auraStyle} />
          </div>

          <div className="hidden lg:block w-8 h-px bg-white/[0.08] my-0.5"></div>

          {/* Rail Navigation Icons */}
          <div className="flex flex-row lg:flex-col items-center justify-around lg:justify-start gap-1 xs:gap-2 lg:gap-2.5 flex-1 lg:flex-none lg:w-full">
            {/* People Directory Icon */}
            <button
              type="button"
              onClick={() => {
                setSidebarTab('people');
                setMobileView('users');
              }}
              title="People Directory"
              className={`group relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col lg:flex-row items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-105 active:scale-95 cursor-pointer ${
                sidebarTab === 'people'
                  ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-indigo-600/35'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {sidebarTab === 'people' && (
                <span className="hidden lg:block absolute -left-3 w-1 h-6 rounded-r-full bg-gradient-to-b from-indigo-400 to-pink-400 shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
              )}
              <Users className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
              <span className="lg:hidden text-[9px] font-bold mt-0.5 leading-none">People</span>
            </button>

            {/* Message Module Icon (Red badge for unread messages, Yellow badge for accepted games) */}
            <button
              type="button"
              onClick={() => {
                setSidebarTab('chats');
                setMobileView('users');
              }}
              title="Message Module & Inbox"
              className={`group relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col lg:flex-row items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-105 active:scale-95 cursor-pointer ${
                sidebarTab === 'chats'
                  ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-indigo-600/35'
                  : gameReadyCount > 0
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/60 shadow-lg shadow-amber-500/20'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {sidebarTab === 'chats' && (
                <span className="hidden lg:block absolute -left-3 w-1 h-6 rounded-r-full bg-gradient-to-b from-indigo-400 to-pink-400 shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
              )}
              <MessageCircle className="w-5 h-5 group-hover:-rotate-6 group-hover:scale-110 transition-transform duration-300" />
              <span className="lg:hidden text-[9px] font-bold mt-0.5 leading-none">Chats</span>
              {totalUnreads > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-[#0c0d15] shadow-md shadow-red-500/80 text-[9px] font-black text-white items-center justify-center">
                    {totalUnreads > 9 ? '9+' : totalUnreads}
                  </span>
                </span>
              )}
              {gameReadyCount > 0 && (
                <span
                  title="Game request accepted — click to play!"
                  className={`absolute -bottom-1 -right-1 flex h-3.5 w-3.5 ${totalUnreads === 0 ? '-top-1 -bottom-auto' : ''}`}
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-85"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-400 border-2 border-[#0c0d15] shadow-md shadow-amber-400/80"></span>
                </span>
              )}
            </button>

            {/* Public Topic Lounges Icon (Phase 3A) */}
            <button
              type="button"
              onClick={() => {
                setSidebarTab('lounges');
                setMobileView('users');
                socket?.emit('get_lounges_summary');
              }}
              title="Public Topic Lounges"
              className={`group relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-105 active:scale-95 cursor-pointer ${
                sidebarTab === 'lounges'
                  ? 'bg-gradient-to-tr from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/30'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {sidebarTab === 'lounges' && (
                <span className="hidden lg:block absolute -left-3 w-1 h-6 rounded-r-full bg-gradient-to-b from-orange-400 to-rose-400 shadow-[0_0_10px_rgba(251,146,60,0.8)]" />
              )}
              <Flame className={`w-4 h-4 sm:w-5 sm:h-5 ${sidebarTab === 'lounges' ? 'animate-chill-sway' : 'group-hover:animate-chill-sway'}`} />
              <span className="text-[9px] font-bold mt-0.5 leading-none">Lounges</span>
            </button>

            {/* Saved Vibes / Reconnect Pass Icon (Phase 3B) */}
            <button
              type="button"
              onClick={() => {
                setSidebarTab('vibes');
                setMobileView('users');
                socket?.emit('get_saved_vibes', {
                  knownSavedPasses: savedVibes.map((v) => v.vibePass).filter(Boolean)
                });
              }}
              title="Saved Vibes & Reconnect Pass"
              className={`group relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-105 active:scale-95 cursor-pointer ${
                sidebarTab === 'vibes'
                  ? 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/30'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {sidebarTab === 'vibes' && (
                <span className="hidden lg:block absolute -left-3 w-1 h-6 rounded-r-full bg-gradient-to-b from-pink-400 to-rose-400 shadow-[0_0_10px_rgba(244,114,182,0.8)]" />
              )}
              <Heart className={`w-4 h-4 ${sidebarTab === 'vibes' ? 'animate-chill-heartbeat fill-current' : 'group-hover:animate-chill-heartbeat'}`} />
              <span className="text-[9px] font-bold mt-0.5 leading-none">Vibes</span>
              {savedVibes.filter((v) => v.isOnline).length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0c0d15]" />
              )}
            </button>

            {/* Safety Tips Icon (Desktop Rail; on mobile inside Profile modal) */}
            <button
              type="button"
              onClick={() => setShowSafetyModal(true)}
              title="Safety Guidelines"
              className="group hidden lg:flex w-12 h-12 rounded-2xl items-center justify-center text-neutral-400 hover:text-emerald-400 hover:bg-emerald-500/10 hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
            </button>

            {/* Spontaneous Mode Icon (Instant Match — Shimmer + Chill Float) */}
            <button
              type="button"
              onClick={() => handleStartRandomChat(false)}
              title="Random Chat"
              className="shimmer-badge relative group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col items-center justify-center bg-gradient-to-tr from-amber-500/20 via-purple-600/25 to-pink-500/25 hover:from-amber-500/35 hover:via-purple-600/40 hover:to-pink-500/40 border border-amber-400/40 hover:border-amber-400 text-amber-300 hover:text-white shadow-lg shadow-amber-500/15 hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 group-hover:scale-115 group-hover:rotate-12 transition-transform duration-300" />
              <span className="text-[9px] font-bold text-amber-300 group-hover:text-white mt-0.5 leading-none">
                Random
              </span>
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400 border-2 border-[#0c0d15]"></span>
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Rail Actions: Theme, Ambient Radio, Sound & Exit (Desktop Rail) */}
        <div className="hidden lg:flex flex-col items-center gap-2 w-full">
          <button
            type="button"
            onClick={handleToggleTheme}
            title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            className="group w-11 h-11 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.06] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-indigo-400 group-hover:-rotate-12 transition-transform duration-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-300 group-hover:rotate-45 transition-transform duration-500" />
            )}
          </button>
          <button
            type="button"
            onClick={handleCycleAmbient}
            title={`Ambient Soundscape: ${ambientMode.toUpperCase()} (Click to cycle: Rain, Lo-Fi, Ocean, Cosmic, Zen, Off)`}
            className={`group w-11 h-11 rounded-xl flex flex-col items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${
              ambientMode !== 'off'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/45 shadow-md shadow-indigo-500/20'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {ambientMode !== 'off' ? (
              <>
                <div className="flex items-end gap-[2px] h-3.5">
                  <span className="w-[2.5px] rounded-full bg-indigo-400 animate-eq-1"></span>
                  <span className="w-[2.5px] rounded-full bg-pink-400 animate-eq-2"></span>
                  <span className="w-[2.5px] rounded-full bg-cyan-400 animate-eq-3"></span>
                  <span className="w-[2.5px] rounded-full bg-amber-300 animate-eq-4"></span>
                </div>
                <span className="text-[8px] font-extrabold uppercase mt-1 tracking-wider">{ambientMode}</span>
              </>
            ) : (
              <Music className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            className="group w-11 h-11 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.06] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-neutral-500 group-hover:scale-110 transition-transform duration-300" />
            )}
          </button>

          <a
            href="/"
            title="Leave / Exit"
            className="group w-11 h-11 rounded-xl flex items-center justify-center text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
          </a>
        </div>
      </nav>

      {/* ============================================================== */}
      {/* 2. SECOND COLUMN: SPATIAL DIRECTORY & INBOX (340px - 380px)     */}
      {/* ============================================================== */}
      <div
        className={`flex-1 min-h-0 w-full lg:flex-none lg:w-[340px] xl:w-[380px] lg:h-full shrink-0 bg-[#0f111a] border-r border-white/[0.07] flex flex-col overflow-hidden z-20 ${
          mobileView === 'users' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {sidebarTab === 'lounges' ? (
          /* ============================================================== */
          /* PUBLIC TOPIC LOUNGES DIRECTORY (Phase 3A)                      */
          /* ============================================================== */
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06] bg-[#11131e] shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span>Topic Lounges</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Always-open group rooms • Click anyone inside to DM
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 p-3.5 space-y-2.5">
              {loungesSummary.map((l) => {
                const isJoined = chatViewMode === 'lounge' && activeLounge?.id === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => handleJoinLounge(l.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer group ${
                      isJoined
                        ? 'bg-orange-950/35 border-orange-500/70 shadow-lg shadow-orange-500/10'
                        : 'bg-[#151724]/80 hover:bg-[#1b1f31] border-white/[0.06] hover:border-orange-500/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-xl shrink-0">
                          {l.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-white truncate">{l.name}</div>
                          <div className="text-[11px] text-indigo-300 font-semibold">{l.tag}</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold shrink-0">
                        {l.memberCount} live
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-2 line-clamp-2 leading-relaxed">
                      {l.description}
                    </p>
                    <div className="mt-2 pt-2 border-t border-white/[0.05] text-[11px] text-amber-300/90 truncate">
                      💬 {l.pinnedPrompt}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : sidebarTab === 'vibes' ? (
          /* ============================================================== */
          /* SAVED VIBES & RECONNECT PASS (Phase 3B)                        */
          /* ============================================================== */
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06] bg-[#11131e] shrink-0 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-400" />
                    <span>Saved Vibes</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Mutual connections saved via Vibe Pass
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleToggleAlerts}
                  title="Browser notifications when offline/hidden"
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                    alertsEnabled
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : 'bg-white/[0.05] border-white/10 text-neutral-300 hover:text-white'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{alertsEnabled ? 'Alerts On' : 'Alerts'}</span>
                </button>
              </div>

              {/* My Vibe Pass Card */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-pink-950/40 border border-indigo-500/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1">
                    <Key className="w-3 h-3" /> Your Vibe Pass
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (vibePass) {
                        navigator.clipboard?.writeText(vibePass);
                        setVibePassCopied(true);
                        setTimeout(() => setVibePassCopied(false), 2000);
                      }
                    }}
                    className="text-[10px] font-bold text-pink-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {vibePassCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <div className="text-sm font-black text-white tracking-wider mt-1 font-mono">
                  {vibePass || 'Generating...'}
                </div>
              </div>

              {/* Restore Previous Vibe Pass */}
              <form onSubmit={handleRestoreVibePass} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={restorePassInput}
                  onChange={(e) => setRestorePassInput(e.target.value)}
                  placeholder="Restore pass (e.g. VIBE-XXXX-XX)"
                  className="flex-1 bg-[#171926] border border-white/[0.08] focus:border-pink-500 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer"
                >
                  Restore
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 p-3.5 space-y-2">
              {savedVibes.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/25 flex items-center justify-center text-xl mx-auto mb-3">
                    🤝
                  </div>
                  <h3 className="text-sm font-bold text-white">No Saved Vibes yet</h3>
                  <p className="mt-1.5 text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                    Click <strong>Save Vibe</strong> inside any great chat. When both of you accept, they stay saved here so you can reconnect anytime!
                  </p>
                </div>
              ) : (
                savedVibes.map((v) => (
                  <div
                    key={v.vibePass}
                    onClick={() => handleReconnectSavedVibe(v)}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      v.isOnline
                        ? 'bg-[#151828] hover:bg-[#1c2035] border-pink-500/30 hover:border-pink-400'
                        : 'bg-[#131520]/60 border-white/[0.05] opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar gender={v.gender} size="md" isOnline={!!v.isOnline} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white truncate">{v.nickname}</span>
                          <CountryFlag country={v.country} countryCode={v.countryCode} size="xs" />
                        </div>
                        <div className="text-[11px] flex items-center gap-1.5 mt-0.5">
                          <span className={v.isOnline ? 'text-emerald-400 font-semibold' : 'text-neutral-500'}>
                            {v.isOnline ? '● Online now' : '● Offline'}
                          </span>
                          <span className="text-neutral-600">•</span>
                          <span className="text-[10px] font-mono text-pink-300/80">{v.vibePass}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                        v.isOnline
                          ? 'bg-pink-600 hover:bg-pink-500 text-white'
                          : 'bg-white/[0.06] text-neutral-400'
                      }`}
                    >
                      {v.isOnline ? 'Reconnect' : 'Away'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : sidebarTab === 'chats' ? (
          /* ============================================================== */
          /* MESSAGE MODULE: Only real received/exchanged message threads   */
          /* ============================================================== */
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            {/* Header with Working Search Bar */}
            <div className="px-5 py-4 border-b border-white/[0.06] bg-[#11131e] shrink-0 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Messages
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    {totalUnreads > 0 
                      ? `${totalUnreads} unread message(s)` 
                      : `${activeChatThreads.length} conversation${activeChatThreads.length === 1 ? '' : 's'}`}
                  </p>
                </div>
                {totalUnreads > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-bold animate-pulse">
                    {totalUnreads} new
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleToggleAlerts}
                  title="Browser background notification alerts when you are away or on another tab"
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                    alertsEnabled
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : 'bg-white/[0.05] border-white/10 text-neutral-300 hover:text-white'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{alertsEnabled ? 'Alerts On' : 'Notify'}</span>
                </button>
              </div>

              {/* Working Search Bar */}
              <div className="relative pt-0.5">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  className="w-full bg-[#171926] border border-white/[0.08] focus:border-indigo-500/70 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-all shadow-inner"
                />
                {chatSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setChatSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Message Module List: ONLY active message conversations */}
            <div className="flex-1 overflow-y-auto min-h-0 p-3.5 space-y-2">
              {activeChatThreads.length === 0 ? (
                chatSearchQuery.trim() ? (
                  <div className="py-12 px-4 text-center">
                    <p className="text-xs text-neutral-400">No conversations match "{chatSearchQuery}"</p>
                  </div>
                ) : (
                  <div className="py-14 px-4 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-xl mx-auto mb-3 text-neutral-400">
                      💬
                    </div>
                    <h3 className="text-sm font-bold text-white">No messages yet</h3>
                    <p className="mt-1.5 text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                      When someone sends you a message, it will appear here. You can also pick a user from the Online Users list to start chatting.
                    </p>
                  </div>
                )
              ) : (
                activeChatThreads.map((thread) => {
                  const isFemale = thread.gender === 'female';
                  const count = thread.unread;
                  const preview = thread.lastMsg;
                  const isSelected = partner?.userId === thread.userId && status === 'MATCHED';
                  const readyGame = gameReadyUsers[thread.userId];
                  const isGameReady = !!readyGame;

                  return (
                    <div
                      key={thread.userId}
                      onClick={() => handleStartDirectChat(thread.userId)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                        isGameReady
                          ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400 shadow-lg shadow-amber-500/20'
                          : isSelected
                          ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-500/10'
                          : count > 0
                          ? 'bg-[#151724]/90 hover:bg-[#1c2032] border-indigo-500/40 hover:border-indigo-400 shadow-md shadow-indigo-500/5'
                          : 'bg-[#141624]/60 hover:bg-[#1a1d2e] border-white/[0.05] hover:border-white/[0.1]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <UserAvatar gender={thread.gender} size="md" isOnline={thread.isOnline} />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`font-bold text-sm truncate ${isGameReady ? 'text-amber-200' : 'text-white'}`}>
                              {thread.nickname}
                            </span>
                            <CountryFlag country={thread.country} countryCode={thread.countryCode} size="xs" />
                            {isFemale ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 shrink-0">
                                ♀ {thread.age}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                                ♂ {thread.age}
                              </span>
                            )}
                          </div>

                          {isGameReady ? (
                            <p className="text-xs text-amber-300 font-extrabold truncate mt-0.5">
                              {readyGame.gameIcon} Game accepted! Start {readyGame.gameLabel}
                            </p>
                          ) : typingUsers[thread.userId] ? (
                            <p className="text-xs text-emerald-400 font-semibold truncate mt-0.5 flex items-center gap-1">
                              <span>typing</span>
                              <TypingDots color="bg-emerald-400" size="w-1 h-1" />
                            </p>
                          ) : (
                            <p className="text-xs text-neutral-300 truncate mt-0.5 font-normal">
                              "{preview}"
                            </p>
                          )}

                          <div className="flex items-center gap-1.5 text-[10px] mt-1">
                            <span className={thread.isOnline ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                              {thread.isOnline ? '● Online' : '● Offline'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Yellow Game Ready Badge / Red Unread Badge */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isGameReady && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black font-black text-[10px] shadow-md shadow-amber-400/50 animate-pulse">
                            Play!
                          </span>
                        )}
                        {count > 0 ? (
                          <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-500 text-white font-black text-xs flex items-center justify-center shadow-lg shadow-red-500/50">
                            {count}
                          </span>
                        ) : !isGameReady ? (
                          <span className="text-xs text-neutral-500 group-hover:text-neutral-300 transition-colors">
                            →
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* ============================================================== */
          /* PEOPLE DIRECTORY: Clean, spacious online user directory        */
          /* ============================================================== */
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            {/* Panel Header */}
            <div className="px-5 py-4 border-b border-white/[0.06] bg-[#11131e] shrink-0 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Online Users
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>{onlineCount} {onlineCount === 1 ? 'person' : 'people'} online</span>
                  </p>
                </div>

                {/* Theme Toggle (Mobile Directory) & Country Selector Pill */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleTheme}
                    title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
                    className="lg:hidden p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-neutral-300 transition-all cursor-pointer"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-300" />}
                  </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-xs font-semibold text-neutral-200 transition-all cursor-pointer shadow-sm active:scale-95"
                  >
                    <CountryFlag 
                      countryCode={selectedCountryFilter} 
                      country={COUNTRIES_LIST.find((c) => c.code === selectedCountryFilter)?.name} 
                      size="md" 
                    />
                    <span className="max-w-[70px] sm:max-w-[100px] truncate">
                      {COUNTRIES_LIST.find((c) => c.code === selectedCountryFilter)?.name || 'All'}
                    </span>
                    <span className="text-[10px] text-neutral-400 ml-0.5">▾</span>
                  </button>

                  {isCountryDropdownOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsCountryDropdownOpen(false)}
                      />
                      <div className="absolute right-0 top-full mt-1.5 w-52 max-h-64 overflow-y-auto rounded-2xl bg-[#141624] border border-white/10 shadow-2xl z-50 p-1.5 space-y-0.5 backdrop-blur-xl">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400 border-b border-white/[0.06] mb-1">
                          Filter by Country
                        </div>
                        {COUNTRIES_LIST.map((c) => {
                          const isSelected = selectedCountryFilter === c.code;
                          const countForCountry = c.code === 'ALL'
                            ? directoryList.length
                            : directoryList.filter((u) => u.countryCode === c.code || u.country === c.name).length;

                          return (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => {
                                setSelectedCountryFilter(c.code);
                                setIsCountryDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                                isSelected
                                  ? 'bg-indigo-600/30 text-indigo-300 font-bold border border-indigo-500/40'
                                  : 'text-neutral-300 hover:bg-white/[0.06] hover:text-white'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <CountryFlag countryCode={c.code} country={c.name} size="sm" />
                                <span className="truncate">{c.name}</span>
                              </div>
                              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 font-mono text-neutral-400">
                                {countForCountry}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
                </div>
              </div>

              {/* Search Bar + Filter Toggle */}
              <div className="flex items-center gap-2 pt-0.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#171926] border border-white/[0.08] focus:border-indigo-500/70 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-all shadow-inner"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowDirectoryFilters(!showDirectoryFilters)}
                  title="Filter by Gender & Age Range"
                  className={`relative p-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                    showDirectoryFilters || isAgeFilterActive || activeTab !== 'all'
                      ? 'bg-indigo-600/25 border-indigo-400 text-indigo-200'
                      : 'bg-[#171926] border-white/[0.08] text-neutral-300 hover:text-white hover:border-indigo-500/50'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {(isAgeFilterActive || activeTab !== 'all') && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-sm"></span>
                  )}
                </button>
              </div>

              {/* Collapsible Gender & Age Range Filter Panel */}
              {showDirectoryFilters && (
                <div className="p-3.5 rounded-2xl bg-[#161928] border border-indigo-500/35 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
                      Filter Users
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('all');
                        setMinAgeFilter(18);
                        setMaxAgeFilter(65);
                        setSelectedCountryFilter('ALL');
                        setSearchQuery('');
                      }}
                      className="text-[11px] font-bold text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Reset All
                    </button>
                  </div>

                  {/* Gender Filter */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                      Gender
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'male', label: '♂ Male' },
                        { id: 'female', label: '♀ Female' }
                      ].map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setActiveTab(g.id)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            activeTab === g.id
                              ? g.id === 'female'
                                ? 'bg-rose-600/30 border-rose-400 text-rose-200'
                                : g.id === 'male'
                                ? 'bg-sky-600/30 border-sky-400 text-sky-200'
                                : 'bg-indigo-600/30 border-indigo-400 text-white'
                              : 'bg-[#10121e] border-white/[0.08] text-neutral-400 hover:text-white'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Age Range Filter */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        Age Range
                      </label>
                      <span className="text-[11px] font-bold text-indigo-300">
                        {minAgeFilter} – {maxAgeFilter >= 65 ? '60+' : maxAgeFilter}
                      </span>
                    </div>

                    {/* Quick Presets */}
                    <div className="grid grid-cols-4 gap-1 mb-2">
                      {[
                        { label: '18+', min: 18, max: 65 },
                        { label: '18–24', min: 18, max: 24 },
                        { label: '25–34', min: 25, max: 34 },
                        { label: '35+', min: 35, max: 65 }
                      ].map((preset) => {
                        const isMatch = minAgeFilter === preset.min && maxAgeFilter === preset.max;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setMinAgeFilter(preset.min);
                              setMaxAgeFilter(preset.max);
                            }}
                            className={`py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                              isMatch
                                ? 'bg-indigo-600 border-indigo-400 text-white'
                                : 'bg-[#10121e] border-white/[0.08] text-neutral-400 hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Min / Max Selectors */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-neutral-500 block mb-0.5">Min Age</span>
                        <select
                          value={minAgeFilter}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setMinAgeFilter(val);
                            if (val > maxAgeFilter) setMaxAgeFilter(val);
                          }}
                          className="w-full bg-[#10121e] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          {Array.from({ length: 43 }, (_, i) => i + 18).map((age) => (
                            <option key={age} value={age}>
                              {age}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block mb-0.5">Max Age</span>
                        <select
                          value={maxAgeFilter}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setMaxAgeFilter(val);
                            if (val < minAgeFilter) setMinAgeFilter(val);
                          }}
                          className="w-full bg-[#10121e] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          {Array.from({ length: 43 }, (_, i) => i + 18).map((age) => (
                            <option key={age} value={age}>
                              {age}
                            </option>
                          ))}
                          <option value={65}>60+</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowDirectoryFilters(false)}
                    className="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Done
                  </button>
                </div>
              )}

              {/* Active Age Filter Chip */}
              {isAgeFilterActive && !showDirectoryFilters && (
                <div className="flex items-center justify-between px-2.5 py-1 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-[11px] text-indigo-200 font-semibold">
                  <span>
                    Age: {minAgeFilter} – {maxAgeFilter >= 65 ? '60+' : maxAgeFilter}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMinAgeFilter(18);
                      setMaxAgeFilter(65);
                    }}
                    className="text-indigo-300 hover:text-white font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Segmented Filter Pills (All, Men, Women) */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#171926] p-1.5 rounded-xl border border-white/[0.05] text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`py-1.5 px-2 rounded-lg font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'all'
                      ? 'bg-gradient-to-r from-neutral-800 to-neutral-700 text-white shadow-sm border border-white/10'
                      : 'text-neutral-400 hover:text-white hover:bg-white/[0.03]'
                  }`}
                >
                  <span>All</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 font-medium">{totalAvailable}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('male')}
                  className={`py-1.5 px-2 rounded-lg font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'male'
                      ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-600/25 border border-sky-400/30'
                      : 'text-neutral-400 hover:text-sky-300 hover:bg-sky-500/[0.05]'
                  }`}
                >
                  <span className="text-sky-300 font-bold">♂</span>
                  <span>Men</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20 font-medium">{maleCount}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('female')}
                  className={`py-1.5 px-2 rounded-lg font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'female'
                      ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-600/25 border border-rose-400/30'
                      : 'text-neutral-400 hover:text-rose-300 hover:bg-rose-500/[0.05]'
                  }`}
                >
                  <span className="text-rose-300 font-bold">♀</span>
                  <span>Women</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20 font-medium">{femaleCount}</span>
                </button>
              </div>
            </div>

            {/* User Directory List: Spacious modern cards */}
            <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-2">
              {filteredUsers.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-xl mx-auto mb-3">
                    🔍
                  </div>
                  <p className="text-sm font-bold text-neutral-300">No active {activeTab === 'all' ? 'users' : activeTab === 'male' ? 'men' : 'women'} online</p>
                  <p className="mt-1 text-xs text-neutral-500 max-w-xs mx-auto">
                    Try switching filters to All or Women, or share your invite link with friends to chat live!
                  </p>
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isFemale = u.gender === 'female';
                  const unread = unreadCounts[u.userId] || 0;
                  const isSelected = partner?.userId === u.userId && status === 'MATCHED';

                  return (
                    <div
                      key={u.userId}
                      onClick={() => u.isOnline && handleStartDirectChat(u.userId)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group relative ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-500/10'
                          : 'bg-[#151724]/70 hover:bg-[#1b1e2e] border-white/[0.05] hover:border-white/[0.12] hover:shadow-md'
                      } ${!u.isOnline ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      {/* Left Avatar + Details */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <UserAvatar gender={u.gender} size="md" isOnline={u.isOnline} auraStyle={u.auraStyle} />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-sm text-white group-hover:text-indigo-200 transition-colors truncate">
                              {u.nickname}
                            </span>

                            {u.isAi && (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shrink-0">
                                ✨ AI
                              </span>
                            )}

                            {u.isBoosted && (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 shrink-0">
                                ⚡ Spotlight
                              </span>
                            )}
                            
                            {isFemale ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-0.5 shrink-0">
                                ♀ {u.age}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-0.5 shrink-0">
                                ♂ {u.age}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-1 flex-wrap">
                            {typingUsers[u.userId] ? (
                              <span className="text-emerald-400 font-semibold flex items-center gap-1 animate-pulse">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span>typing</span>
                                <TypingDots color="bg-emerald-400" size="w-1 h-1" />
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <span className={`w-1.5 h-1.5 rounded-full ${u.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></span>
                                <span className={u.isOnline ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                                  {u.isOnline ? 'Online' : 'Offline'}
                                </span>
                              </span>
                            )}
                            <span>•</span>
                            <span className="text-neutral-300 font-medium">{u.country || 'India'}</span>
                            {u.voiceIntro?.audioData && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleVoiceIntroPlay(u.userId, u.voiceIntro.audioData);
                                }}
                                title="Play 6s Voice Bio"
                                className="px-2 py-0.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-500/35 text-cyan-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                {playingIntroUserId === u.userId ? (
                                  <Pause className="w-2.5 h-2.5" />
                                ) : (
                                  <Play className="w-2.5 h-2.5" />
                                )}
                                <span>{u.voiceIntro.duration || 5}s Voice</span>
                              </button>
                            )}
                          </div>

                          {/* Top Earned Vibe Badges */}
                          {u.badges && Object.values(u.badges).some((c) => c > 0) && (
                            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                              {BADGE_OPTIONS.filter((b) => (u.badges[b.id] || 0) > 0)
                                .slice(0, 3)
                                .map((b) => (
                                  <span
                                    key={b.id}
                                    title={b.label}
                                    className="px-1.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-200 text-[10px] font-bold"
                                  >
                                    {b.icon} {u.badges[b.id]}
                                  </span>
                                ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Action: Unread badge or Chat button with Flag */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {unread > 0 ? (
                          <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-500 text-white font-black text-xs flex items-center justify-center shadow-lg shadow-red-500/40 animate-bounce">
                            {unread}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartDirectChat(u.userId);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600/15 group-hover:bg-indigo-600 border border-indigo-500/30 group-hover:border-transparent text-indigo-300 group-hover:text-white font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
                          >
                            <span>Chat</span>
                            <CountryFlag country={u.country} countryCode={u.countryCode} size="xs" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. MAIN CHAT / CONVERSATION AREA                                */}
      {/* ============================================================== */}
      <main
        className={`flex-1 min-h-0 flex flex-col min-w-0 lg:h-full overflow-hidden bg-[#0a0b12] ${
          mobileView === 'chat' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {humanJoinedNotice && (
          <div className="px-3.5 py-2 bg-emerald-500/15 border-b border-emerald-500/35 flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 text-emerald-200 font-semibold truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
              <span className="truncate">{humanJoinedNotice.nickname} just came online!</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const targetId = humanJoinedNotice.userId;
                  setHumanJoinedNotice(null);
                  handleStartDirectChat(targetId);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] cursor-pointer transition-colors"
              >
                Say Hi →
              </button>
              <button
                type="button"
                onClick={() => setHumanJoinedNotice(null)}
                aria-label="Dismiss notification"
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
        {chatViewMode === 'lounge' ? (
          <PublicLoungeView
            lounge={activeLounge}
            myUserId={profile.userId}
            socket={socket}
            onStartDirectChat={handleStartDirectChat}
            onBack={() => setMobileView('users')}
            CountryFlag={CountryFlag}
          />
        ) : status === 'MATCHED' && activeSkribblMsgId && messages.some((m) => m.id === activeSkribblMsgId && m.isGame && m.gameState?.phase !== 'ended' && (!m.gameInvite || m.gameInvite.status === 'accepted')) ? (
          (() => {
            const activeArenaMsg = messages.find((m) => m.id === activeSkribblMsgId && m.isGame);
            if (!activeArenaMsg) return null;
            if (activeArenaMsg.gameType === 'draw_guess') {
              return (
                <SkribblArena
                  msg={activeArenaMsg}
                  myUserId={profile.userId}
                  partner={partner}
                  messages={messages}
                  socket={socket}
                  chatMode={chatMode}
                  onSendChatMessage={(txt) => handleSendStarter(txt)}
                  onCloseArena={() => setActiveSkribblMsgId(null)}
                />
              );
            }
            return (
              <GameSplitArena
                msg={activeArenaMsg}
                myUserId={profile.userId}
                partner={partner}
                messages={messages}
                socket={socket}
                chatMode={chatMode}
                partnerTyping={partnerTyping}
                isPartnerBlocked={isPartnerBlocked}
                isChatLockedByLimit={isChatLockedByLimit}
                onSendChatMessage={(txt) => handleSendStarter(txt)}
                onCloseArena={() => setActiveSkribblMsgId(null)}
              />
            );
          })()
        ) : status === 'IDLE' ? (
          /* Empty / Welcome State */
          <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center relative overflow-y-auto">
            <div className="max-w-md w-full mx-auto flex flex-col items-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-indigo-600/25 via-violet-500/25 to-pink-500/25 border border-white/10 flex items-center justify-center text-2xl mb-4 shadow-xl shadow-indigo-500/20">
                💬
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Welcome, <span className="bg-gradient-to-r from-indigo-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">{profile.nickname}</span>!
              </h2>
              <p className="text-sm text-neutral-400 mt-2 max-w-sm leading-relaxed">
                {onlineHumanCount > 0
                  ? 'Pick anyone online from the directory, jump into Random Chat, or explore Topic Lounges.'
                  : 'Chat & play any of our 5 live games with Maya or Aria (AI Companions) right now, or share your invite link with friends!'}
              </p>

              {/* Quick Start Actions (Instant Match, Topic Lounges & Share) */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full">
                <button
                  type="button"
                  onClick={() => handleStartRandomChat(false)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Random Match</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarTab('lounges');
                    handleJoinLounge('late-night');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/35 text-orange-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Topic Lounges</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareWebsite}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-neutral-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Share2 className="w-3.5 h-3.5 text-cyan-300" />
                  <span>{soloLinkCopied ? 'Link Copied!' : 'Share Website'}</span>
                </button>
              </div>

              {/* Quick-Chat with AI Companions (Always Online 24/7) */}
              {aiCompanionsList.length > 0 && (
                <div className="mt-4 w-full max-w-md space-y-2 text-left">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 px-1">
                    ✨ AI Companions Online 24/7 • Chat &amp; Play Games
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aiCompanionsList.map((ai) => (
                      <button
                        key={ai.userId}
                        type="button"
                        onClick={() => handleStartDirectChat(ai.userId)}
                        className="p-3 rounded-2xl bg-[#141728] hover:bg-[#1b2038] border border-indigo-500/30 hover:border-pink-400/50 flex items-center justify-between gap-2 text-left cursor-pointer transition-all group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar gender={ai.gender} size="md" isOnline={true} auraStyle={ai.auraStyle} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-extrabold text-white group-hover:text-pink-200 truncate">{ai.nickname}</span>
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shrink-0">✨ AI</span>
                            </div>
                            <span className="text-[11px] text-rose-300 font-semibold block">♀ {ai.age} • Play 5 Games</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Crystal Showcase: Play Games While Chatting */}
              <div className="mt-4 w-full max-w-md px-3.5 py-2.5 rounded-2xl bg-gradient-to-br from-cyan-400/12 via-indigo-500/12 to-violet-400/12 border border-cyan-300/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.26),0_6px_20px_rgba(56,189,248,0.1)]">
                <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-cyan-100">
                  <Gamepad2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span>Play games while chatting with your partner!</span>
                </div>
                <p className="text-[11px] text-neutral-300/90 mt-1">
                  Draw &amp; Guess · Flip Card · Tic-Tac-Toe · RPS · Vibe Sync — live side-by-side
                </p>
              </div>

              {/* Phase 7 & 9: Daily Streak + Sparks Wallet Pill */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-full bg-orange-500/15 border border-orange-400/35 text-orange-200 text-xs font-extrabold">
                  🔥 Day {dailyVibe.streakDays} Streak
                </span>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(true)}
                  className="px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-xs font-extrabold cursor-pointer transition-all"
                  title="Spend Sparks on Aura Rings, Spotlight Boost & Rewind"
                >
                  ✨ {dailyVibe.sparks} Sparks
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full max-w-sm mt-5 font-['Space_Grotesk',sans-serif]">
                <div className="bg-[#12141f] border border-white/[0.08] p-3 rounded-2xl">
                  <span className="text-[11px] text-neutral-400 block font-semibold uppercase tracking-wider">Available</span>
                  <span className="text-xl font-black text-white mt-0.5 block">{totalAvailable}</span>
                </div>
                <div className="bg-[#12141f] border border-cyan-500/25 p-3 rounded-2xl">
                  <span className="text-[11px] text-cyan-400 block font-semibold uppercase tracking-wider">♂ Men</span>
                  <span className="text-xl font-black text-white mt-0.5 block">{maleCount}</span>
                </div>
                <div className="bg-[#12141f] border border-pink-500/25 p-3 rounded-2xl">
                  <span className="text-[11px] text-pink-400 block font-semibold uppercase tracking-wider">♀ Women</span>
                  <span className="text-xl font-black text-white mt-0.5 block">{femaleCount}</span>
                </div>
              </div>

              {/* Phase 7: Daily Prompt Card */}
              {dailyVibe.dailyPrompt && (
                <div className="mt-5 w-full max-w-md p-3.5 rounded-2xl bg-[#131523] border border-purple-500/25 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-300">
                      ☀️ Prompt of the Day
                    </span>
                    <button
                      type="button"
                      onClick={() => handleJoinLounge('late-night')}
                      className="text-[11px] font-bold text-purple-300 hover:text-white cursor-pointer"
                    >
                      Discuss in Lounge →
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-white mt-1 leading-relaxed">
                    "{dailyVibe.dailyPrompt}"
                  </p>
                </div>
              )}

              {/* Phase 7: Vibe Radar Top Compatibility Matches */}
              {vibeRadar.length > 0 && (
                <div className="mt-4 w-full max-w-md p-3.5 rounded-2xl bg-[#121626] border border-indigo-500/30 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300">
                      🎯 Vibe Radar • Top Matches Online
                    </span>
                    <button
                      type="button"
                      onClick={() => socket?.emit('get_vibe_radar')}
                      className="text-[10px] font-bold text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Refresh
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {vibeRadar.slice(0, 3).map((m) => (
                      <div
                        key={m.userId}
                        onClick={() => handleStartDirectChat(m.userId)}
                        className="flex items-center justify-between p-2 rounded-xl bg-white/[0.04] hover:bg-indigo-600/20 border border-white/[0.06] cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-white">
                          <span>{m.nickname}</span>
                          <CountryFlag country={m.country} countryCode={m.countryCode} size="xs" />
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
                          {m.compatibilityPct}% Match
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          /* Active Chat Workspace */
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            
            {/* Top Bar: Partner Details & Safety Actions */}
            <div className="h-14 sm:h-16 px-2.5 sm:px-5 border-b border-neutral-800/80 bg-[#10121a] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMobileView('users')}
                  title="Back to Directory"
                  className="lg:hidden p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-white/[0.08] shrink-0 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

              {status === 'MATCHED' && partner ? (
                <div
                  onClick={() => setShowPartnerProfileModal(true)}
                  className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer group hover:opacity-95 transition-opacity"
                  title={`Click to view ${partner.nickname}'s profile`}
                >
                  <UserAvatar gender={partner.gender} size="md" isOnline={partner.isOnline !== false} auraStyle={partner.auraStyle} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <span className="font-extrabold text-white text-sm sm:text-base truncate group-hover:text-indigo-300 transition-colors">
                        {partner.nickname}
                      </span>
                      {partner.isAi && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shrink-0">
                          ✨ AI Companion
                        </span>
                      )}
                      <CountryFlag country={partner.country} countryCode={partner.countryCode} size="sm" />
                      {chatMode === 'direct' && isPartnerBlocked && (
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 shrink-0">
                          <Ban className="w-2.5 h-2.5" /> <span className="hidden xs:inline">Blocked</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs">
                      {partnerTyping ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1 animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>typing</span>
                          <TypingDots color="bg-emerald-400" size="w-1 h-1" />
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${partner.isOnline !== false ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></span>
                          <span className={partner.isOnline !== false ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                            {partner.isOnline !== false ? 'Online' : 'Offline'}
                          </span>
                        </span>
                      )}
                      <span className="text-neutral-600">•</span>
                      {partner.gender === 'female' ? (
                        <span className="text-rose-400 font-semibold flex items-center gap-0.5">
                          ♀ {partner.age}
                        </span>
                      ) : (
                        <span className="text-cyan-400 font-semibold flex items-center gap-0.5">
                          ♂ {partner.age}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : status === 'SEARCHING' ? (
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 animate-spin shrink-0">
                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-white text-xs sm:text-sm truncate block sm:inline">Finding partner...</span>
                    <span className="text-[11px] sm:text-xs text-neutral-400 sm:ml-2">({searchTime}s)</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquareOff className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 shrink-0" />
                  <span className="font-bold text-neutral-300 text-xs sm:text-sm truncate">Conversation Ended</span>
                </div>
              )}
              </div>

              {/* Action Buttons in Header */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {status === 'MATCHED' && (
                  <>
                    {/* Speed Vibe Countdown Pill (Phase 4) */}
                    {isSpeedMode && speedSecondsLeft !== null && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border ${
                          speedSecondsLeft <= 30
                            ? 'bg-rose-500/25 border-rose-400 text-rose-200 animate-pulse'
                            : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        }`}
                      >
                        <Timer className="w-3.5 h-3.5" />
                        {Math.floor(speedSecondsLeft / 60)}:{String(speedSecondsLeft % 60).padStart(2, '0')}
                      </span>
                    )}

                    {/* Chemistry Streak Pill (Phase 4) */}
                    {chemistryStreak && (
                      <span
                        title={`${nonSystemCount} messages exchanged in this chat`}
                        className={`hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${chemistryStreak.style}`}
                      >
                        <span>{chemistryStreak.icon}</span>
                        <span>{chemistryStreak.label}</span>
                      </span>
                    )}

                    {/* Live Vibe Compatibility Badge */}
                    {vibeCompatibilityPct !== null && (
                      <span
                        title="Based on Vibe Sync rounds played in this chat"
                        className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 text-[11px] font-extrabold"
                      >
                        <Sparkles className="w-3 h-3 text-amber-300" />
                        {vibeCompatibilityPct}% Sync
                      </span>
                    )}

                    {/* Save Vibe / Mutual Reconnect Pass Button (Human chats only) */}
                    {partner?.userId && !partner.isAi && !isPartnerBlocked && (
                      isMutualVibeWithPartner ? (
                        <span
                          className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/40"
                          title="Saved in your Vibes list for easy reconnecting"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span className="hidden sm:inline">Saved Vibe</span>
                        </span>
                      ) : currentVibeState?.requestedByPartner ? (
                        <button
                          type="button"
                          onClick={handleRequestSaveVibe}
                          className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white shadow-md shadow-pink-600/30 animate-pulse cursor-pointer"
                          title="Partner wants to save this Vibe connection!"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span className="hidden xs:inline">Accept</span>
                        </button>
                      ) : currentVibeState?.requestedByMe ? (
                        <span className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white/[0.06] text-neutral-400 border border-white/10">
                          <Heart className="w-3.5 h-3.5 text-pink-400" />
                          <span className="hidden sm:inline">Vibe Sent</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRequestSaveVibe}
                          className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-500/10 hover:bg-pink-500/20 text-pink-300 border border-pink-500/30 transition-all cursor-pointer active:scale-95"
                          title="Save this connection to reconnect anytime"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Save Vibe</span>
                        </button>
                      )
                    )}

                    {/* Block / Unblock Button (Direct Human Chat) */}
                    {chatMode === 'direct' && partner && !partner.isAi && (
                      iBlockedThem ? (
                        <button
                          onClick={() => requestUnblockUser(partner.userId, partner.nickname)}
                          className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 transition-all cursor-pointer active:scale-95"
                          title="Unblock User"
                        >
                          <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="hidden sm:inline">Unblock</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => requestBlockUser(partner.userId, partner.nickname)}
                          className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all cursor-pointer active:scale-95"
                          title="Block User"
                        >
                          <Ban className="w-3.5 h-3.5 text-red-400" />
                          <span className="hidden sm:inline">Block</span>
                        </button>
                      )
                    )}

                    {/* Live Voice Call Controls (unlocked once chat is unlocked for human partners) */}
                    {callStatus === 'IDLE' && !partner?.isAi && !isPartnerBlocked && partnerHasReplied && (
                      <button
                        onClick={handleRequestCall}
                        className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 transition-all cursor-pointer"
                        title="Request Voice Call"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Call</span>
                      </button>
                    )}

                    {callStatus === 'CALLING' && (
                      <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/50 p-1 px-2.5 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                        <span className="text-[11px] font-bold text-amber-200 hidden sm:inline">
                          Calling {callPartner?.nickname || partner?.nickname || 'Partner'}...
                        </span>
                        <span className="text-[11px] font-bold text-amber-200 sm:hidden">Calling...</span>
                        <button
                          type="button"
                          onClick={() => handleEndCall()}
                          title="Cancel Call Request"
                          className="px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-extrabold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {callStatus === 'INCOMING' && (
                      <div className="flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-400/60 p-1 px-2 rounded-xl animate-pulse">
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span className="text-[11px] font-bold text-emerald-200 hidden sm:inline">
                          {callPartner?.nickname || partner?.nickname || 'Partner'} calling
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAnswerCall(true)}
                          className="px-2 py-0.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-extrabold cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAnswerCall(false)}
                          className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-extrabold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {callStatus === 'CONNECTED' && (
                      <div className="flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-500/40 p-1 px-2.5 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                          Live {String(Math.floor(callSeconds / 60)).padStart(2, '0')}:{String(callSeconds % 60).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
                          className={`p-1 rounded-lg text-xs cursor-pointer ${isMuted ? 'bg-red-500/30 text-red-300' : 'bg-neutral-800 text-neutral-300'}`}
                        >
                          {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEndCall()}
                          title="End Call"
                          className="p-1 rounded-lg bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                        >
                          <PhoneOff className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}


                  </>
                )}

                {/* Random Mode Controls (Skip / Next / Cancel) */}
                {status === 'SEARCHING' ? (
                  <button
                    onClick={handleCancelSearch}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-all"
                  >
                    Cancel
                  </button>
                ) : status === 'DISCONNECTED' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRewindMatch}
                      title="Bring back your previous partner (costs 20 Sparks)"
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 cursor-pointer transition-all"
                    >
                      ⏪ Rewind (20✨)
                    </button>
                    <button
                      onClick={() => handleStartRandomChat(isSpeedMode)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white transition-all cursor-pointer"
                    >
                      Next Stranger
                    </button>
                  </div>
                ) : chatMode === 'random' ? (
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-600/20"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Next</span>
                  </button>
                ) : null}

                {/* Mobile Theme Toggle inside Active Chat Top Bar */}
                <button
                  type="button"
                  onClick={handleToggleTheme}
                  title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
                  className="lg:hidden p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 transition-all cursor-pointer shrink-0"
                >
                  {theme === 'light' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-300" />}
                </button>
              </div>
            </div>

            {/* Main Chat Stream Container */}
            <div className="flex-1 flex min-h-0 relative overflow-hidden">
              <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">

                {/* Speed Vibe Decision Banner when Timer Hits 0 or Partner Votes Keep (Phase 4) */}
                {status === 'MATCHED' && isSpeedMode && (speedSecondsLeft === 0 || speedVoteStatus === 'partner_kept') && (
                  <div className="px-4 py-2.5 bg-gradient-to-r from-amber-950/70 via-rose-950/70 to-indigo-950/70 border-b border-amber-400/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="text-xs font-bold text-amber-200 flex items-center gap-2">
                      <Timer className="w-4 h-4 text-amber-300" />
                      <span>
                        {speedVoteStatus === 'waiting'
                          ? `Waiting for ${partner?.nickname || 'partner'} to vote Keep Talking...`
                          : speedVoteStatus === 'partner_kept'
                          ? `💘 ${partner?.nickname || 'Partner'} wants to keep talking!`
                          : `⏱️ Time's up! Want to unlock unlimited chat & Save Vibe?`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {speedVoteStatus !== 'waiting' && (
                        <button
                          type="button"
                          onClick={() => handleSpeedVibeVote('keep')}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white text-xs font-extrabold cursor-pointer shadow-md"
                        >
                          💘 Keep & Save Vibe
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSpeedVibeVote('next')}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-200 text-xs font-bold cursor-pointer"
                      >
                        ⏭️ Next
                      </button>
                    </div>
                  </div>
                )}

                {/* Moderation Toast */}
                {moderationNotice && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-[#1e170a]/95 border border-amber-500/70 text-amber-200 text-xs sm:text-sm px-4 py-2.5 rounded-2xl backdrop-blur-md flex items-center gap-2.5 shadow-2xl shadow-amber-500/20 animate-in fade-in slide-in-from-top-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                    <span className="font-semibold">{moderationNotice}</span>
                  </div>
                )}

                {/* Messages List */}
                <div ref={messagesContainerRef} className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-6 space-y-3.5 sm:space-y-4">
                  
                  {/* Catchy & Modern Vibe Spark Bar (Only when chat has no messages yet) */}
                  {status === 'MATCHED' && partner && messages.filter((m) => !m.isSystem).length === 0 && (
                    <div className="max-w-md mx-auto my-3 sm:my-6 p-4 sm:p-5 rounded-3xl bg-gradient-to-b from-[#181a29]/90 to-[#10121c]/90 border border-indigo-500/25 shadow-2xl shadow-indigo-950/40 text-center relative overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                      
                      {/* Top Match & Spark Badge */}
                      <div className="flex items-center justify-center gap-2 mb-3">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold shadow-sm">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                          <span>Vibe Connected with {partner.nickname}</span>
                        </span>
                        {chatMode === 'direct' && !partnerHasReplied && (
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                            <Lock className="w-3 h-3" /> 2 Intro Messages
                          </span>
                        )}
                      </div>

                      {/* Catchy Crystal Game + Spark Icebreaker */}
                      <div className="mb-3.5 p-3 rounded-2xl bg-gradient-to-br from-cyan-400/12 via-indigo-500/12 to-violet-400/12 border border-cyan-300/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_8px_24px_rgba(56,189,248,0.12)] backdrop-blur-md">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-cyan-100 mb-1">
                          <Gamepad2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                          <span>Now play live games with {partner.nickname}!</span>
                        </div>
                        <p className="text-[11px] text-neutral-300/90 font-medium mb-2.5">
                          Play live side-by-side while chatting with your partner — 1 tap to start:
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {[
                            { label: 'Draw & Guess', icon: '🎨', action: () => handleLaunchGame('draw_guess', { rounds: 5 }) },
                            { label: 'Flip Card', icon: '🃏', action: () => handleLaunchGame('memory_flip', { rounds: 3 }) },
                            { label: 'Tic-Tac-Toe', icon: '❌⭕', action: () => handleLaunchGame('tic_tac_toe') },
                            { label: 'RPS', icon: '🪨📄✂️', action: () => handleLaunchGame('rps') },
                            { label: 'Vibe Sync', icon: '🔮', action: () => handleLaunchGame('vibe_sync', { category: 'all' }) }
                          ].map((g) => (
                            <button
                              key={g.label}
                              type="button"
                              onClick={g.action}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-cyan-400/20 border border-white/15 hover:border-cyan-300/50 text-[11px] font-bold text-white transition-all active:scale-95 cursor-pointer shadow-xs"
                            >
                              <span>{g.icon}</span>
                              <span>{g.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Quick Conversation Starters */}
                      <div className="grid grid-cols-2 max-w-xs mx-auto gap-2.5">
                        {/* 1. Wave Hello */}
                        <button
                          type="button"
                          onClick={() => handleSendStarter(`Hey ${partner.nickname}! 👋 Just dropping by to say hi!`)}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-[#1e2132]/80 hover:bg-indigo-600/20 border border-neutral-700/80 hover:border-indigo-500/40 text-neutral-200 hover:text-white transition-all active:scale-95 group shadow-sm cursor-pointer"
                        >
                          <span className="text-xl group-hover:scale-125 transition-transform">👋</span>
                          <span className="text-xs font-bold truncate">Wave Hello</span>
                        </button>

                        {/* 2. Roll a Hot Take */}
                        <button
                          type="button"
                          onClick={handleRollHotTake}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-[#1e2132]/80 hover:bg-amber-500/20 border border-neutral-700/80 hover:border-amber-500/40 text-neutral-200 hover:text-white transition-all active:scale-95 group shadow-sm cursor-pointer"
                        >
                          <span className="text-xl group-hover:rotate-12 transition-transform">🌶️</span>
                          <span className="text-xs font-bold truncate">Hot Take</span>
                        </button>
                      </div>

                      {/* Subtle Hint */}
                      <p className="text-[11px] text-neutral-500 mt-3.5 font-medium">
                        Or type your own message below ↓
                      </p>
                    </div>
                  )}

                  {/* Message Items */}
                  {messages.map((msg, idx) => {
                    if (msg.isSystem) {
                      return (
                        <div key={msg.id} className="text-center my-2">
                          <span
                            className={`inline-block text-[11px] font-medium px-3.5 py-1 rounded-full shadow-xs border ${
                              msg.isComplimentEvent
                                ? 'bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-amber-500/20 border-amber-400/50 text-amber-200 font-bold'
                                : 'text-neutral-300 bg-neutral-900/90 border-white/[0.08]'
                            }`}
                          >
                            {formatSystemMessage(msg.text)}
                          </span>
                        </div>
                      );
                    }

                    if (msg.isIcebreaker) {
                      return (
                        <div key={msg.id} className="p-3.5 my-2 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-neutral-900/80 to-purple-950/60 border border-indigo-500/30 text-center shadow-lg">
                          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-indigo-400 mb-1">
                            <Dices className="w-4 h-4 text-indigo-400" />
                            <span>{msg.rolledBy || 'Icebreaker'}</span>
                          </div>
                          <p className="text-sm font-semibold text-white">"{msg.text}"</p>
                        </div>
                      );
                    }

                    if (msg.isGame) {
                      return (
                        <GameMessageCard
                          key={msg.id}
                          msg={msg}
                          myUserId={profile.userId}
                          partnerUserId={partner?.userId}
                          partnerNickname={partner?.nickname}
                          socket={socket}
                          chatMode={chatMode}
                          onLaunchGame={handleLaunchGame}
                          onOpenSkribblArena={(msgId) => setActiveSkribblMsgId(msgId)}
                          onOpenGameArena={(msgId) => setActiveSkribblMsgId(msgId)}
                        />
                      );
                    }

                    const isMe = msg.senderUserId 
                      ? msg.senderUserId === profile.userId 
                      : msg.senderId === socket?.id;

                    // Has the other person sent a reply after this message?
                    const hasPartnerRepliedAfter = messages.slice(idx + 1).some((m) => {
                      const isPartnerMsg = m.senderUserId 
                        ? m.senderUserId !== profile.userId 
                        : m.senderId !== socket?.id;
                      return isPartnerMsg && !m.isSystem;
                    });

                    // Sent messages can only be edited before the other person replies!
                    const canEdit = isMe && !msg.isVoiceNote && !msg.isIcebreaker && !msg.isSystem && !hasPartnerRepliedAfter;

                    // Voice Note Card
                    if (msg.isVoiceNote) {
                      const isPlaying = playingVoiceId === msg.id;
                      return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          {!isMe && (
                            <div className="text-[11px] font-semibold text-neutral-400 mb-0.5 px-1">
                              {partner?.nickname || 'Stranger'}
                            </div>
                          )}
                          <div
                            className={`flex flex-col gap-1 px-4 py-2.5 rounded-2xl border ${
                              isMe
                                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-tr-none border-indigo-500/50 shadow-md'
                                : 'bg-[#1b1e2a] text-neutral-100 rounded-tl-none border-neutral-800/80'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => togglePlayVoiceNote(msg.id, msg.audioData)}
                                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                                  isPlaying 
                                    ? 'bg-white text-indigo-600 shadow-md scale-105' 
                                    : 'bg-indigo-500/30 hover:bg-indigo-500/50 text-white'
                                }`}
                              >
                                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                              </button>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold">Voice Note</span>
                                <span className="text-[10px] opacity-75">{msg.duration}s</span>
                              </div>
                            </div>
                            <div className={`flex items-center justify-end gap-1.5 -mb-0.5 select-none text-[10px] ${isMe ? 'text-white/80' : 'text-neutral-500'}`}>
                              <span className="opacity-80">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {isMe && (
                                <span title={msg.read ? "Read" : "Sent"} className="inline-flex items-center ml-0.5">
                                  {msg.read ? (
                                    <CheckCheck className="w-3.5 h-3.5 text-[#38bdf8] stroke-[2.5] drop-shadow-[0_0_4px_rgba(56,189,248,0.5)]" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Regular Text Message Bubble with Hover Edit Option
                    return (
                      <div key={msg.id} className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}>
                        {!isMe && (
                          <div className="text-[11px] font-semibold text-neutral-400 mb-0.5 px-1">
                            {partner?.nickname || 'Stranger'}
                          </div>
                        )}

                        <div className={`flex items-center gap-1.5 max-w-[85%] sm:max-w-[70%] ${isMe ? 'flex-row' : ''}`}>
                          {/* Hover Edit Action Button (Only editable before partner replies) */}
                          {canEdit && editingMessageId !== msg.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMessageId(msg.id);
                                setEditingText(msg.text);
                              }}
                              title="Edit message"
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-neutral-400 hover:text-white shrink-0 cursor-pointer shadow-sm active:scale-95"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Message Bubble or Inline Editor */}
                          {canEdit && editingMessageId === msg.id ? (
                            <div className="w-full min-w-[220px] sm:min-w-[280px] bg-[#1e2238] border border-indigo-500/60 rounded-2xl p-2.5 shadow-xl space-y-2">
                              <textarea
                                value={editingText}
                                onChange={(e) => setEditingText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSaveMessageEdit(msg.id);
                                  } else if (e.key === 'Escape') {
                                    setEditingMessageId(null);
                                    setEditingText('');
                                  }
                                }}
                                rows={Math.min(4, Math.max(1, (editingText || '').split('\n').length))}
                                className="w-full bg-[#121422] text-white text-sm rounded-xl p-2.5 border border-white/10 focus:outline-none focus:border-indigo-500 resize-none font-medium leading-relaxed"
                                autoFocus
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessageId(null);
                                    setEditingText('');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveMessageEdit(msg.id)}
                                  className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Save</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div
                              className={`w-full px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                isMe
                                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-tr-none shadow-md shadow-indigo-600/10'
                                  : 'bg-[#181a26] text-neutral-100 rounded-tl-none border border-neutral-800/80'
                              }`}
                            >
                              <div className="break-words font-normal">{msg.text}</div>
                              <div className={`flex items-center justify-end gap-1.5 mt-1 -mb-0.5 select-none text-[10px] ${isMe ? 'text-white/80' : 'text-neutral-500'}`}>
                                {msg.isEdited && <span className="italic opacity-80">• edited</span>}
                                <span className="opacity-80">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                {isMe && (
                                  <span title={msg.read ? "Read" : "Sent"} className="inline-flex items-center ml-0.5">
                                    {msg.read ? (
                                      <CheckCheck className="w-3.5 h-3.5 text-[#38bdf8] stroke-[2.5] drop-shadow-[0_0_4px_rgba(56,189,248,0.5)]" />
                                    ) : (
                                      <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Emoji Reactions Display + Quick Reaction Bar */}
                        {editingMessageId !== msg.id && (
                          <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            {Object.entries(msg.reactions || {}).map(([emoji, users]) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => handleReactMessage(msg.id, emoji)}
                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                                  users.includes(profile.userId)
                                    ? 'bg-indigo-500/30 border-indigo-400 text-white'
                                    : 'bg-white/[0.06] border-white/10 text-neutral-300'
                                }`}
                              >
                                {emoji} {users.length}
                              </button>
                            ))}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                              {['❤️', '😂', '🔥', '👀'].map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => handleReactMessage(msg.id, emoji)}
                                  className="w-5 h-5 rounded-full bg-[#181b2a] hover:bg-white/15 border border-white/10 text-[11px] flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {partnerTyping && (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[#1a1d2e] border border-white/[0.08] text-xs text-neutral-300 w-fit shadow-md my-1 animate-in fade-in slide-in-from-bottom-2">
                      <span className="font-semibold text-emerald-400">{partner?.nickname || 'Stranger'}</span>
                      <span className="text-neutral-400">is typing</span>
                      <TypingDots color="bg-emerald-400" size="w-1.5 h-1.5" />
                    </div>
                  )}

                  {/* Post-Chat or 6+ Message Compliment / Vibe Badge Bar (Phase 4) */}
                  {partner?.userId && !complimentDoneMap[partner.userId] && (status === 'DISCONNECTED' || nonSystemCount >= 6) && (
                    <div className="max-w-md mx-auto my-2 p-3 rounded-2xl bg-[#131523]/90 border border-amber-500/25 text-center">
                      <div className="text-[11px] font-bold text-amber-300 flex items-center justify-center gap-1.5 mb-2">
                        <Award className="w-3.5 h-3.5" />
                        <span>Leave a Vibe Compliment for {partner.nickname}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {BADGE_OPTIONS.map((b) => {
                          const already = (givenBadgesMap[partner.userId] || []).includes(b.id);
                          return (
                            <button
                              key={b.id}
                              type="button"
                              disabled={already}
                              onClick={() => handleGiveBadge(partner.userId, b.id)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                                already
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 cursor-default'
                                  : 'bg-[#1a1d2e] hover:bg-amber-500/20 border-white/10 hover:border-amber-400/50 text-neutral-200 cursor-pointer active:scale-95'
                              }`}
                            >
                              {b.icon} {b.label} {already ? '✓' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Walking character animation upon mutual connection (disappears when chatting starts) */}
                {walkerState && (
                  <ConnectionWalker partner={walkerState} onDone={() => setWalkerState(null)} />
                )}

                {/* Floating Bottom Input Dock */}
                <div className="p-2.5 sm:p-4 bg-[#0d0f17] border-t border-neutral-800/80 shrink-0">
                  {theyBlockedMe ? (
                    /* User A was blocked by User B - Immediately block chat panel! */
                    <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-300">
                      <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center shrink-0">
                        <Ban className="w-5 h-5 text-red-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-sm block text-red-200">Chat Blocked</span>
                        <span className="text-xs text-red-300/80">
                          You have been blocked by {partner?.nickname || 'this user'}. You cannot send messages in this conversation.
                        </span>
                      </div>
                    </div>
                  ) : iBlockedThem ? (
                    /* Current user blocked partner */
                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#141622] border border-red-500/30 text-neutral-300">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Ban className="w-4 h-4 text-red-400 shrink-0" />
                        <span className="text-xs truncate">
                          You have blocked <strong>{partner?.nickname || 'this user'}</strong>.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestUnblockUser(partner?.userId, partner?.nickname)}
                        className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors shadow-sm cursor-pointer active:scale-95 shrink-0"
                      >
                        Unblock
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* If direct chat and limit is reached, show non-blocking gentle status */}
                      {chatMode === 'direct' && isChatLockedByLimit ? (
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-1.5 sm:px-2 pb-2 text-[11px]">
                          <span className="flex items-center gap-1 text-amber-400 font-semibold">
                            <Lock className="w-3 h-3 shrink-0" />
                            Intro limit reached (2/2 sent)
                          </span>
                          <span className="text-amber-300/80 font-medium">
                            Waiting for {partner?.nickname || 'them'} to reply to unlock full chat
                          </span>
                        </div>
                      ) : chatMode === 'direct' && !partnerHasReplied ? (
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-1.5 sm:px-2 pb-2 text-[11px]">
                          <span className="flex items-center gap-1 text-amber-400 font-semibold">
                            <Lock className="w-3 h-3 shrink-0" />
                            Intro limitation: {remainingMessagesBeforeLock} of 2 message(s) remaining
                          </span>
                          <span className="text-neutral-500 font-medium">
                            Full chat unlocks once {partner?.nickname || 'they'} reply
                          </span>
                        </div>
                      ) : null}

                      {/* If direct chat and partner HAS replied, show unlocked pill briefly */}
                      {chatMode === 'direct' && partnerHasReplied && mySentMessagesCount <= 3 && (
                        <div className="flex items-center gap-1.5 px-2 pb-2 text-[11px] text-emerald-400 font-semibold">
                          <Unlock className="w-3 h-3" />
                          <span>Conversation unlocked! You can now send unlimited messages.</span>
                        </div>
                      )}

                      {/* Upgraded Categorized Emoji Popover Drawer */}
                      {showEmojiPicker && (
                        <div className="mb-2 bg-[#141622] border border-neutral-700/80 rounded-2xl p-2.5 shadow-2xl backdrop-blur-md transition-all animate-in fade-in slide-in-from-bottom-2 duration-150">
                          {/* Category Header & Close Button */}
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.08] gap-1 overflow-x-auto no-scrollbar">
                            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                              {EMOJI_CATEGORIES.map((cat) => {
                                const isActive = selectedEmojiCategory === cat.id;
                                return (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setSelectedEmojiCategory(cat.id)}
                                    className={`px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all shrink-0 select-none ${
                                      isActive
                                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                                        : 'text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent'
                                    }`}
                                  >
                                    <span>{cat.icon}</span>
                                    <span>{cat.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowEmojiPicker(false)}
                              className="p-1 text-neutral-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1 shrink-0"
                              title="Close Emojis"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Emoji Grid */}
                          <div className="max-h-48 overflow-y-auto pr-1 grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-1.5">
                            {(
                              EMOJI_CATEGORIES.find((cat) => cat.id === selectedEmojiCategory)?.emojis ||
                              EMOJI_CATEGORIES[0].emojis
                            ).map((emoji, idx) => (
                              <button
                                key={`${emoji}-${idx}`}
                                type="button"
                                onClick={() => {
                                  setInputText((prev) => prev + emoji);
                                }}
                                className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-xl transition-transform hover:scale-125 active:scale-95 select-none"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Phase 2 Interactive Games & Vibe Sync Drawer */}
                      <GameLauncherDrawer
                        isOpen={showGameDrawer}
                        onClose={() => setShowGameDrawer(false)}
                        onLaunchGame={handleLaunchGame}
                        onRollIcebreaker={handleRollIcebreaker}
                      />

                      {/* Floating Input Dock */}
                      <form onSubmit={handleSendMessage} className="flex items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={handleRollIcebreaker}
                          disabled={status !== 'MATCHED'}
                          className="hidden sm:flex p-3 rounded-2xl bg-[#181a26] hover:bg-neutral-800 text-amber-400 border border-neutral-700/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer"
                          title="Roll Icebreaker"
                        >
                          <Dices className="w-4 h-4" />
                        </button>

                          <div className="relative shrink-0">
                            {status === 'MATCHED' &&
                              partner?.userId &&
                              !showGameDrawer &&
                              !showEmojiPicker &&
                              !activeSkribblMsgId &&
                              !isChatLockedByLimit &&
                              messages.filter((m) => !m.isSystem).length > 0 &&
                              !dismissedGamesNudgeMap[partner.userId] && (
                                <div className="absolute bottom-full left-0 mb-2.5 z-20 flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl bg-gradient-to-r from-[#132238]/95 via-[#181f3a]/95 to-[#1f1938]/95 border border-cyan-300/45 text-[11px] font-bold text-cyan-100 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_20px_rgba(14,165,233,0.22)] backdrop-blur-md whitespace-nowrap animate-in fade-in slide-in-from-bottom-1 duration-200">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setShowGameDrawer(true);
                                      setShowEmojiPicker(false);
                                      setDismissedGamesNudgeMap((prev) => ({ ...prev, [partner.userId]: true }));
                                    }}
                                    className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer max-w-[260px] sm:max-w-sm"
                                  >
                                    <span className="shrink-0">🎮</span>
                                    <span className="truncate">Play games while chatting with {partner.nickname}!</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDismissedGamesNudgeMap((prev) => ({ ...prev, [partner.userId]: true }))
                                    }
                                    className="p-0.5 rounded-md text-cyan-200/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                    title="Dismiss"
                                    aria-label="Dismiss games suggestion"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                  <span className="w-2.5 h-2.5 rotate-45 bg-[#152038] border-r border-b border-cyan-300/45 absolute -bottom-[6px] left-4 pointer-events-none" />
                                </div>
                              )}

                            <button
                              type="button"
                              onClick={() => {
                                setShowGameDrawer(!showGameDrawer);
                                setShowEmojiPicker(false);
                                if (partner?.userId) {
                                  setDismissedGamesNudgeMap((prev) => ({ ...prev, [partner.userId]: true }));
                                }
                              }}
                              disabled={status !== 'MATCHED'}
                              className={`shimmer-badge flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2.5 sm:py-3 rounded-2xl border font-bold text-xs backdrop-blur-md disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer active:scale-95 ${
                                status === 'MATCHED'
                                  ? showGameDrawer
                                    ? 'bg-gradient-to-br from-cyan-400/30 via-indigo-500/30 to-violet-400/30 border-cyan-200/70 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_0_18px_rgba(56,189,248,0.3)]'
                                    : 'bg-gradient-to-br from-cyan-400/18 via-indigo-500/18 to-violet-400/18 hover:from-cyan-400/28 hover:via-indigo-500/28 hover:to-violet-400/28 border-cyan-300/50 hover:border-cyan-200/75 text-cyan-100 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_4px_16px_rgba(56,189,248,0.2)]'
                                  : 'bg-[#181a26] border-neutral-700/80 text-neutral-500'
                              }`}
                              title="Play Vibe Games (Draw & Guess, Flip Card, Tic-Tac-Toe, RPS, Vibe Sync)"
                            >
                              <Gamepad2 className="w-4 h-4 text-cyan-300 shrink-0 drop-shadow-[0_0_6px_rgba(103,232,249,0.45)]" />
                              <span className="hidden sm:inline tracking-wide">Games</span>
                            </button>
                          </div>

                          <input
                            type="text"
                            value={inputText}
                            onChange={handleInputChange}
                            disabled={status !== 'MATCHED'}
                            placeholder={
                              status === 'MATCHED'
                                ? `Message ${partner?.nickname || ''}...`
                                : 'Select someone to chat...'
                            }
                            className="min-w-0 flex-1 bg-[#181a26] text-white placeholder-neutral-500 text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-neutral-700/80 focus:outline-none focus:border-indigo-500 transition-all disabled:opacity-50"
                          />

                          <button
                            type="button"
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            disabled={status !== 'MATCHED'}
                            className="p-2.5 sm:p-3 rounded-2xl bg-[#181a26] hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-700/80 disabled:opacity-40 transition-all shrink-0 cursor-pointer"
                            title="Quick Emojis"
                          >
                            <Smile className="w-4 h-4" />
                          </button>

                          <button
                            type="submit"
                            disabled={!inputText.trim() || status !== 'MATCHED'}
                            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 hover:from-indigo-500 hover:to-violet-400 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 cursor-pointer"
                          >
                            <Send className="w-4 h-4 fill-current ml-0.5" />
                          </button>
                        </form>
                    </>
                  )}
                </div>
              </div>

              {/* Chat ends */}
            </div>
          </div>
        )}
      </main>

      {/* ============================================================== */}
      {/* 4. REAL-TIME NOTIFICATION POPUP (Simple Name + Message)       */}
      {/* ============================================================== */}
      {notificationToast && (
        <div
          onClick={() => {
            handleStartDirectChat(notificationToast.senderUserId);
          }}
          className="fixed top-4 right-4 z-50 bg-[#12141f]/90 backdrop-blur-md border border-white/10 text-white rounded-xl px-3.5 py-2 shadow-lg cursor-pointer hover:border-white/25 transition-all max-w-xs"
        >
          <p className="text-xs font-semibold text-indigo-300 truncate">
            {notificationToast.senderNickname}
          </p>
          <p className="text-xs text-neutral-200 truncate mt-0.5">
            {notificationToast.text}
          </p>
        </div>
      )}



      {/* ============================================================== */}
      {/* 4B. INCOMING GAME INVITE POPUP + KBC ACCEPT ALERT              */}
      {/* ============================================================== */}
      {/* Global Floating Incoming Voice Call Prompt (visible on any tab/view!) */}
      {callStatus === 'INCOMING' && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-sm bg-gradient-to-br from-[#0e261f]/95 via-[#131828]/95 to-[#171226]/95 border-2 border-emerald-400 rounded-2xl p-4 shadow-[0_0_40px_rgba(16,185,129,0.45)] backdrop-blur-xl animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0 animate-pulse">
              <PhoneCall className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                Incoming Voice Call
              </div>
              <div className="text-sm font-black text-white truncate">
                {callPartner?.nickname || partner?.nickname || 'Stranger'}
              </div>
              <div className="text-[11px] text-neutral-300">
                Accept to talk live (peer-to-peer mic)
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              type="button"
              onClick={() => handleAnswerCall(false)}
              className="py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>Decline</span>
            </button>
            <button
              type="button"
              onClick={() => handleAnswerCall(true)}
              className="py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg cursor-pointer transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Accept Call</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Call HUD when Calling / Connected while inside Games, Lounges, or Directory */}
      {(callStatus === 'CALLING' || callStatus === 'CONNECTED') &&
        (chatViewMode !== 'chat' || status !== 'MATCHED' || !!activeSkribblMsgId) && (
          <div className="fixed bottom-4 right-4 z-50 bg-[#111926]/95 border border-emerald-400/50 rounded-2xl px-3.5 py-2.5 shadow-2xl backdrop-blur-xl flex items-center gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full ${callStatus === 'CONNECTED' ? 'bg-emerald-400 animate-ping' : 'bg-amber-400 animate-pulse'}`} />
            <div className="text-xs font-bold text-white">
              {callStatus === 'CONNECTED'
                ? `${callPartner?.nickname || 'Live'} · ${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(callSeconds % 60).padStart(2, '0')}`
                : `Calling ${callPartner?.nickname || 'Partner'}...`}
            </div>
            {callStatus === 'CONNECTED' && (
              <button
                type="button"
                onClick={handleToggleMute}
                className={`p-1.5 rounded-lg cursor-pointer ${isMuted ? 'bg-red-500/30 text-red-200' : 'bg-white/10 text-neutral-200'}`}
              >
                {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleEndCall()}
              className="p-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white cursor-pointer"
            >
              <PhoneOff className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      {incomingGameInvite && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto z-50 sm:w-80 bg-[#17192a]/95 backdrop-blur-xl border-2 border-amber-400/70 text-white rounded-2xl p-4 shadow-[0_0_30px_rgba(251,191,36,0.28)] animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-amber-300 mb-1.5">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Game Challenge Request</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-white leading-snug">
            {incomingGameInvite.gameIcon}{' '}
            <span className="text-amber-300">{incomingGameInvite.fromNickname || 'Partner'}</span> requested you to play{' '}
            <span className="text-indigo-300">{incomingGameInvite.gameLabel}</span>!
          </p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                socket?.emit('respond_game_invite', {
                  chatMode: incomingGameInvite.chatMode || 'direct',
                  targetUserId: incomingGameInvite.fromUserId,
                  messageId: incomingGameInvite.messageId,
                  decision: 'reject'
                });
                setIncomingGameInvite(null);
              }}
              className="py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs cursor-pointer transition-all"
            >
              ✕ Reject
            </button>
            <button
              type="button"
              onClick={() => {
                const inv = incomingGameInvite;
                socket?.emit('respond_game_invite', {
                  chatMode: inv.chatMode || 'direct',
                  targetUserId: inv.fromUserId,
                  messageId: inv.messageId,
                  decision: 'accept'
                });
                if (inv.chatMode === 'direct' && inv.fromUserId) {
                  handleStartDirectChat(inv.fromUserId);
                } else {
                  setMobileView('chat');
                }
                setIncomingGameInvite(null);
              }}
              className="py-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-black font-extrabold text-xs shadow-lg cursor-pointer transition-all"
            >
              ✓ Accept
            </button>
          </div>
        </div>
      )}

      {gameAcceptedNotice && (
        <div
          onClick={() => {
            if (gameAcceptedNotice.chatMode === 'direct' && gameAcceptedNotice.accepterUserId) {
              handleStartDirectChat(gameAcceptedNotice.accepterUserId);
            }
            if (gameAcceptedNotice.messageId) {
              setActiveSkribblMsgId(gameAcceptedNotice.messageId);
            }
            setGameAcceptedNotice(null);
          }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-[#241b08]/95 via-[#1c1a10]/95 to-[#241b08]/95 border-2 border-amber-400 text-amber-100 rounded-2xl px-4 py-3 shadow-[0_0_32px_rgba(251,191,36,0.4)] backdrop-blur-xl flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-all max-w-[92vw] sm:max-w-md animate-in fade-in slide-in-from-top-2"
        >
          <span className="text-xl shrink-0">{gameAcceptedNotice.gameIcon || '🎮'}</span>
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-black text-amber-300 truncate">
              {gameAcceptedNotice.accepterNickname || 'Partner'} accepted {gameAcceptedNotice.gameLabel}!
            </div>
            <div className="text-[11px] text-neutral-200 truncate">
              You can start the game now — click to open chat!
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setGameAcceptedNotice(null);
            }}
            className="p-1 rounded-lg text-neutral-400 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. HAPPY CRACKERS COMPLIMENT CELEBRATION + SENT NOTICE         */}
      {/* ============================================================== */}
      {badgeSentNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-950/95 border border-emerald-400/50 text-emerald-100 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in slide-in-from-top-2 max-w-[92vw]">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="truncate">{badgeSentNotice}</span>
        </div>
      )}

      {badgeCelebration && (
        <div key={badgeCelebration.id} className="fixed inset-0 z-50 pointer-events-none flex items-start justify-center pt-14 sm:pt-16 px-3 overflow-hidden">
          {/* Bursting Firecrackers & Confetti Ribbons */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { tx: '-140px', ty: '-120px', rot: '-210deg', c: '#fbbf24', left: '28%', top: '28%', e: '🎆' },
              { tx: '130px', ty: '-140px', rot: '220deg', c: '#f43f5e', left: '28%', top: '28%', e: '✨' },
              { tx: '-110px', ty: '110px', rot: '-160deg', c: '#38bdf8', left: '28%', top: '28%', e: '🎉' },
              { tx: '95px', ty: '95px', rot: '140deg', c: '#34d399', left: '28%', top: '28%', e: '⭐' },
              { tx: '0px', ty: '-160px', rot: '180deg', c: '#a78bfa', left: '50%', top: '22%', e: '🎇' },
              { tx: '-170px', ty: '-40px', rot: '-240deg', c: '#f472b6', left: '50%', top: '22%', e: '🎊' },
              { tx: '170px', ty: '-50px', rot: '240deg', c: '#fbbf24', left: '50%', top: '22%', e: '💥' },
              { tx: '-90px', ty: '135px', rot: '-180deg', c: '#22d3ee', left: '50%', top: '22%', e: '✨' },
              { tx: '115px', ty: '125px', rot: '190deg', c: '#fb7185', left: '50%', top: '22%', e: '🎆' },
              { tx: '-130px', ty: '-130px', rot: '-200deg', c: '#34d399', left: '72%', top: '28%', e: '🎉' },
              { tx: '145px', ty: '-110px', rot: '215deg', c: '#60a5fa', left: '72%', top: '28%', e: '🎇' },
              { tx: '-100px', ty: '115px', rot: '-140deg', c: '#fbbf24', left: '72%', top: '28%', e: '✨' },
              { tx: '125px', ty: '100px', rot: '165deg', c: '#c084fc', left: '72%', top: '28%', e: '⭐' }
            ].map((p, idx) => (
              <span
                key={`burst-${idx}`}
                className="absolute text-lg sm:text-2xl animate-cracker-burst select-none drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]"
                style={{
                  left: p.left,
                  top: p.top,
                  color: p.c,
                  '--tx': p.tx,
                  '--ty': p.ty,
                  '--rot': p.rot
                }}
              >
                {p.e}
              </span>
            ))}

            {[10, 18, 27, 36, 45, 55, 64, 73, 82, 90].map((leftPct, idx) => (
              <span
                key={`rain-${idx}`}
                className="absolute top-0 w-2 h-4 rounded-sm animate-confetti-rain"
                style={{
                  left: `${leftPct}%`,
                  animationDelay: `${(idx % 5) * 0.14}s`,
                  backgroundColor: ['#fbbf24', '#f43f5e', '#38bdf8', '#34d399', '#a78bfa'][idx % 5]
                }}
              />
            ))}
          </div>

          {/* Celebratory Compliment Banner */}
          <div className="pointer-events-auto relative max-w-md w-full bg-gradient-to-br from-[#1d1630]/95 via-[#18192c]/95 to-[#221628]/95 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-5 shadow-[0_0_40px_rgba(251,191,36,0.35)] backdrop-blur-xl text-center animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setBadgeCelebration(null)}
              className="absolute top-3 right-3 text-neutral-400 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[11px] font-black uppercase tracking-wider mb-2">
              <span>🎆🎉 Vibe Compliment Unlocked! 🎇</span>
            </div>

            <div className="text-3xl sm:text-4xl my-1 animate-bounce">
              {badgeCelebration.badgeIcon}
            </div>

            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              Yeah! You got the{' '}
              <span className="bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                "{badgeCelebration.badgeLabel}"
              </span>{' '}
              compliment!
            </h3>
            <p className="text-xs text-neutral-300 mt-1.5">
              Sent by <strong className="text-white">{badgeCelebration.fromNickname}</strong> •{' '}
              <span className="text-amber-300 font-bold">+25 ✨ Sparks</span>
            </p>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MY PROFILE MODAL                                               */}
      {/* ============================================================== */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#141622] border border-neutral-800 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1 rounded-xl hover:bg-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <UserAvatar gender={profile.gender} size="2xl" isOnline={true} auraStyle={dailyVibe.auraStyle} />
                <span className="absolute bottom-0 right-0 px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[10px] shadow">
                  Online
                </span>
              </div>

              <h3 className="text-lg font-black text-white">Your Profile</h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                {profile.gender === 'female' ? '♀ Woman' : '♂ Man'} • {profile.age} years old
              </p>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Nickname</label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  maxLength={20}
                  className="w-full bg-[#1a1c28] border border-neutral-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 font-semibold"
                  placeholder="Enter nickname..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Country</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                    <CountryFlag countryCode={editCountryCode} size="sm" />
                  </div>
                  <select
                    value={editCountryCode}
                    onChange={(e) => setEditCountryCode(e.target.value)}
                    className="w-full bg-[#1a1c28] border border-neutral-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                  >
                    {COUNTRIES_LIST.filter(c => c.code !== 'ALL').map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#191b26] border border-neutral-800 text-xs text-neutral-300 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Gender</span>
                  <span className="font-bold capitalize text-white">{profile.gender === 'female' ? '👩 Female' : '👨 Male'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Age</span>
                  <span className="font-bold text-white">{profile.age} years old</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Country</span>
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <CountryFlag country={profile.country} countryCode={profile.countryCode} size="xs" />
                    <span>{profile.country || 'India'}</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Status</span>
                  <span className="font-bold text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Online on ChatNPlay
                  </span>
                </div>
                {vibePass && (
                  <div className="flex justify-between items-center pt-1.5 border-t border-white/[0.06]">
                    <span className="text-neutral-500">Vibe Pass</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(vibePass);
                        setVibePassCopied(true);
                        setTimeout(() => setVibePassCopied(false), 2000);
                      }}
                      className="font-mono font-bold text-pink-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <span>{vibePass}</span>
                      <Copy className="w-3 h-3" />
                      {vibePassCopied && <span className="text-[10px] text-emerald-400">Copied!</span>}
                    </button>
                  </div>
                )}
              </div>

              {/* Ambient Radio 5-Tone Picker */}
              <div className="p-3 rounded-2xl bg-[#191b26] border border-indigo-500/25 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-indigo-300 flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5" /> Ambient Soundscapes (5 Tones)
                  </span>
                  {ambientMode !== 'off' && (
                    <button
                      type="button"
                      onClick={() => handleSelectAmbient('off')}
                      className="text-[10px] font-bold text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Turn Off
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {AMBIENT_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectAmbient(ambientMode === m.id ? 'off' : m.id)}
                      title={m.subtitle}
                      className={`py-2 px-1 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                        ambientMode === m.id
                          ? 'bg-indigo-500/25 border-indigo-400 text-white shadow-sm'
                          : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-neutral-300'
                      }`}
                    >
                      <span className="text-sm">{m.icon}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Phase 9: Sparks Wallet, Cosmic Aura Rings & Spotlight Boost */}
              <div className="p-3 rounded-2xl bg-[#191b26] border border-amber-500/25 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-300">
                    ✨ {dailyVibe.sparks} Sparks • 🔥 Day {dailyVibe.streakDays}
                  </span>
                  <button
                    type="button"
                    onClick={handleActivateBoost}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                  >
                    {dailyVibe.boostUntil > Date.now() ? '⚡ Boost Active' : '⚡ Spotlight (40✨)'}
                  </button>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
                    Cosmic Aura Ring (30✨ unlock)
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'default', label: 'Clean' },
                      { id: 'gold', label: 'Gold' },
                      { id: 'neon', label: 'Neon' },
                      { id: 'rose', label: 'Rose' }
                    ].map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => handleSetAura(a.id)}
                        className={`py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                          dailyVibe.auraStyle === a.id
                            ? 'bg-indigo-600/35 border-indigo-400 text-white'
                            : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/10 text-neutral-300'
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {profile.topics && profile.topics.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-neutral-400 block mb-1.5">Selected Topics</span>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.topics.map((t) => (
                      <span key={t} className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const newNick = editNickname.trim() || profile.nickname;
                  const selectedC = COUNTRIES_LIST.find((c) => c.code === editCountryCode) || { name: 'India', flag: '🇮🇳', code: 'IN' };
                  const updated = {
                    ...profile,
                    nickname: newNick,
                    country: selectedC.name,
                    countryCode: selectedC.code,
                    countryFlag: selectedC.flag
                  };
                  setProfile(updated);
                  sessionStorage.setItem('vibechat_profile', JSON.stringify(updated));
                  localStorage.setItem('vibechat_profile_pref', JSON.stringify({
                    nickname: newNick,
                    age: profile.age,
                    gender: profile.gender,
                    country: selectedC.name,
                    countryCode: selectedC.code,
                    countryFlag: selectedC.flag,
                    topics: profile.topics
                  }));
                  if (socket) {
                    socket.emit('register_user', updated);
                  }
                  setShowProfileModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-md shadow-indigo-600/30 transition-all active:scale-95"
              >
                Save Profile
              </button>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs transition-colors"
              >
                Close
              </button>
            </div>

            {/* Mobile Quick Utilities (Soundscape, SFX, Safety & Exit) */}
            <div className="lg:hidden mt-4 pt-3.5 border-t border-white/[0.08] grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={handleCycleAmbient}
                className={`py-2 px-1 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1 cursor-pointer ${
                  ambientMode !== 'off'
                    ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300'
                    : 'bg-white/[0.04] border-white/[0.08] text-neutral-300'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>{ambientMode === 'off' ? 'Ambient' : ambientMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="py-2 px-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-neutral-300 text-[10px] font-bold flex flex-col items-center gap-1 cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-neutral-500" />}
                <span>{soundEnabled ? 'SFX On' : 'Muted'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  setShowSafetyModal(true);
                }}
                className="py-2 px-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-neutral-300 text-[10px] font-bold flex flex-col items-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Safety</span>
              </button>
              <a
                href="/"
                className="py-2 px-1 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[10px] font-bold flex flex-col items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PARTNER PROFILE & SAFETY / BLOCK MODAL                         */}
      {/* ============================================================== */}
      {showPartnerProfileModal && partner && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#141622] border border-neutral-800 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowPartnerProfileModal(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1 rounded-xl hover:bg-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <UserAvatar gender={partner.gender} size="2xl" isOnline={partner.isOnline !== false} auraStyle={partner.auraStyle} />
                <span
                  className={`absolute bottom-0 right-0 px-2 py-0.5 rounded-full text-white font-bold text-[10px] shadow ${
                    partner.isOnline !== false ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                >
                  {partner.isOnline !== false ? 'Online' : 'Offline'}
                </span>
              </div>

              <h3 className="text-xl font-black text-white flex items-center justify-center gap-1.5">
                <span>{partner.nickname}</span>
                <CountryFlag country={partner.country} countryCode={partner.countryCode} size="sm" />
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                {partner.gender === 'female' ? '♀ Woman' : '♂ Man'} • {partner.age} years old • {partner.country || 'India'}
              </p>

              {/* Status Badge */}
              <div className="mt-2.5">
                {isPartnerBlocked ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-bold">
                    <Ban className="w-3.5 h-3.5" /> Conversation Blocked
                  </span>
                ) : partnerHasReplied ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                    <Unlock className="w-3.5 h-3.5" /> Full Chat Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold">
                    <Lock className="w-3.5 h-3.5" /> Intro Limitation ({remainingMessagesBeforeLock}/2 left)
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {/* Profile Details */}
              <div className="p-3.5 rounded-2xl bg-[#191b26] border border-neutral-800 text-xs text-neutral-300 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">Gender</span>
                  <span className="font-bold text-white capitalize">
                    {partner.gender === 'female' ? '👩 Female' : '👨 Male'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">Age</span>
                  <span className="font-bold text-white">{partner.age} years old</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">Country</span>
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <CountryFlag country={partner.country} countryCode={partner.countryCode} size="xs" />
                    <span>{partner.country || 'India'}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500 font-medium">2-Message Rule</span>
                  <span className={`font-bold ${partnerHasReplied ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {partnerHasReplied ? 'Unlocked (Replied)' : 'Active (Max 2 intro)'}
                  </span>
                </div>
              </div>

              {/* Partner 6s Voice Bio + Compliment Badges (Phase 4 & 5) */}
              {partner.voiceIntro?.audioData && (
                <button
                  type="button"
                  onClick={() => handleToggleVoiceIntroPlay(partner.userId, partner.voiceIntro.audioData)}
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {playingIntroUserId === partner.userId ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>Play {partner.nickname}'s {partner.voiceIntro.duration || 5}s Voice Bio</span>
                </button>
              )}

              <div className="p-3 rounded-2xl bg-[#191b26] border border-amber-500/25">
                <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                  <Award className="w-3.5 h-3.5" /> Compliment {partner.nickname}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BADGE_OPTIONS.map((b) => {
                    const already = (givenBadgesMap[partner.userId] || []).includes(b.id);
                    const count = partner.badges?.[b.id] || 0;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        disabled={already}
                        onClick={() => handleGiveBadge(partner.userId, b.id)}
                        className={`px-2 py-1 rounded-full text-[11px] font-bold border transition-all ${
                          already
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                            : 'bg-white/[0.04] hover:bg-amber-500/20 border-white/10 text-neutral-200 cursor-pointer'
                        }`}
                      >
                        {b.icon} {b.label} {count > 0 ? `(${count})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interests & Topics */}
              {partner.topics && partner.topics.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-neutral-400 block mb-1.5">Interests & Topics</span>
                  <div className="flex flex-wrap gap-1.5">
                    {partner.topics.map((t) => (
                      <span key={t} className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Safety & Misbehavior Notice */}
              <div className="p-3 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed">
                <p className="flex items-start gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    If this user misbehaves, sends unwanted content, or makes you feel uncomfortable, you can block them immediately. Their chat panel will be frozen right away.
                  </span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 space-y-2">
              {iBlockedThem ? (
                <button
                  type="button"
                  onClick={() => {
                    requestUnblockUser(partner.userId, partner.nickname);
                    setShowPartnerProfileModal(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Unblock {partner.nickname}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    requestBlockUser(partner.userId, partner.nickname);
                    setShowPartnerProfileModal(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Ban className="w-4 h-4" />
                  <span>Block {partner.nickname}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowPartnerProfileModal(false)}
                className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs transition-colors shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safety Modal */}
      {showSafetyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#141620] border border-neutral-800 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>ChatNPlay Safety Guide</span>
              </div>
              <button onClick={() => setShowSafetyModal(false)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 mt-4 text-xs text-neutral-300 leading-relaxed">
              <p>🔒 <strong>No cameras or screenshots:</strong> Your privacy is 100% protected.</p>
              <p>🚫 <strong>Never share credentials:</strong> Never share phone numbers, social handles, or bank info.</p>
              <p>🚩 <strong>Instant reporting:</strong> Flag any abusive talkers to disconnect and blacklist them immediately.</p>
            </div>
            <button
              onClick={() => setShowSafetyModal(false)}
              className="w-full mt-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#141620] border border-neutral-800 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400 mb-2 font-bold text-sm">
              <Flag className="w-4 h-4" />
              <span>Report User</span>
            </div>
            <p className="text-xs text-neutral-400 mb-4">
              Select a reason. Reporting disconnects the user immediately:
            </p>
            <div className="space-y-2">
              {['Harassment / Hate Speech', 'Spam / Phishing Lures', 'Underage Behavior', 'Inappropriate Content'].map((r) => (
                <button
                  key={r}
                  onClick={() => handleReport(r)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-neutral-800/60 hover:bg-red-500/20 hover:text-red-300 text-xs text-neutral-300 transition-colors border border-neutral-700/50 hover:border-red-500/40"
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowReportModal(false)}
              className="w-full mt-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal (Yes / No) */}
      {blockConfirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in zoom-in-95">
          <div className="bg-[#141622] border border-neutral-800 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative text-center">
            {/* Icon Badge */}
            <div className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
              blockConfirmModal.type === 'block' 
                ? 'bg-rose-500/15 border border-rose-500/30 text-rose-400' 
                : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
            }`}>
              {blockConfirmModal.type === 'block' ? (
                <Ban className="w-6 h-6" />
              ) : (
                <Unlock className="w-6 h-6" />
              )}
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-white mb-2 font-['Space_Grotesk',sans-serif]">
              {blockConfirmModal.type === 'block' 
                ? `Block ${blockConfirmModal.targetNickname}?` 
                : `Unblock ${blockConfirmModal.targetNickname}?`}
            </h3>

            {/* Explanation */}
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              {blockConfirmModal.type === 'block'
                ? `Are you sure you want to block ${blockConfirmModal.targetNickname}? They will not be able to send you messages or voice notes.`
                : `Are you sure you want to unblock ${blockConfirmModal.targetNickname}? You both will be able to message each other again.`}
            </p>

            {/* Yes / No Choices */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCancelBlockAction}
                className="py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBlockAction}
                className={`py-2.5 px-4 rounded-xl font-bold text-xs text-white shadow-lg transition-all active:scale-95 cursor-pointer ${
                  blockConfirmModal.type === 'block'
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                }`}
              >
                {blockConfirmModal.type === 'block' ? 'Yes, Block' : 'Yes, Unblock'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Solo Welcome + Share Dialog (Shown only when 0 live human users are online on entry) */}
      {showSoloShareModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in zoom-in-95">
          <div className="bg-[#141622] border border-indigo-500/35 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl mx-auto bg-gradient-to-tr from-indigo-500/20 via-pink-500/20 to-amber-400/20 border border-indigo-400/40 flex items-center justify-center text-2xl">
              ✨
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-white font-['Space_Grotesk',sans-serif]">
                Hey {profile?.nickname || 'user'}, it seems you are alone here
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Do share this website in your group to explore the live experience together — or continue into the chat room to talk and play all 5 games with <strong className="text-pink-300">Maya</strong> &amp; <strong className="text-cyan-300">Aria</strong> (✨ AI Companions) while real users join!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleShareWebsite}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-cyan-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>{soloLinkCopied ? 'Link Copied!' : 'Share Website'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSoloShareModal(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/25 cursor-pointer transition-all"
              >
                Continue to Chat Room →
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}