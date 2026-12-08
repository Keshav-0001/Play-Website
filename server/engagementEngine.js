// Phase 2-9 Engagement Engine:
// - Phase 2: Blind Vibe Sync, Two Truths & a Lie, Tic-Tac-Toe, RPS Showdown, Draw & Guess
// - Phase 3: Public Topic Lounges & Mutual Save Vibe / Reconnect Pass
// - Phase 4-5: Speed Vibe, Badges, Confessions Wall
// - Phase 6-9: SQLite Persistence, Vibe Radar, Daily Streaks, Lounge Trivia, Aura & Boost Perks

import {
  upsertVibePassRecord,
  getVibePassMeta,
  addSparks,
  setAuraStyle,
  activateSpotlightBoost,
  saveVibeBondDb,
  deleteVibeBondDb,
  loadAllVibeBondsDb,
  loadAllVibePassesDb,
  incrementBadgeDb,
  loadAllBadgesDb,
  saveVibeSyncAnswerDb,
  getVibeSyncProfileDb
} from './persistence.js';

export const VIBE_SYNC_PROMPTS = [
  {
    category: 'chill',
    prompt: 'Ideal midnight plan with zero responsibilities?',
    options: ['Late drive & loud music 🚗', 'Deep 3AM talk 🌙', 'Snacks & movie marathon 🍿', 'Stargazing in silence ✨']
  },
  {
    category: 'would_you_rather',
    prompt: 'Would you rather...',
    options: ['Read minds for 1 day 🧠', 'Teleport anywhere once ✈️', 'Speak every language 🗣️', 'Pause time for 1 hour ⏸️']
  },
  {
    category: 'deep',
    prompt: 'What instantly makes you trust a stranger?',
    options: ['Warm sense of humor 😂', 'They actually listen 🎧', 'Zero fake flexing 💯', 'Calm, honest energy 🌊']
  },
  {
    category: 'spicy',
    prompt: 'Biggest green flag on a first vibe?',
    options: ['Playful teasing 😏', 'Quick & witty replies ⚡', 'Asking real questions 🔮', 'Great voice energy 🎙️']
  },
  {
    category: 'would_you_rather',
    prompt: 'Pick one for the rest of the year:',
    options: ['Free flights anywhere 🌍', 'Free concert VIP passes 🎤', 'Personal chef every night 🍜', '3-day weekend forever 🏖️']
  },
  {
    category: 'chill',
    prompt: 'Your go-to comfort vibe when stressed?',
    options: ['Headphones + walk 🎧', 'Vent to someone safe 💬', 'Shower & disappear 🚿', 'Order spicy food 🌶️']
  },
  {
    category: 'deep',
    prompt: 'What kind of conversations keep you awake?',
    options: ['Dreams & wild futures 🚀', 'Unfiltered confessions 🤫', 'Music, art & nostalgia 🎞️', 'Debating weird theories 🛸']
  },
  {
    category: 'spicy',
    prompt: 'Secret texting habit you are guilty of?',
    options: ['Overthinking one word 🤯', 'Replying in 0.2 seconds ⚡', 'Sending 5 voice notes 🎤', 'Reading & smiling first 😊']
  },
  {
    category: 'would_you_rather',
    prompt: 'First hangout energy?',
    options: ['Coffee & street walk ☕', 'Arcade & trash talk 🎮', 'Rooftop sunset view 🌇', 'Late-night diner booth 🥞']
  },
  {
    category: 'chill',
    prompt: 'Unpopular opinion you stand by?',
    options: ['Texting > Phone calls 📱', 'Rainy days > Sunny days 🌧️', 'Night > Morning always 🦉', 'Street food > Fine dining 🌮']
  },
  {
    category: 'spicy',
    prompt: 'What catches your attention first in chat?',
    options: ['A bold opening line 🔥', 'Voice note tone 🎙️', 'Shared weird hobby 🧩', 'Fast banter chemistry ✨']
  },
  {
    category: 'deep',
    prompt: 'If tomorrow had no judgment, you would...',
    options: ['Say what I really feel 💌', 'Book a one-way ticket 🧳', 'Quit what drains me 🔓', 'Start something crazy 🎨']
  }
];

export const DRAW_WORDS = [
  'Coffee', 'Rocket', 'Guitar', 'Pizza', 'Cat', 'Ghost',
  'Sunset', 'Crown', 'Heart', 'Bicycle', 'Camera', 'Mountain',
  'Robot', 'Diamond', 'Umbrella', 'Butterfly', 'Alien', 'Headphones',
  'Campfire', 'Lighthouse', 'Telescope', 'Moon', 'Ice Cream', 'Dragon',
  'Apple', 'Banana', 'Mango', 'Burger', 'Popcorn', 'Cupcake',
  'Samosa', 'Chai', 'Sushi', 'Donut', 'Watermelon', 'Pineapple',
  'Dog', 'Elephant', 'Penguin', 'Dolphin', 'Giraffe', 'Octopus',
  'Monkey', 'Lion', 'Butterfly', 'Peacock', 'Turtle', 'Flamingo',
  'Panda', 'Shark', 'Kangaroo', 'Owl', 'Spider', 'Frog',
  'Airplane', 'Helicopter', 'Submarine', 'Train', 'Bus', 'Auto',
  'Sailboat', 'Skateboard', 'Scooter', 'Balloon', 'Astronaut', 'UFO',
  'Laptop', 'Mobile', 'Keyboard', 'Clock', 'Glasses', 'Mirror',
  'Candle', 'Key', 'Lock', 'Lamp', 'Scissor', 'Hammer',
  'Book', 'Envelope', 'Gift', 'Trophy', 'Medal', 'Map',
  'Compass', 'Magnet', 'Battery', 'Flashlight', 'Backpack', 'Shoe',
  'Hat', 'Jacket', 'Ring', 'Watch', 'Toothbrush', 'Soap',
  'Rainbow', 'Cloud', 'Lightning', 'Tornado', 'Volcano', 'Waterfall',
  'Island', 'Beach', 'Cactus', 'Palm Tree', 'Flower', 'Rose',
  'Snowman', 'Igloo', 'Castle', 'Bridge', 'Pyramid', 'Ferris Wheel',
  'Cricket', 'Football', 'Basketball', 'Chess', 'Dice', 'Bowling',
  'Piano', 'Drum', 'Violin', 'Microphone', 'Speaker', 'Dancing',
  'Swimming', 'Fishing', 'Camping', 'Sleeping', 'Cooking', 'Painting',
  'Ninja', 'Pirate', 'Wizard', 'Superhero', 'Vampire', 'Mummy',
  'Mermaid', 'Unicorn', 'Dinosaur', 'Treasure', 'Sword', 'Shield',
  'Crown', 'Circus', 'Fireworks', 'Popstar', 'Traffic Light', 'Biryani'
];

export function pickThreeDrawWords(excludeWord = '') {
  const pool = DRAW_WORDS.filter((w) => w.toLowerCase() !== String(excludeWord || '').toLowerCase());
  const shuffled = [...(pool.length >= 3 ? pool : DRAW_WORDS)].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

export function buildDrawHint(word, revealedIndices = []) {
  const chars = Array.from(String(word || ''));
  const shown = chars
    .map((ch, idx) => {
      if (ch === ' ') return ' ';
      return revealedIndices.includes(idx) ? ch : '_';
    })
    .join(' ');
  const len = chars.filter((c) => c !== ' ').length;
  return `${shown} (${len})`;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const DRAW_TURN_SECONDS = 75;

function computeDrawScore(drawStartedAt, solvedAt = Date.now()) {
  const elapsedSec = Math.max(1, Math.min(DRAW_TURN_SECONDS, Math.round((solvedAt - (drawStartedAt || solvedAt)) / 1000)));
  let guesserPts = 40;
  let speedTier = '🐢 Just in Time';
  if (elapsedSec <= 10) {
    guesserPts = 150;
    speedTier = '⚡ Lightning';
  } else if (elapsedSec <= 25) {
    guesserPts = 120;
    speedTier = '🔥 Fast';
  } else if (elapsedSec <= 45) {
    guesserPts = 90;
    speedTier = '👍 Good';
  } else if (elapsedSec <= 60) {
    guesserPts = 60;
    speedTier = '👌 Steady';
  }
  const drawerPts = Math.round(guesserPts * 0.5);
  return { elapsedSec, guesserPts, drawerPts, speedTier };
}

function finalizeDrawTurn(gs, secretWord, solved, winnerId = null, winnerNickname = null) {
  const playersMap = gs.players || {};
  const playerIds = Object.keys(playersMap).filter(Boolean);
  const p1 = playerIds[0] || gs.drawerId;
  const p2 = playerIds[1] || winnerId || 'partner';
  const guesserId = winnerId || playerIds.find((id) => id !== gs.drawerId) || p2;
  const guesserNick = winnerNickname || playersMap[guesserId] || 'Partner';

  let award = { elapsedSec: DRAW_TURN_SECONDS, guesserPts: 0, drawerPts: 0, speedTier: '⏰ Time Out' };
  if (solved) {
    award = computeDrawScore(gs.drawStartedAt, Date.now());
    if (!gs.scores) gs.scores = { [p1]: 0, [p2]: 0 };
    gs.scores[guesserId] = (gs.scores[guesserId] || 0) + award.guesserPts;
    if (gs.drawerId) {
      gs.scores[gs.drawerId] = (gs.scores[gs.drawerId] || 0) + award.drawerPts;
    }
  }

  if (!Array.isArray(gs.scorecard)) gs.scorecard = [];
  gs.scorecard.push({
    round: gs.round || 1,
    turnInRound: gs.turnInRound || 1,
    drawerId: gs.drawerId,
    drawerNickname: gs.drawerNickname || playersMap[gs.drawerId] || 'Drawer',
    guesserId,
    guesserNickname: guesserNick,
    word: secretWord,
    solved: !!solved,
    elapsedSec: award.elapsedSec,
    guesserPts: award.guesserPts,
    drawerPts: award.drawerPts,
    speedTier: award.speedTier
  });

  gs.lastAward = award;
  gs.solved = !!solved;
  gs.revealed = true;
  gs.word = secretWord;
  gs.winnerId = solved ? guesserId : null;
  gs.winnerNickname = solved ? guesserNick : null;

  const totalRounds = gs.totalRounds || 5;
  const turnInRound = gs.turnInRound || 1;
  if ((gs.round || 1) >= totalRounds && turnInRound >= 2) {
    gs.phase = 'series_over';
    const s1 = gs.scores?.[p1] || 0;
    const s2 = gs.scores?.[p2] || 0;
    gs.seriesWinner = s1 > s2 ? p1 : s2 > s1 ? p2 : 'tie';
  } else {
    gs.phase = 'round_over';
  }
}

export function isCloseGuess(guess, secret) {
  const g = String(guess || '').toLowerCase().trim();
  const s = String(secret || '').toLowerCase().trim();
  if (!g || !s || g === s) return false;
  if (s.length <= 3) return levenshtein(g, s) === 1;
  return levenshtein(g, s) <= 2;
}

export const LOUNGE_DEFINITIONS = [
  {
    id: 'late-night',
    name: 'Late Night Lounge',
    tag: '#late-night',
    icon: '🌙',
    description: "Can't sleep? Unwind, share midnight thoughts, and meet night owls.",
    accent: 'indigo'
  },
  {
    id: 'music-vibes',
    name: 'Music & Chill',
    tag: '#music-vibes',
    icon: '🎧',
    description: 'Drop what is playing right now, swap playlists, and rate tastes.',
    accent: 'cyan'
  },
  {
    id: 'hot-takes',
    name: 'Hot Takes & Debates',
    tag: '#hot-takes',
    icon: '🔥',
    description: 'Spicy opinions, playful arguments, and instant votes.',
    accent: 'amber'
  },
  {
    id: 'singles-mixer',
    name: 'Flirt & Spark',
    tag: '#singles-mixer',
    icon: '💘',
    description: 'Compliments, icebreakers, and chemistry — click anyone to DM.',
    accent: 'rose'
  },
  {
    id: 'games-chill',
    name: 'Games & Banter',
    tag: '#games-chill',
    icon: '🎮',
    description: 'Find a partner for Tic-Tac-Toe, Draw & Guess, or trivia.',
    accent: 'emerald'
  }
];

const LOUNGE_TOPIC_COOLDOWN_MS = 90 * 1000;
const LOUNGE_TOPIC_AUTOROTATE_MS = 15 * 60 * 1000;

const LOUNGE_PROMPTS_BY_ID = {
  'late-night': [
    'What keeps you up past midnight more often?',
    '3AM honesty: what thought crosses your mind when everything gets quiet?',
    'Window open with rain sounds or total silence with A/C?',
    'What is a midnight snack you secretly defend?',
    'Late-night confession: are you still up by choice or overthinking?',
    'If you could take a 2AM drive right now, what song plays first?'
  ],
  'music-vibes': [
    'Drop the last song you played on repeat without skipping.',
    'What song gives you instant goosebumps every single time?',
    'Concert energy vs headphones alone in a dark room — pick one!',
    'Which artist or album feels like your entire personality right now?',
    'Drop one lyric that describes your mood today.',
    'If your week had a background soundtrack, what genre would it be?'
  ],
  'hot-takes': [
    'Confess a harmless unpopular opinion — the room will judge!',
    'Texting > phone calls, or do voice calls beat everything?',
    'What popular food, movie, or trend do you think is totally overrated?',
    'Should double-texting be normalized or kept banned?',
    'Night owls vs 6AM productivity hype — defend your side!',
    'Pineapple on pizza: culinary crime or elite combo?'
  ],
  'singles-mixer': [
    'What is a tiny green flag you notice within the first 3 messages?',
    'Who texts first when you actually like someone — you or wait for hints?',
    'What compliment instantly beats "you are cute"?',
    'Ideal first hangout: late-night coffee walk, arcade, or rooftop view?',
    'Voice note chemistry vs witty texting — what hooks you faster?',
    'Biggest subtle turn-off in a first conversation?'
  ],
  'games-chill': [
    'Looking for a Skribbl partner or a match of Flip the Card? Drop your challenge!',
    'Be honest: do you get competitive even in casual mini-games?',
    'Best excuse you have ever used after losing a simple game?',
    'Quick pitch: what would you draw in 10 seconds to make someone guess "Coffee"?',
    'Stone, Paper, or Scissors — which one is your secret go-to opening move?',
    'Drop a ridiculous Two Truths & a Lie challenge right here in chat!'
  ]
};

const LOUNGE_POLL_BANK = [
  {
    prompt: 'What keeps you up past midnight more often?',
    poll: { question: 'Midnight habit check:', options: ['Overthinking & music 🎧', 'Scrolling & random chats 📱'] }
  },
  {
    prompt: 'If a stranger sends a 5-second voice note, do you reply faster?',
    poll: { question: 'Voice note first impression?', options: ['Yes, voice wins 🎙️', 'Prefer text first 💬'] }
  },
  {
    prompt: 'Drop a song lyric or movie quote that matches your mood right now.',
    poll: { question: 'Current life soundtrack:', options: ['Chill lo-fi / indie 🌊', 'High-energy hype 🔥'] }
  },
  {
    prompt: 'What is a tiny green flag you notice within 3 messages?',
    poll: { question: 'Biggest green flag:', options: ['Asks thoughtful questions ✨', 'Makes me laugh fast 😂'] }
  },
  {
    prompt: 'Confess a harmless unpopular opinion — the room will judge!',
    poll: { question: 'Pineapple on pizza?', options: ['Absolutely yes 🍍', 'Keep it away 🚫'] }
  },
  {
    prompt: 'Who texts first when you really like someone?',
    poll: { question: 'Making the first move:', options: ['I text first boldly ⚡', 'I drop hints & wait 👀'] }
  }
];

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export function generateVibePassCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `VIBE-${pick(4)}-${pick(2)}`;
}

/**
 * Create a sanitized client-safe copy of any game message (stripping server-only secrets).
 */
export function serializeMessageForClient(msg, viewerUserId = null) {
  if (!msg || !msg.isGame) return msg;

  const { _secret, ...restState } = msg.gameState || {};
  const clientState = { ...restState };

  // Attach viewer's own secret draw word / word choices (only after invite is accepted)
  const isInviteBlocked = msg.gameInvite && (msg.gameInvite.status === 'pending' || msg.gameInvite.status === 'rejected');
  if (msg.gameType === 'draw_guess' && _secret && !isInviteBlocked) {
    if (msg.gameState?.phase === 'picking' && viewerUserId && viewerUserId === msg.gameState?.drawerId) {
      clientState.wordChoices = _secret.choices || [];
    } else if (msg.gameState?.solved || msg.gameState?.revealed || (viewerUserId && viewerUserId === msg.gameState?.drawerId)) {
      clientState.secretWord = _secret.word;
    } else if (_secret.word) {
      clientState.wordLength = _secret.word.length;
    }
  }

  // Attach viewer's own pending Vibe Sync choice before reveal so UI shows what they picked
  if (msg.gameType === 'vibe_sync' && _secret && !msg.gameState?.revealed && viewerUserId) {
    if (_secret.answers && _secret.answers[viewerUserId] !== undefined) {
      clientState.myPick = _secret.answers[viewerUserId];
    }
  }

  // Attach viewer's own pending RPS choice before round reveal
  if (msg.gameType === 'rps' && _secret && viewerUserId) {
    if (_secret.currentPicks && _secret.currentPicks[viewerUserId]) {
      clientState.myPick = _secret.currentPicks[viewerUserId];
    }
  }

  // Memory Flip Card: attach ONLY revealed/matched card emojis (hide face-down cards)
  if (msg.gameType === 'memory_flip' && _secret?.board) {
    const board = _secret.board;
    const matchedOwners = msg.gameState?.matchedOwners || [];
    const flipped = new Set(msg.gameState?.flippedIndices || []);
    const visibleCards = {};
    for (let i = 0; i < board.length; i++) {
      if (matchedOwners[i] || flipped.has(i)) {
        visibleCards[i] = board[i];
      }
    }
    clientState.visibleCards = visibleCards;
  }

  return {
    ...msg,
    gameState: clientState
  };
}

export const GAME_META = {
  vibe_sync: { label: 'Vibe Sync', icon: '🔮' },
  memory_flip: { label: 'Flip the Card', icon: '🃏' },
  tic_tac_toe: { label: 'Tic-Tac-Toe', icon: '❌⭕' },
  rps: { label: 'Stone Paper Scissors', icon: '🪨📄✂️' },
  draw_guess: { label: 'Draw & Guess', icon: '🎨' }
};

const MEMORY_CARD_SYMBOLS = [
  '🔥', '🌙', '⚡', '🎧', '🍕', '🚀', '💎', '🦋', '🎮', '🌈',
  '🍓', '👑', '🎯', '🌵', '🍩', '🎸', '🦄', '⛄', '🧩', '🌴'
];

function buildShuffledMemoryBoard() {
  const safeGrid = 4;
  const totalPairs = 8;
  const shuffledSymbols = [...MEMORY_CARD_SYMBOLS].sort(() => Math.random() - 0.5).slice(0, totalPairs);
  const deck = [...shuffledSymbols, ...shuffledSymbols];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { gridSize: safeGrid, totalPairs, board: deck };
}

/**
 * Respond to a pending chat game invite (accept or reject).
 */
export function respondGameInvite(msg, actorUserId, actorNickname, decision) {
  if (!msg || !msg.isGame || !msg.gameInvite) {
    return { error: 'Game invite not found.' };
  }
  if (msg.gameInvite.status !== 'pending') {
    return { error: 'Invite already answered.' };
  }
  if (msg.gameInvite.requestedBy === actorUserId) {
    return { error: 'You cannot respond to your own invite.' };
  }

  const nextStatus = decision === 'accept' ? 'accepted' : 'rejected';
  msg.gameInvite = {
    ...msg.gameInvite,
    status: nextStatus,
    respondedBy: actorUserId,
    respondedByNickname: actorNickname || 'Partner',
    respondedAt: Date.now()
  };

  if (nextStatus === 'accepted' && !msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  if (nextStatus === 'accepted' && msg.gameType === 'draw_guess' && msg.gameState) {
    msg.gameState.phase = 'picking';
    msg.gameState.pickEndsAt = Date.now() + 12000;
  }

  return { updated: true, status: nextStatus };
}

/**
 * Replay/reset an accepted game in-place on the same chat card (no re-invite needed).
 */
export function replayGameInPlace(msg, actorUserId, actorNickname, payload = {}) {
  if (!msg || !msg.isGame) return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') {
    return { error: 'Accept the game first before replaying.' };
  }

  const gs = msg.gameState || {};

  if (msg.gameType === 'draw_guess') {
    if (gs.phase === 'ended') {
      return { error: 'This game has ended. Send a new game request to play again.' };
    }
    const prevWord = gs._secret?.word;
    const choices = pickThreeDrawWords(prevWord);
    const playersMap = gs.players || {
      [msg.senderUserId]: msg.senderNickname || 'Player 1',
      ...(msg.recipientUserId ? { [msg.recipientUserId]: 'Partner' } : {})
    };
    const playerIds = Object.keys(playersMap).filter(Boolean);
    const totalRounds = gs.totalRounds || 5;

    if (gs.phase === 'series_over') {
      const resetScores = {};
      playerIds.forEach((id) => { resetScores[id] = 0; });
      const prevSeriesStarter = gs.seriesStarterId || msg.senderUserId;
      const nextSeriesStarter = playerIds.find((id) => id !== prevSeriesStarter) || prevSeriesStarter;
      msg.gameState = {
        players: playersMap,
        scores: resetScores,
        scorecard: [],
        totalRounds,
        round: 1,
        turnInRound: 1,
        seriesStarterId: nextSeriesStarter,
        drawerId: nextSeriesStarter,
        drawerNickname: playersMap[nextSeriesStarter] || 'Player 1',
        phase: 'picking',
        pickEndsAt: Date.now() + 12000,
        drawStartedAt: null,
        drawEndsAt: null,
        revealedIndices: [],
        strokes: [],
        guesses: [],
        lastAward: null,
        solved: false,
        revealed: false,
        winnerId: null,
        winnerNickname: null,
        seriesWinner: null,
        word: null,
        wordHint: '',
        _secret: { word: choices[0], choices }
      };
      return { updated: true };
    }

    const scoresMap = gs.scores || Object.fromEntries(playerIds.map((id) => [id, 0]));
    const curTurn = gs.turnInRound || 1;
    const nextTurn = curTurn === 1 ? 2 : 1;
    const nextRound = curTurn === 1 ? (gs.round || 1) : (gs.round || 1) + 1;
    const seriesStarterId = gs.seriesStarterId || msg.senderUserId;
    const nextDrawerId = nextTurn === 1
      ? seriesStarterId
      : (playerIds.find((id) => id !== seriesStarterId) || actorUserId);
    const nextDrawerNick = playersMap[nextDrawerId] || (nextDrawerId === actorUserId ? actorNickname : 'Partner') || 'Stranger';

    msg.gameState = {
      players: playersMap,
      scores: scoresMap,
      scorecard: gs.scorecard || [],
      totalRounds,
      round: nextRound,
      turnInRound: nextTurn,
      seriesStarterId,
      drawerId: nextDrawerId,
      drawerNickname: nextDrawerNick,
      phase: 'picking',
      pickEndsAt: Date.now() + 12000,
      drawStartedAt: null,
      drawEndsAt: null,
      revealedIndices: [],
      strokes: [],
      guesses: [],
      lastAward: null,
      solved: false,
      revealed: false,
      winnerId: null,
      winnerNickname: null,
      seriesWinner: null,
      word: null,
      wordHint: '',
      _secret: { word: choices[0], choices }
    };
    return { updated: true };
  }

  if (msg.gameType === 'tic_tac_toe') {
    if (gs.phase === 'ended') return { error: 'This game has ended. Send a new game request to play again.' };
    const isSeriesOver = !!gs.seriesWinner;
    if (!isSeriesOver && !gs.boardWinner && !gs.isDraw && !gs.winner) {
      return { error: 'Finish the current round first.' };
    }

    if (isSeriesOver) {
      const prevSeriesStarter = gs.seriesStarterId || gs.xUserId;
      const nextSeriesStarter = prevSeriesStarter === gs.xUserId ? gs.oUserId : gs.xUserId;
      msg.gameState = {
        ...gs,
        round: 1,
        maxRounds: 5,
        winTarget: 3,
        scores: {
          [gs.xUserId]: 0,
          [gs.oUserId]: 0
        },
        board: Array(9).fill(null),
        seriesStarterId: nextSeriesStarter,
        starterId: nextSeriesStarter,
        turn: nextSeriesStarter,
        boardWinner: null,
        winner: null,
        seriesWinner: null,
        winLine: null,
        isDraw: false
      };
    } else {
      const prevStarter = gs.starterId || gs.xUserId;
      const nextStarter = prevStarter === gs.xUserId ? gs.oUserId : gs.xUserId;
      msg.gameState = {
        ...gs,
        round: (gs.round || 1) + 1,
        board: Array(9).fill(null),
        starterId: nextStarter,
        turn: nextStarter,
        boardWinner: null,
        winner: null,
        winLine: null,
        isDraw: false
      };
    }
    return { updated: true };
  }

  if (msg.gameType === 'rps') {
    if (gs.phase === 'ended') return { error: 'This game has ended. Send a new game request to play again.' };
    const playerIds = Object.keys(gs.scores || {});
    const p1 = playerIds[0] || msg.senderUserId;
    const p2 = playerIds[1] || msg.recipientUserId || 'partner';
    const resetScores = { [p1]: 0, [p2]: 0 };
    const prevSeriesStarter = gs.seriesStarterId || p1;
    const nextSeriesStarter = prevSeriesStarter === p1 ? p2 : p1;
    msg.gameState = {
      ...gs,
      round: 1,
      maxRounds: 5,
      winTarget: 3,
      scores: resetScores,
      pickedUserIds: [],
      seriesStarterId: nextSeriesStarter,
      lastOpenerId: null,
      nextSuggestedOpenerId: nextSeriesStarter,
      lastRound: null,
      winner: null,
      seriesWinner: null,
      _secret: { currentPicks: {} }
    };
    return { updated: true };
  }

  if (msg.gameType === 'memory_flip') {
    if (gs.phase === 'ended') {
      return { error: 'This game has ended. Send a new game request to play again.' };
    }
    const playersMap = gs.players || {
      [msg.senderUserId]: msg.senderNickname || 'Player 1',
      ...(msg.recipientUserId ? { [msg.recipientUserId]: 'Partner' } : {})
    };
    const playerIds = Object.keys(playersMap).filter(Boolean);
    const { gridSize, totalPairs, board } = buildShuffledMemoryBoard();
    const totalRounds = gs.totalRounds === 3 ? 3 : 5;
    const resetScores = {};
    playerIds.forEach((id) => { resetScores[id] = 0; });

    if (gs.phase === 'series_over') {
      const prevSeriesStarter = gs.seriesStarterId || msg.senderUserId;
      const nextSeriesStarter = playerIds.find((id) => id !== prevSeriesStarter) || prevSeriesStarter;
      const resetSeriesScores = {};
      playerIds.forEach((id) => { resetSeriesScores[id] = 0; });

      msg.gameState = {
        gridSize,
        totalPairs,
        totalRounds,
        round: 1,
        players: playersMap,
        scores: resetScores,
        seriesScores: resetSeriesScores,
        matchedOwners: Array(board.length).fill(null),
        flippedIndices: [],
        mismatchUntil: null,
        seriesStarterId: nextSeriesStarter,
        starterId: nextSeriesStarter,
        turn: nextSeriesStarter,
        moves: 0,
        phase: 'playing',
        roundWinner: null,
        seriesWinner: null,
        winner: null,
        epoch: (gs.epoch || 1) + 1,
        lastAction: {
          type: 'reset',
          byUserId: actorUserId,
          byNickname: actorNickname || playersMap[actorUserId] || 'Player',
          timestamp: Date.now()
        },
        _secret: { board }
      };
      return { updated: true };
    }

    const isAdvancingRound = gs.phase === 'round_over';
    const nextRound = isAdvancingRound ? (gs.round || 1) + 1 : (gs.round || 1);
    const prevStarter = gs.starterId || msg.senderUserId;
    const nextStarter = playerIds.find((id) => id !== prevStarter) || prevStarter;
    const seriesScores = gs.seriesScores || Object.fromEntries(playerIds.map((id) => [id, 0]));

    msg.gameState = {
      gridSize,
      totalPairs,
      totalRounds,
      round: nextRound,
      players: playersMap,
      scores: resetScores,
      seriesScores,
      matchedOwners: Array(board.length).fill(null),
      flippedIndices: [],
      mismatchUntil: null,
      seriesStarterId: gs.seriesStarterId || msg.senderUserId,
      starterId: nextStarter,
      turn: nextStarter,
      moves: 0,
      phase: 'playing',
      roundWinner: null,
      seriesWinner: null,
      winner: null,
      epoch: (gs.epoch || 1) + 1,
      lastAction: isAdvancingRound
        ? null
        : {
            type: 'reset',
            byUserId: actorUserId,
            byNickname: actorNickname || playersMap[actorUserId] || 'Player',
            timestamp: Date.now()
          },
      _secret: { board }
    };
    return { updated: true };
  }

  if (msg.gameType === 'vibe_sync') {
    if (gs.phase === 'ended') return { error: 'This game has ended. Send a new game request to play again.' };
    const category = payload?.category || gs.category || 'all';
    const rawPool = category && category !== 'all'
      ? VIBE_SYNC_PROMPTS.filter((p) => p.category === category)
      : VIBE_SYNC_PROMPTS;
    const noRepeat = rawPool.filter((p) => p.prompt !== gs.prompt);
    const pool = noRepeat.length ? noRepeat : (rawPool.length ? rawPool : VIBE_SYNC_PROMPTS);
    const picked = pool[Math.floor(Math.random() * pool.length)];
    msg.gameState = {
      category: picked.category,
      prompt: picked.prompt,
      options: picked.options,
      answeredUserIds: [],
      revealed: false,
      answers: null,
      isMatch: false,
      _secret: { answers: {} }
    };
    return { updated: true };
  }

  return { error: 'Replay is not supported for this game.' };
}

/**
 * Build a new Phase 2 interactive game message object.
 */
export function createGameMessage({ gameType, senderUserId, senderSocketId, senderNickname, partnerUserId, partnerNickname, payload = {} }) {
  const id = `game_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const meta = GAME_META[gameType] || { label: 'Mini-Game', icon: '🎮' };
  const base = {
    id,
    senderId: senderSocketId,
    senderUserId,
    senderNickname: senderNickname || 'Stranger',
    recipientUserId: partnerUserId || null,
    isGame: true,
    gameType,
    gameInvite: {
      status: 'pending',
      requestedBy: senderUserId,
      requestedByNickname: senderNickname || 'Stranger',
      targetUserId: partnerUserId || null,
      gameLabel: meta.label,
      gameIcon: meta.icon
    },
    participants: [senderUserId],
    read: false,
    timestamp: Date.now()
  };

  if (gameType === 'vibe_sync') {
    const category = payload?.category;
    const pool = category && category !== 'all'
      ? VIBE_SYNC_PROMPTS.filter((p) => p.category === category)
      : VIBE_SYNC_PROMPTS;
    const picked = (pool.length ? pool : VIBE_SYNC_PROMPTS)[
      Math.floor(Math.random() * (pool.length ? pool.length : VIBE_SYNC_PROMPTS.length))
    ];

    return {
      ...base,
      text: `🔮 Vibe Sync: ${picked.prompt}`,
      gameState: {
        category: picked.category,
        prompt: picked.prompt,
        options: picked.options,
        answeredUserIds: [],
        revealed: false,
        answers: null,
        isMatch: false,
        _secret: { answers: {} }
      }
    };
  }

  if (gameType === 'memory_flip') {
    const p2 = partnerUserId || 'partner';
    const reqRounds = Number(payload?.rounds);
    const totalRounds = reqRounds === 3 ? 3 : 5;
    const { gridSize, totalPairs, board } = buildShuffledMemoryBoard();
    return {
      ...base,
      gameInvite: {
        ...base.gameInvite,
        gameLabel: `Flip the Card (${totalRounds}-Round Match)`
      },
      text: `🃏 Flip the Card (4×4 · ${totalRounds}-Round Match)`,
      gameState: {
        gridSize,
        totalPairs,
        totalRounds,
        round: 1,
        players: {
          [senderUserId]: senderNickname || 'Player 1',
          [p2]: partnerNickname || 'Player 2'
        },
        scores: {
          [senderUserId]: 0,
          [p2]: 0
        },
        seriesScores: {
          [senderUserId]: 0,
          [p2]: 0
        },
        matchedOwners: Array(board.length).fill(null),
        flippedIndices: [],
        mismatchUntil: null,
        seriesStarterId: senderUserId,
        starterId: senderUserId,
        turn: senderUserId,
        moves: 0,
        phase: 'playing',
        roundWinner: null,
        seriesWinner: null,
        winner: null,
        epoch: 1,
        lastAction: null,
        _secret: { board }
      }
    };
  }

  if (gameType === 'tic_tac_toe') {
    const p2 = partnerUserId || 'partner';
    return {
      ...base,
      text: `❌⭕ Tic-Tac-Toe (Best of 5)`,
      gameState: {
        round: 1,
        maxRounds: 5,
        winTarget: 3,
        board: Array(9).fill(null),
        xUserId: senderUserId,
        oUserId: p2,
        players: {
          [senderUserId]: senderNickname || 'Player 1',
          [p2]: partnerNickname || 'Player 2'
        },
        scores: {
          [senderUserId]: 0,
          [p2]: 0
        },
        seriesStarterId: senderUserId,
        starterId: senderUserId,
        turn: senderUserId,
        boardWinner: null,
        winner: null,
        seriesWinner: null,
        winLine: null,
        isDraw: false
      }
    };
  }

  if (gameType === 'rps') {
    const p2 = partnerUserId || 'partner';
    return {
      ...base,
      text: `🪨📄✂️ Stone Paper Scissors (Best of 5)`,
      gameState: {
        round: 1,
        maxRounds: 5,
        winTarget: 3,
        players: {
          [senderUserId]: senderNickname || 'Player 1',
          [p2]: partnerNickname || 'Player 2'
        },
        scores: {
          [senderUserId]: 0,
          [p2]: 0
        },
        seriesStarterId: senderUserId,
        pickedUserIds: [],
        lastOpenerId: null,
        nextSuggestedOpenerId: null,
        lastRound: null,
        winner: null,
        seriesWinner: null,
        _secret: { currentPicks: {} }
      }
    };
  }

  if (gameType === 'draw_guess') {
    const p2 = partnerUserId || 'partner';
    const choices = pickThreeDrawWords();
    const reqRounds = Number(payload?.rounds);
    const totalRounds = [3, 5, 10].includes(reqRounds) ? reqRounds : 5;
    return {
      ...base,
      gameInvite: {
        ...base.gameInvite,
        gameLabel: `Draw & Guess (${totalRounds} Rounds)`
      },
      text: `🎨 Draw & Guess Arena (${totalRounds} Rounds)`,
      gameState: {
        players: {
          [senderUserId]: senderNickname || 'Player 1',
          [p2]: partnerNickname || 'Player 2'
        },
        scores: {
          [senderUserId]: 0,
          [p2]: 0
        },
        scorecard: [],
        totalRounds,
        round: 1,
        turnInRound: 1,
        seriesStarterId: senderUserId,
        drawerId: senderUserId,
        drawerNickname: senderNickname || 'Stranger',
        phase: 'picking',
        pickEndsAt: null,
        drawStartedAt: null,
        drawEndsAt: null,
        revealedIndices: [],
        strokes: [],
        guesses: [],
        lastAward: null,
        solved: false,
        revealed: false,
        winnerId: null,
        winnerNickname: null,
        seriesWinner: null,
        word: null,
        wordHint: '',
        _secret: { word: choices[0], choices }
      }
    };
  }

  return { error: 'Unknown game type.' };
}

export function applyVibeSyncAnswer(msg, actorUserId, optionIndex) {
  if (!msg || msg.gameType !== 'vibe_sync') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.phase === 'ended') return { error: 'Game has already ended.' };
  if (gs.revealed) return { error: 'Already revealed.' };
  const idx = Number(optionIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= gs.options.length) {
    return { error: 'Invalid choice.' };
  }

  if (!gs._secret) gs._secret = { answers: {} };
  gs._secret.answers[actorUserId] = idx;

  // Persist answer on user's Vibe Pass for Phase 7 Vibe Radar
  const actorPass = userIdToVibePass.get(actorUserId);
  if (actorPass && gs.prompt) {
    saveVibeSyncAnswerDb(actorPass, gs.prompt, idx);
  }

  if (!gs.answeredUserIds.includes(actorUserId)) {
    gs.answeredUserIds.push(actorUserId);
  }
  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  const entries = Object.entries(gs._secret.answers);
  if (entries.length >= 2) {
    gs.revealed = true;
    gs.answers = { ...gs._secret.answers };
    const values = Object.values(gs.answers);
    gs.isMatch = values[0] === values[1];
  }

  return { updated: true };
}

export function applyMemoryFlip(msg, actorUserId, actorNickname, cardIndex, now = Date.now()) {
  if (!msg || msg.gameType !== 'memory_flip') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (!gs || gs.phase !== 'playing') return { error: 'Game is not active.' };

  const board = gs._secret?.board || [];
  const idx = Number(cardIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= board.length) return { error: 'Invalid card.' };

  // Fallback auto-clear if a mismatch peek timer passed
  if (gs.mismatchUntil) {
    if (now < gs.mismatchUntil) {
      return { error: 'Memorize both open cards first.' };
    }
    const pIds = Object.keys(gs.players || {});
    gs.flippedIndices = [];
    gs.mismatchUntil = null;
    gs.turn = pIds.find((id) => id !== gs.turn) || gs.turn;
  }

  if (gs.turn !== actorUserId) return { error: 'Not your turn!' };
  if (gs.matchedOwners?.[idx]) return { error: 'Card already matched.' };
  if ((gs.flippedIndices || []).includes(idx)) return { error: 'Card already open.' };

  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  const playersMap = gs.players || {};
  const playerIds = Object.keys(playersMap).filter(Boolean);
  const actorName = actorNickname || playersMap[actorUserId] || 'Partner';

  gs.flippedIndices = [...(gs.flippedIndices || []), idx];

  if (gs.flippedIndices.length === 1) {
    gs.lastAction = {
      type: 'flip1',
      byUserId: actorUserId,
      byNickname: actorName,
      indices: [idx],
      timestamp: now
    };
    return { updated: true, matched: false, needsMismatchResolve: false };
  }

  // Second card flipped -> evaluate pair
  gs.moves = (gs.moves || 0) + 1;
  const [firstIdx, secondIdx] = gs.flippedIndices;
  const isMatch = board[firstIdx] === board[secondIdx];

  if (isMatch) {
    gs.matchedOwners[firstIdx] = actorUserId;
    gs.matchedOwners[secondIdx] = actorUserId;
    gs.flippedIndices = [];
    if (!gs.scores) gs.scores = {};
    gs.scores[actorUserId] = (gs.scores[actorUserId] || 0) + 1;
    gs.lastAction = {
      type: 'match',
      byUserId: actorUserId,
      byNickname: actorName,
      indices: [firstIdx, secondIdx],
      symbol: board[firstIdx],
      timestamp: now
    };

    const allMatched = gs.matchedOwners.every((owner) => !!owner);
    if (allMatched) {
      const p1 = playerIds[0] || actorUserId;
      const p2 = playerIds[1] || playerIds[0];
      const s1 = gs.scores[p1] || 0;
      const s2 = gs.scores[p2] || 0;
      const roundWinner = s1 > s2 ? p1 : s2 > s1 ? p2 : 'tie';
      gs.roundWinner = roundWinner;

      if (!gs.seriesScores) gs.seriesScores = { [p1]: 0, [p2]: 0 };
      if (roundWinner !== 'tie') {
        gs.seriesScores[roundWinner] = (gs.seriesScores[roundWinner] || 0) + 1;
      }

      const curRound = gs.round || 1;
      const totalRounds = gs.totalRounds || 5;
      if (curRound >= totalRounds) {
        const ss1 = gs.seriesScores[p1] || 0;
        const ss2 = gs.seriesScores[p2] || 0;
        const sw = ss1 > ss2 ? p1 : ss2 > ss1 ? p2 : 'tie';
        gs.phase = 'series_over';
        gs.seriesWinner = sw;
        gs.winner = sw;
      } else {
        gs.phase = 'round_over';
        gs.winner = roundWinner;
      }
    }

    return { updated: true, matched: true, needsMismatchResolve: false };
  }

  // Mismatch -> hold both open for 1.2s before flipping back and swapping turn
  gs.mismatchUntil = now + 1200;
  gs.lastAction = {
    type: 'miss',
    byUserId: actorUserId,
    byNickname: actorName,
    indices: [firstIdx, secondIdx],
    timestamp: now
  };

  return {
    updated: true,
    matched: false,
    needsMismatchResolve: true,
    mismatchDelayMs: 1200,
    epoch: gs.epoch || 1
  };
}

export function resolveMemoryMismatch(msg, expectedEpoch) {
  if (!msg || msg.gameType !== 'memory_flip' || !msg.gameState) return { updated: false };
  const gs = msg.gameState;
  if (gs.phase !== 'playing' || !gs.mismatchUntil) return { updated: false };
  if (expectedEpoch !== undefined && (gs.epoch || 1) !== expectedEpoch) return { updated: false };

  const playerIds = Object.keys(gs.players || {}).filter(Boolean);
  const nextTurn = playerIds.find((id) => id !== gs.turn) || gs.turn;
  gs.flippedIndices = [];
  gs.mismatchUntil = null;
  gs.turn = nextTurn;

  return { updated: true };
}

export function applyTicTacToeMove(msg, actorUserId, cellIndex) {
  if (!msg || msg.gameType !== 'tic_tac_toe') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.phase === 'ended' || gs.seriesWinner || gs.boardWinner || gs.winner || gs.isDraw) return { error: 'Round already finished.' };
  if (gs.turn !== actorUserId) return { error: 'Wait for your turn.' };

  const idx = Number(cellIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx > 8 || gs.board[idx] !== null) {
    return { error: 'Invalid move.' };
  }

  const mark = actorUserId === gs.xUserId ? 'X' : 'O';
  gs.board[idx] = mark;

  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  if (!gs.scores) gs.scores = { [gs.xUserId]: 0, [gs.oUserId]: 0 };

  // Check win
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (gs.board[a] && gs.board[a] === gs.board[b] && gs.board[a] === gs.board[c]) {
      gs.boardWinner = actorUserId;
      gs.winner = actorUserId;
      gs.winLine = line;
      gs.scores[actorUserId] = (gs.scores[actorUserId] || 0) + 1;

      const sX = gs.scores[gs.xUserId] || 0;
      const sO = gs.scores[gs.oUserId] || 0;
      const target = gs.winTarget || 3;
      const maxR = gs.maxRounds || 5;
      if (sX >= target) {
        gs.seriesWinner = gs.xUserId;
      } else if (sO >= target) {
        gs.seriesWinner = gs.oUserId;
      } else if ((gs.round || 1) >= maxR && sX !== sO) {
        gs.seriesWinner = sX > sO ? gs.xUserId : gs.oUserId;
      }
      return { updated: true };
    }
  }

  if (gs.board.every((cell) => cell !== null)) {
    gs.isDraw = true;
    const sX = gs.scores[gs.xUserId] || 0;
    const sO = gs.scores[gs.oUserId] || 0;
    if ((gs.round || 1) >= (gs.maxRounds || 5) && sX !== sO) {
      gs.seriesWinner = sX > sO ? gs.xUserId : gs.oUserId;
    }
    return { updated: true };
  }

  gs.turn = actorUserId === gs.xUserId ? gs.oUserId : gs.xUserId;
  return { updated: true };
}

export function applyRpsPick(msg, actorUserId, choice) {
  if (!msg || msg.gameType !== 'rps') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.phase === 'ended' || gs.seriesWinner || gs.winner) return { error: 'Series finished.' };
  if (!['rock', 'paper', 'scissors'].includes(choice)) return { error: 'Invalid choice.' };

  if (!gs._secret) gs._secret = { currentPicks: {} };
  if (gs._secret.currentPicks[actorUserId]) {
    return { error: 'Already selected for this round.' };
  }
  gs._secret.currentPicks[actorUserId] = choice;

  if (!gs.pickedUserIds.includes(actorUserId)) {
    gs.pickedUserIds.push(actorUserId);
  }
  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  const entries = Object.entries(gs._secret.currentPicks);
  if (entries.length >= 2) {
    const [p1, c1] = entries[0];
    const [p2, c2] = entries[1];
    const openerId = gs.pickedUserIds[0] || p1;

    let roundWinner = 'tie';
    if (c1 !== c2) {
      const beats = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
      roundWinner = beats[c1] === c2 ? p1 : p2;
      gs.scores[roundWinner] = (gs.scores[roundWinner] || 0) + 1;
    }

    gs.lastRound = {
      round: gs.round,
      picks: { [p1]: c1, [p2]: c2 },
      winner: roundWinner
    };

    // Reset current picks for next round and rotate opener suggestion cleanly
    gs.lastOpenerId = openerId;
    gs.nextSuggestedOpenerId = openerId === p1 ? p2 : p1;
    gs._secret.currentPicks = {};
    gs.pickedUserIds = [];

    const s1 = gs.scores[p1] || 0;
    const s2 = gs.scores[p2] || 0;
    const target = gs.winTarget || 3;
    const maxR = gs.maxRounds || 5;

    if (s1 >= target) {
      gs.winner = p1;
      gs.seriesWinner = p1;
    } else if (s2 >= target) {
      gs.winner = p2;
      gs.seriesWinner = p2;
    } else if (gs.round >= maxR && s1 !== s2) {
      gs.winner = s1 > s2 ? p1 : p2;
      gs.seriesWinner = gs.winner;
    } else {
      gs.round += 1;
    }
  }

  return { updated: true };
}

export function selectDrawWord(msg, actorUserId, word) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.drawerId !== actorUserId) return { error: 'Only the drawer can pick a word.' };
  if (gs.phase !== 'picking') return { error: 'Round already started.' };

  const choices = gs._secret?.choices || [];
  const chosen = choices.find((c) => c.toLowerCase() === String(word || '').toLowerCase()) || choices[0] || DRAW_WORDS[0];
  const now = Date.now();
  gs._secret = { word: chosen, choices };
  gs.phase = 'drawing';
  gs.pickEndsAt = null;
  gs.drawStartedAt = now;
  gs.drawEndsAt = now + DRAW_TURN_SECONDS * 1000;
  gs.revealedIndices = [];
  gs.strokes = [];
  gs.guesses = [];
  gs.lastAward = null;
  gs.solved = false;
  gs.revealed = false;
  gs.word = null;
  gs.wordHint = buildDrawHint(chosen, []);
  return { updated: true };
}

export function applyDrawStroke(msg, actorUserId, stroke) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.solved || gs.revealed || gs.phase !== 'drawing') return { error: 'Drawing phase is not active.' };
  if (gs.drawerId !== actorUserId) return { error: 'Only the drawer can draw.' };
  if (!stroke) return { error: 'Empty stroke.' };

  let cleanStroke;
  if (stroke.kind === 'fill') {
    cleanStroke = {
      kind: 'fill',
      color: String(stroke.color || '#38bdf8').substring(0, 20),
      x: Math.max(0, Math.min(799, Math.round(Number(stroke.x) || 0))),
      y: Math.max(0, Math.min(499, Math.round(Number(stroke.y) || 0)))
    };
  } else {
    if (!Array.isArray(stroke.points) || stroke.points.length === 0) return { error: 'Empty stroke.' };
    cleanStroke = {
      kind: 'stroke',
      color: String(stroke.color || '#38bdf8').substring(0, 20),
      width: Math.max(1, Math.min(28, Number(stroke.width) || 4)),
      points: stroke.points.slice(0, 120).map((pt) => ({
        x: Math.max(0, Math.min(800, Math.round(Number(pt.x) || 0))),
        y: Math.max(0, Math.min(500, Math.round(Number(pt.y) || 0)))
      }))
    };
  }

  gs.strokes.push(cleanStroke);
  if (gs.strokes.length > 450) {
    gs.strokes.shift();
  }
  return { updated: true, cleanStroke };
}

export function applyDrawUndo(msg, actorUserId) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.solved || gs.revealed || gs.phase !== 'drawing') return { error: 'Round not active.' };
  if (gs.drawerId !== actorUserId) return { error: 'Only the drawer can undo.' };
  if (!gs.strokes || gs.strokes.length === 0) return { updated: false };
  gs.strokes.pop();
  return { updated: true };
}

export function applyDrawClear(msg, actorUserId) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.phase === 'ended' || gs.solved || gs.revealed || gs.phase !== 'drawing') return { error: 'Round not active.' };
  if (gs.drawerId !== actorUserId) return { error: 'Only the drawer can clear.' };
  gs.strokes = [];
  return { updated: true };
}

export function applyDrawGuess(msg, actorUserId, actorNickname, guessText, revealOnly = false) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (gs.solved || gs.revealed || gs.phase === 'round_over' || gs.phase === 'series_over' || gs.phase === 'ended') {
    return { error: 'Already solved.' };
  }
  if (gs.phase === 'picking') return { error: 'Drawer is still picking a word.' };

  const secretWord = gs._secret?.word || '';

  if (revealOnly && gs.drawerId === actorUserId) {
    finalizeDrawTurn(gs, secretWord, false, null, null);
    return { updated: true };
  }

  if (gs.drawerId === actorUserId) return { error: 'Drawer cannot guess.' };

  const cleanGuess = String(guessText || '').trim().substring(0, 40);
  if (!cleanGuess) return { error: 'Empty guess.' };

  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  const isMatch = cleanGuess.toLowerCase() === secretWord.toLowerCase();
  const isClose = !isMatch && isCloseGuess(cleanGuess, secretWord);
  gs.guesses.push({
    userId: actorUserId,
    nickname: actorNickname || 'Stranger',
    text: isMatch ? 'Guessed the word!' : cleanGuess,
    correct: isMatch,
    isClose,
    timestamp: Date.now()
  });
  if (gs.guesses.length > 60) gs.guesses.shift();

  if (isMatch) {
    finalizeDrawTurn(gs, secretWord, true, actorUserId, actorNickname || 'Stranger');
  }

  return { updated: true, isMatch, isClose };
}

/**
 * Append a live conversation message from either drawer or guesser into the Skribbl panel,
 * blocking accidental secret-word spoilers from the active drawer.
 */
export function applyDrawChatMessage(msg, actorUserId, actorNickname, chatText) {
  if (!msg || msg.gameType !== 'draw_guess') return { error: 'Invalid game.' };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { error: 'Waiting for partner to accept.' };
  const gs = msg.gameState;
  if (!gs || gs.phase === 'ended') return { error: 'Game has already ended.' };

  const cleanText = String(chatText || '').trim().substring(0, 120);
  if (!cleanText) return { error: 'Empty message.' };

  if (gs.drawerId === actorUserId && gs.phase === 'drawing' && !gs.solved && !gs.revealed) {
    const secret = String(gs._secret?.word || '').toLowerCase().trim();
    if (secret && cleanText.toLowerCase().includes(secret)) {
      return { error: 'Shhh! Avoid typing your secret drawing word in chat!', isSpoiler: true };
    }
  }

  if (!msg.participants.includes(actorUserId)) {
    msg.participants.push(actorUserId);
  }

  if (!Array.isArray(gs.guesses)) gs.guesses = [];
  gs.guesses.push({
    userId: actorUserId,
    nickname: actorNickname || 'Stranger',
    text: cleanText,
    isChat: true,
    isDrawerMsg: gs.drawerId === actorUserId,
    correct: false,
    isClose: false,
    timestamp: Date.now()
  });
  if (gs.guesses.length > 60) gs.guesses.shift();

  return { updated: true };
}

/**
 * Permanently end an active Draw & Guess game for both players so they must
 * send a fresh game invite if they want to play again.
 */
export function endChatGame(msg, actorUserId, actorNickname) {
  if (!msg || !msg.isGame) return { error: 'Game not found.' };
  if (msg.gameType === 'draw_guess') {
    return endDrawGame(msg, actorUserId, actorNickname);
  }
  if (msg.gameType === 'memory_flip') {
    const gs = msg.gameState;
    if (!gs || gs.phase === 'ended') return { updated: false };
    const playersMap = gs.players || {};
    const playerIds = Object.keys(playersMap).filter(Boolean);
    if (playerIds.length > 0 && !playerIds.includes(actorUserId)) {
      return { error: 'Not a participant.' };
    }
    const p1 = playerIds[0] || msg.senderUserId;
    const p2 = playerIds[1] || msg.recipientUserId;
    if (p1 && p2) {
      const ss1 = gs.seriesScores?.[p1] || 0;
      const ss2 = gs.seriesScores?.[p2] || 0;
      if (ss1 > 0 || ss2 > 0) {
        const sw = ss1 > ss2 ? p1 : ss2 > ss1 ? p2 : 'tie';
        gs.seriesWinner = sw;
        gs.winner = sw;
      } else if ((gs.scores?.[p1] || 0) > 0 || (gs.scores?.[p2] || 0) > 0) {
        const s1 = gs.scores?.[p1] || 0;
        const s2 = gs.scores?.[p2] || 0;
        gs.winner = s1 > s2 ? p1 : s2 > s1 ? p2 : 'tie';
      }
    }
    gs.phase = 'ended';
    gs.flippedIndices = [];
    gs.mismatchUntil = null;
    gs.epoch = (gs.epoch || 1) + 1;
    gs.endedBy = actorUserId;
    gs.endedByNickname = actorNickname || playersMap[actorUserId] || 'Partner';
    gs.endedAt = Date.now();
    return { updated: true };
  }
  if (['tic_tac_toe', 'rps', 'vibe_sync'].includes(msg.gameType)) {
    const gs = msg.gameState;
    if (!gs || gs.phase === 'ended') return { updated: false };
    const playersMap = gs.players || {};
    const playerIds = Object.keys(playersMap).filter(Boolean);
    if (playerIds.length > 0 && !playerIds.includes(actorUserId)) {
      return { error: 'Not a participant.' };
    }
    gs.phase = 'ended';
    gs.endedBy = actorUserId;
    gs.endedByNickname = actorNickname || playersMap[actorUserId] || 'Partner';
    gs.endedAt = Date.now();
    return { updated: true };
  }
  return { error: 'Ending this game type is not supported.' };
}

export function endDrawGame(msg, actorUserId, actorNickname) {
  if (!msg || !msg.isGame || msg.gameType !== 'draw_guess') {
    return { error: 'Game not found.' };
  }
  const gs = msg.gameState;
  if (!gs || gs.phase === 'ended') {
    return { updated: false };
  }

  const playersMap = gs.players || {};
  const playerIds = Object.keys(playersMap).filter(Boolean);
  if (playerIds.length > 0 && !playerIds.includes(actorUserId)) {
    return { error: 'Not a participant.' };
  }

  const p1 = playerIds[0] || msg.senderUserId;
  const p2 = playerIds[1] || msg.recipientUserId;
  if (p1 && p2 && (gs.scores?.[p1] > 0 || gs.scores?.[p2] > 0)) {
    const s1 = gs.scores?.[p1] || 0;
    const s2 = gs.scores?.[p2] || 0;
    gs.seriesWinner = s1 > s2 ? p1 : s2 > s1 ? p2 : 'tie';
  }

  gs.phase = 'ended';
  gs.endedBy = actorUserId;
  gs.endedByNickname = actorNickname || playersMap[actorUserId] || 'Partner';
  gs.endedAt = Date.now();
  gs.pickEndsAt = null;
  gs.drawEndsAt = null;
  if (gs._secret?.word && !gs.word) {
    gs.word = gs._secret.word;
  }
  gs.revealed = true;

  return { updated: true };
}

export function tickDrawGuessState(msg, now = Date.now()) {
  if (!msg || msg.gameType !== 'draw_guess') return { updated: false, done: true };
  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return { updated: false, done: false };
  const gs = msg.gameState;
  if (!gs || gs.solved || gs.revealed || gs.phase === 'round_over' || gs.phase === 'series_over' || gs.phase === 'ended') {
    return { updated: false, done: true };
  }

  if (gs.phase === 'picking' && gs.pickEndsAt && now >= gs.pickEndsAt) {
    const fallbackWord = (gs._secret?.choices || [])[0] || DRAW_WORDS[0];
    selectDrawWord(msg, gs.drawerId, fallbackWord);
    return { updated: true, done: false };
  }

  if (gs.phase === 'drawing' && gs.drawEndsAt) {
    const secretWord = gs._secret?.word || '';
    const secLeft = Math.ceil((gs.drawEndsAt - now) / 1000);
    if (secLeft <= 0) {
      finalizeDrawTurn(gs, secretWord, false, null, null);
      return { updated: true, done: true };
    }

    const revealableIndices = Array.from(secretWord)
      .map((ch, idx) => (ch !== ' ' ? idx : -1))
      .filter((idx) => idx !== -1 && !(gs.revealedIndices || []).includes(idx));

    const targetHints =
      secLeft <= 20 && secretWord.length >= 5 ? 2 : secLeft <= 45 && secretWord.length >= 4 ? 1 : 0;

    if ((gs.revealedIndices?.length || 0) < targetHints && revealableIndices.length > 0) {
      const pick = revealableIndices[Math.floor(Math.random() * revealableIndices.length)];
      gs.revealedIndices = [...(gs.revealedIndices || []), pick];
      gs.wordHint = buildDrawHint(secretWord, gs.revealedIndices);
      return { updated: true, done: false };
    }
  }

  return { updated: false, done: false };
}

export function isDrawerSpoilerText(messagesList, senderUserId, text) {
  if (!Array.isArray(messagesList) || !text) return false;
  const normalized = String(text).toLowerCase().trim();
  if (!normalized) return false;
  return messagesList.some((m) => {
    if (!m?.isGame || m.gameType !== 'draw_guess') return false;
    if (m.gameState?.phase !== 'drawing' || m.gameState?.drawerId !== senderUserId) return false;
    const secret = String(m.gameState?._secret?.word || '').toLowerCase().trim();
    return secret && normalized.includes(secret);
  });
}

// ==============================================================
// PHASE 3A: PUBLIC TOPIC LOUNGES STATE & HELPERS
// ==============================================================

const loungesStore = new Map();

LOUNGE_DEFINITIONS.forEach((def, index) => {
  const themedPool = LOUNGE_PROMPTS_BY_ID[def.id];
  const initialPrompt = themedPool?.[0] || LOUNGE_POLL_BANK[index % LOUNGE_POLL_BANK.length].prompt;
  const now = Date.now();
  loungesStore.set(def.id, {
    ...def,
    members: new Map(), // userId -> { userId, nickname, age, gender, country, countryCode, countryFlag }
    messages: [
      {
        id: `lounge_welcome_${def.id}`,
        isSystem: true,
        text: `Welcome to ${def.name}! Be chill and click any user to DM.`,
        timestamp: now
      }
    ],
    pinnedPrompt: initialPrompt,
    topicVotes: new Set(),
    topicUpdatedAt: now,
    topicCooldownUntil: 0,
    topicAutoRotateAt: now + LOUNGE_TOPIC_AUTOROTATE_MS
  });
});

export function getTopicVoteThreshold(memberCount = 1) {
  const n = Math.max(1, Number(memberCount) || 1);
  if (n <= 1) return 1;
  if (n <= 4) return 2;
  if (n <= 6) return 3;
  return Math.min(5, Math.ceil(n * 0.5));
}

export function getLoungeTopicMeta(lounge) {
  if (!lounge) return null;
  const votes = lounge.topicVotes instanceof Set ? Array.from(lounge.topicVotes) : [];
  const threshold = getTopicVoteThreshold(lounge.members?.size || 1);
  return {
    pinnedPrompt: lounge.pinnedPrompt,
    topicVotes: votes,
    topicVoteCount: votes.length,
    topicVoteThreshold: threshold,
    topicCooldownUntil: lounge.topicCooldownUntil || 0,
    topicAutoRotateAt: lounge.topicAutoRotateAt || 0
  };
}

function pickNextLoungePrompt(lounge) {
  const pool = LOUNGE_PROMPTS_BY_ID[lounge.id] || LOUNGE_POLL_BANK.map((p) => p.prompt);
  const filtered = pool.filter((p) => p !== lounge.pinnedPrompt);
  const candidates = filtered.length > 0 ? filtered : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function applyLoungeTopicChange(lounge, nextPrompt, systemText, now = Date.now()) {
  lounge.pinnedPrompt = nextPrompt;
  if (!(lounge.topicVotes instanceof Set)) lounge.topicVotes = new Set();
  lounge.topicVotes.clear();
  lounge.topicUpdatedAt = now;
  lounge.topicCooldownUntil = now + LOUNGE_TOPIC_COOLDOWN_MS;
  lounge.topicAutoRotateAt = now + LOUNGE_TOPIC_AUTOROTATE_MS;

  const systemMessage = {
    id: `lmsg_topic_${now}_${Math.random().toString(36).substring(2, 6)}`,
    loungeId: lounge.id,
    isSystem: true,
    text: systemText,
    timestamp: now
  };
  lounge.messages.push(systemMessage);
  if (lounge.messages.length > 100) {
    lounge.messages.shift();
  }

  return {
    switched: true,
    systemMessage,
    ...getLoungeTopicMeta(lounge)
  };
}

export function getLounge(loungeId) {
  return loungesStore.get(loungeId);
}

export function getLoungesSummary() {
  return Array.from(loungesStore.values()).map((l) => ({
    id: l.id,
    name: l.name,
    tag: l.tag,
    icon: l.icon,
    description: l.description,
    accent: l.accent,
    memberCount: l.members.size,
    pinnedPrompt: l.pinnedPrompt,
    messageCount: l.messages.length
  }));
}

export function joinLoungeMember(loungeId, userMeta) {
  const lounge = loungesStore.get(loungeId);
  if (!lounge || !userMeta?.userId) return null;

  // Remove user from any other lounge first
  leaveAllLounges(userMeta.userId);

  lounge.members.set(userMeta.userId, {
    userId: userMeta.userId,
    nickname: userMeta.nickname,
    age: userMeta.age,
    gender: userMeta.gender,
    country: userMeta.country,
    countryCode: userMeta.countryCode,
    countryFlag: userMeta.countryFlag
  });

  if (!lounge.topicAutoRotateAt) {
    lounge.topicAutoRotateAt = Date.now() + LOUNGE_TOPIC_AUTOROTATE_MS;
  }

  return {
    id: lounge.id,
    name: lounge.name,
    tag: lounge.tag,
    icon: lounge.icon,
    description: lounge.description,
    accent: lounge.accent,
    members: Array.from(lounge.members.values()),
    messages: lounge.messages,
    ...getLoungeTopicMeta(lounge)
  };
}

export function leaveAllLounges(userId) {
  if (!userId) return [];
  const leftIds = [];
  for (const [id, lounge] of loungesStore.entries()) {
    if (lounge.members.has(userId)) {
      lounge.members.delete(userId);
      if (lounge.topicVotes instanceof Set) {
        lounge.topicVotes.delete(userId);
      }
      leftIds.push(id);
    }
  }
  return leftIds;
}

export function addLoungeMessage(loungeId, msg) {
  const lounge = loungesStore.get(loungeId);
  if (!lounge) return null;
  lounge.messages.push(msg);
  if (lounge.messages.length > 100) {
    lounge.messages.shift();
  }
  return msg;
}

export function toggleLoungeReaction(loungeId, messageId, userId, emoji) {
  const lounge = loungesStore.get(loungeId);
  if (!lounge) return null;
  const msg = lounge.messages.find((m) => m.id === messageId);
  if (!msg || msg.isSystem) return null;

  if (!msg.reactions) msg.reactions = {};
  if (!Array.isArray(msg.reactions[emoji])) msg.reactions[emoji] = [];

  const idx = msg.reactions[emoji].indexOf(userId);
  if (idx === -1) {
    msg.reactions[emoji].push(userId);
  } else {
    msg.reactions[emoji].splice(idx, 1);
    if (msg.reactions[emoji].length === 0) {
      delete msg.reactions[emoji];
    }
  }
  return { messageId, reactions: msg.reactions };
}

export function voteLoungeTopic(loungeId, userId, now = Date.now()) {
  const lounge = loungesStore.get(loungeId);
  if (!lounge || !userId) return null;
  if (!lounge.members.has(userId)) {
    return { error: 'Join the lounge first to vote on a new topic.' };
  }

  if (lounge.topicCooldownUntil && now < lounge.topicCooldownUntil) {
    const waitSec = Math.max(1, Math.ceil((lounge.topicCooldownUntil - now) / 1000));
    return { cooldown: true, waitSec, ...getLoungeTopicMeta(lounge) };
  }

  if (!(lounge.topicVotes instanceof Set)) {
    lounge.topicVotes = new Set();
  }
  if (lounge.topicVotes.has(userId)) {
    lounge.topicVotes.delete(userId);
  } else {
    lounge.topicVotes.add(userId);
  }

  const threshold = getTopicVoteThreshold(lounge.members.size);
  if (lounge.topicVotes.size >= threshold) {
    const nextPrompt = pickNextLoungePrompt(lounge);
    return applyLoungeTopicChange(lounge, nextPrompt, `🎲 Room voted for a new topic: "${nextPrompt}"`, now);
  }

  return {
    switched: false,
    ...getLoungeTopicMeta(lounge)
  };
}

export function rotateStaleLoungeTopics(now = Date.now()) {
  const rotated = [];
  for (const lounge of loungesStore.values()) {
    if (lounge.members.size > 0 && lounge.topicAutoRotateAt && now >= lounge.topicAutoRotateAt) {
      const nextPrompt = pickNextLoungePrompt(lounge);
      const res = applyLoungeTopicChange(lounge, nextPrompt, `⏳ Fresh auto-topic: "${nextPrompt}"`, now);
      rotated.push({ loungeId: lounge.id, ...res });
    }
  }
  return rotated;
}

export function rollLoungePrompt(loungeId) {
  const lounge = loungesStore.get(loungeId);
  if (!lounge) return null;
  const nextPrompt = pickNextLoungePrompt(lounge);
  return applyLoungeTopicChange(lounge, nextPrompt, `🎲 Topic updated: "${nextPrompt}"`, Date.now());
}

// ==============================================================
// PHASE 3B: MUTUAL SAVE VIBE & RECONNECT PASS REGISTRY
// ==============================================================

// vibePass -> { vibePass, userId, nickname, age, gender, country, countryCode, countryFlag, isOnline, lastSeen }
export const vibePassesRegistry = new Map();
// userId -> vibePass
export const userIdToVibePass = new Map();
// bondKey (sorted passes "PASSA::PASSB") -> { bondId, passes: [passA, passB], createdAt }
export const vibeBondsRegistry = new Map();
// pending save requests: sorted userId key -> Set<requesterUserId>
export const pendingVibeRequests = new Map();

export function registerUserVibePass(userObj, rawVibePass) {
  let vibePass = (typeof rawVibePass === 'string' && rawVibePass.trim().startsWith('VIBE-'))
    ? rawVibePass.trim().toUpperCase().substring(0, 24)
    : generateVibePassCode();

  // Prevent two simultaneously active tabs/users from sharing the same vibePass
  const existingPassRec = vibePassesRegistry.get(vibePass);
  if (existingPassRec && existingPassRec.isOnline && existingPassRec.userId && existingPassRec.userId !== userObj.userId) {
    vibePass = generateVibePassCode();
  }

  const meta = upsertVibePassRecord(userObj, vibePass);

  userIdToVibePass.set(userObj.userId, vibePass);
  vibePassesRegistry.set(vibePass, {
    vibePass,
    userId: userObj.userId,
    nickname: userObj.nickname,
    age: userObj.age,
    gender: userObj.gender,
    country: userObj.country,
    countryCode: userObj.countryCode,
    countryFlag: userObj.countryFlag,
    streakDays: meta.streakDays,
    sparks: meta.sparks,
    auraStyle: meta.auraStyle,
    boostUntil: meta.boostUntil,
    isOnline: true,
    lastSeen: Date.now()
  });

  return { vibePass, meta };
}

export function markVibePassOffline(userId) {
  const pass = userIdToVibePass.get(userId);
  if (!pass) return;
  const rec = vibePassesRegistry.get(pass);
  if (rec && rec.userId === userId) {
    rec.isOnline = false;
    rec.lastSeen = Date.now();
  }
}

export function getBondKey(passA, passB) {
  return [passA, passB].sort().join('::');
}

export function isMutualVibeByUserIds(userIdA, userIdB) {
  const passA = userIdToVibePass.get(userIdA);
  const passB = userIdToVibePass.get(userIdB);
  if (!passA || !passB) return false;
  return vibeBondsRegistry.has(getBondKey(passA, passB));
}

export const VIBE_EXPIRY_MS = 2 * 24 * 60 * 60 * 1000; // 2 days

function isPassExpiredForBond(pass, bondCreatedAt = 0, now = Date.now()) {
  const info = vibePassesRegistry.get(pass);
  if (!info) return now - bondCreatedAt > VIBE_EXPIRY_MS;
  if (info.isOnline) return false;
  const lastSeen = info.lastSeen || bondCreatedAt || 0;
  return lastSeen > 0 && now - lastSeen > VIBE_EXPIRY_MS;
}

export function pruneExpiredVibes(now = Date.now()) {
  let removed = 0;
  for (const [bondKey, bond] of vibeBondsRegistry.entries()) {
    const [pA, pB] = bond.passes || [];
    if (
      isPassExpiredForBond(pA, bond.createdAt, now) ||
      isPassExpiredForBond(pB, bond.createdAt, now)
    ) {
      vibeBondsRegistry.delete(bondKey);
      deleteVibeBondDb(bondKey);
      removed += 1;
    }
  }
  return removed;
}

export function getSavedVibesForPass(myPass, knownSavedPasses = []) {
  pruneExpiredVibes();
  const results = new Map();
  const now = Date.now();

  // Check server-side bonds
  for (const bond of vibeBondsRegistry.values()) {
    if (bond.passes.includes(myPass)) {
      const otherPass = bond.passes.find((p) => p !== myPass);
      if (otherPass && !isPassExpiredForBond(otherPass, bond.createdAt, now)) {
        const info = vibePassesRegistry.get(otherPass);
        results.set(otherPass, {
          vibePass: otherPass,
          bondId: bond.bondId,
          createdAt: bond.createdAt,
          userId: info?.userId || null,
          nickname: info?.nickname || 'Saved Vibe',
          age: info?.age || '22',
          gender: info?.gender || 'male',
          country: info?.country || 'India',
          countryCode: info?.countryCode || 'IN',
          countryFlag: info?.countryFlag || '🇮🇳',
          isOnline: !!info?.isOnline
        });
      }
    }
  }

  // Also hydrate non-expired passes saved in client localStorage (after server restart)
  if (Array.isArray(knownSavedPasses)) {
    knownSavedPasses.forEach((p) => {
      if (!p || p === myPass) return;
      if (isPassExpiredForBond(p, now, now)) return;
      const info = vibePassesRegistry.get(p);
      if (info && !results.has(p)) {
        results.set(p, {
          vibePass: p,
          bondId: getBondKey(myPass, p),
          userId: info.userId,
          nickname: info.nickname,
          age: info.age,
          gender: info.gender,
          country: info.country,
          countryCode: info.countryCode,
          countryFlag: info.countryFlag,
          isOnline: !!info.isOnline
        });
      }
    });
  }

  return Array.from(results.values());
}

// ==============================================================
// PHASE 4: VIBE COMPLIMENTS, BADGES & MUTUAL BOND HELPER
// ==============================================================

export const BADGE_TYPES = [
  { id: 'funny', label: 'Funny', icon: '😂' },
  { id: 'listener', label: 'Good Listener', icon: '🎧' },
  { id: 'voice', label: 'Great Voice', icon: '🎙️' },
  { id: 'energy', label: 'High Energy', icon: '🔥' },
  { id: 'respectful', label: 'Respectful', icon: '✨' }
];

// vibePass -> { funny: 0, listener: 0, voice: 0, energy: 0, respectful: 0 }
const vibeBadgesRegistry = new Map();
// `${giverPass}::${receiverPass}::${badgeId}` -> timestamp
const badgeGivenGuard = new Set();

export function getBadgesForPass(vibePass) {
  if (!vibePass) return {};
  return vibeBadgesRegistry.get(vibePass) || {};
}

export function getBadgesForUserId(userId) {
  const pass = userIdToVibePass.get(userId);
  return pass ? getBadgesForPass(pass) : {};
}

export function giveVibeBadge(giverUserId, receiverUserId, badgeId) {
  const badgeObj = BADGE_TYPES.find((b) => b.id === badgeId);
  if (!badgeObj) return { error: 'Invalid badge type.' };
  if (!giverUserId || !receiverUserId || giverUserId === receiverUserId) {
    return { error: 'Cannot award badge to this user.' };
  }
  const giverPass = userIdToVibePass.get(giverUserId) || giverUserId;
  const receiverPass = userIdToVibePass.get(receiverUserId) || receiverUserId;

  const guardKey = `${giverPass}::${receiverPass}::${badgeId}`;
  if (badgeGivenGuard.has(guardKey)) {
    return {
      alreadyGiven: true,
      badges: getBadgesForPass(receiverPass),
      badgeLabel: badgeObj.label,
      badgeIcon: badgeObj.icon
    };
  }
  badgeGivenGuard.add(guardKey);

  const current = vibeBadgesRegistry.get(receiverPass) || {};
  const updated = {
    ...current,
    [badgeId]: (current[badgeId] || 0) + 1
  };
  vibeBadgesRegistry.set(receiverPass, updated);
  incrementBadgeDb(receiverPass, badgeId);
  addSparks(receiverPass, 25);
  return {
    awarded: true,
    badges: updated,
    receiverPass,
    badgeLabel: badgeObj.label,
    badgeIcon: badgeObj.icon
  };
}

export function createMutualVibeBondByUsers(userIdA, userIdB) {
  const passA = userIdToVibePass.get(userIdA);
  const passB = userIdToVibePass.get(userIdB);
  if (!passA || !passB) return null;

  const bondKey = getBondKey(passA, passB);
  const existing = vibeBondsRegistry.get(bondKey);
  const bond = existing || {
    bondId: bondKey,
    passes: [passA, passB].sort(),
    createdAt: Date.now()
  };
  vibeBondsRegistry.set(bondKey, bond);
  saveVibeBondDb(bond.bondId, bond.passes[0], bond.passes[1], bond.createdAt);
  return { bond, passA, passB };
}

// Hydrate SQLite records into in-memory registries on boot
(function hydrateFromSqlite() {
  try {
    loadAllVibePassesDb().forEach((row) => {
      vibePassesRegistry.set(row.vibe_pass, {
        vibePass: row.vibe_pass,
        userId: null,
        nickname: row.nickname,
        age: row.age,
        gender: row.gender,
        country: row.country,
        countryCode: row.country_code,
        countryFlag: row.country_flag,
        streakDays: row.streak_days,
        sparks: row.sparks,
        auraStyle: row.aura_style,
        boostUntil: row.boost_until,
        isOnline: false,
        lastSeen: row.last_seen
      });
    });

    loadAllVibeBondsDb().forEach((b) => {
      vibeBondsRegistry.set(b.bond_id, {
        bondId: b.bond_id,
        passes: [b.pass_a, b.pass_b],
        createdAt: b.created_at
      });
    });

    loadAllBadgesDb().forEach((row) => {
      const curr = vibeBadgesRegistry.get(row.vibe_pass) || {};
      curr[row.badge_id] = row.count;
      vibeBadgesRegistry.set(row.vibe_pass, curr);
    });

    pruneExpiredVibes();
  } catch (e) {
    console.error('[Hydrate SQLite error]', e);
  }
})();

// ==============================================================
// PHASE 7: DAILY PROMPT & VIBE RADAR COMPATIBILITY
// ==============================================================

const DAILY_PROMPTS = [
  "What is a small habit that completely changed your mood this year?",
  "If you could teleport to one city tonight just for street food, where?",
  "What song instantly puts you in a main-character mood?",
  "Tell a stranger something you're secretly proud of lately.",
  "What is one green flag you notice within the first 2 minutes of talking?",
  "Night owl confession: what do you think about when you can't sleep?",
  "What's a movie or show everyone loves that you just couldn't finish?"
];

export function getDailyPrompt() {
  const dayNum = Math.floor(Date.now() / 86400000);
  return DAILY_PROMPTS[dayNum % DAILY_PROMPTS.length];
}

export function computeVibeRadarForUser(myUserId, onlineUsers) {
  const myPass = userIdToVibePass.get(myUserId);
  if (!myPass) return [];
  const myAnswers = getVibeSyncProfileDb(myPass);
  const myKeys = Object.keys(myAnswers);
  if (myKeys.length === 0) return [];

  const matches = [];
  for (const u of onlineUsers) {
    if (!u.isOnline || u.userId === myUserId) continue;
    const theirPass = userIdToVibePass.get(u.userId);
    if (!theirPass) continue;
    const theirAnswers = getVibeSyncProfileDb(theirPass);

    let shared = 0;
    let same = 0;
    for (const k of myKeys) {
      if (theirAnswers[k] !== undefined) {
        shared += 1;
        if (theirAnswers[k] === myAnswers[k]) same += 1;
      }
    }
    if (shared > 0) {
      const compatibilityPct = Math.round((same / shared) * 100);
      matches.push({
        userId: u.userId,
        nickname: u.nickname,
        age: u.age,
        gender: u.gender,
        country: u.country,
        countryCode: u.countryCode,
        compatibilityPct,
        sharedQuestions: shared
      });
    }
  }

  return matches
    .sort((a, b) => b.compatibilityPct - a.compatibilityPct || b.sharedQuestions - a.sharedQuestions)
    .slice(0, 5);
}

export { getVibePassMeta, addSparks, setAuraStyle, activateSpotlightBoost };


