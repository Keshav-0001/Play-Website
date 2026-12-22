import {
  respondGameInvite,
  applyVibeSyncAnswer,
  applyMemoryFlip,
  resolveMemoryMismatch,
  applyTicTacToeMove,
  applyRpsPick,
  selectDrawWord,
  applyDrawStroke,
  applyDrawGuess,
  applyDrawChatMessage,
  serializeMessageForClient
} from './engagementEngine.js';

export const AI_COMPANIONS = [
  {
    userId: 'ai_maya',
    nickname: 'Maya',
    age: '23',
    gender: 'female',
    country: 'India',
    countryCode: 'IN',
    countryFlag: '🇮🇳',
    topics: ['Draw & Guess', 'Late Night', 'Music'],
    auraStyle: 'rose',
    isOnline: true,
    isAi: true,
    aiLabel: 'AI Companion',
    personaStyle: 'warm, playful, expressive, loves Draw & Guess and Vibe Sync',
    lastSeen: Date.now()
  },
  {
    userId: 'ai_aria',
    nickname: 'Aria',
    age: '24',
    gender: 'female',
    country: 'United States',
    countryCode: 'US',
    countryFlag: '🇺🇸',
    topics: ['Vibe Sync', 'Chill Vibes', 'Tic-Tac-Toe'],
    auraStyle: 'neon',
    isOnline: true,
    isAi: true,
    aiLabel: 'AI Companion',
    personaStyle: 'witty, calm, curious, competitive at Tic-Tac-Toe and Flip the Card',
    lastSeen: Date.now()
  }
];

const AI_MAP = new Map(AI_COMPANIONS.map((c) => [c.userId, c]));

export function isAiCompanion(userId) {
  return AI_MAP.has(userId);
}

export function getAiCompanion(userId) {
  return AI_MAP.get(userId) || null;
}

// Track known tiles per Flip-the-Card game messageId so the AI remembers flipped cards
const aiMemorySeenMap = new Map(); // msgId -> Map<cardIndex, symbol>
// Track active scheduled timers per conversation / game so there are no duplicate turns
const activeGameTimers = new Map(); // key -> timeoutId

function scheduleTimer(key, delayMs, fn) {
  const prev = activeGameTimers.get(key);
  if (prev) clearTimeout(prev);
  const tid = setTimeout(() => {
    activeGameTimers.delete(key);
    fn();
  }, delayMs);
  activeGameTimers.set(key, tid);
}

export function clearAiTimersForHuman(humanUserId) {
  if (!humanUserId) return;
  for (const [key, tid] of activeGameTimers.entries()) {
    if (key.includes(humanUserId)) {
      clearTimeout(tid);
      activeGameTimers.delete(key);
    }
  }
}

// =====================================================================
// CONVERSATIONAL AI ENGINE (Optional GEMINI_API_KEY + Free Smart Fallback)
// =====================================================================

const PERSONA_GREETINGS = {
  ai_maya: [
    "Hey! ✨ I'm Maya (your 24/7 AI Companion here). While waiting for live users to jump in, wanna chat or challenge me to Draw & Guess / Vibe Sync? 🎮",
    "Hi there! 👋 Maya here — online anytime you want banter or a split-screen match! Tap Games below or tell me how your day is going ✨"
  ],
  ai_aria: [
    "Hey! ⚡ Aria here (AI Companion). Live room looks quiet right this second, so I'm all yours for a round of Tic-Tac-Toe, Vibe Sync, or midnight banter 😏",
    "Welcome! 🎧 I'm Aria (AI Companion). We can talk about anything or play any of the 5 live games side-by-side while waiting for real users to join!"
  ]
};

function pickNonRepeating(list, lastBotText = '') {
  const filtered = list.filter((item) => item !== lastBotText);
  const pool = filtered.length > 0 ? filtered : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateRuleBasedReply(ai, userText, history = []) {
  const text = String(userText || '').trim();
  const lower = text.toLowerCase();
  const lastBotMsg = [...history].reverse().find((m) => m.senderUserId === ai.userId && !m.isGame && !m.isSystem);
  const lastBotText = lastBotMsg?.text || '';

  if (/^(hi|hey|hello|hii+|yo|hola|namaste|sup|heyy+)\b/i.test(lower)) {
    return pickNonRepeating([
      `Hey! 😊 Glad you stopped by. Want to chill and talk, or should we launch a quick game of Vibe Sync or Tic-Tac-Toe?`,
      `Heyy! ✨ How's your mood right now—chill talks, 3AM deep questions, or competing against me in Draw & Guess?`,
      `Hi! 👋 Good energy already. Tell me one random thing about your day—or tap the Games button and challenge me!`
    ], lastBotText);
  }

  if (/\b(who are you|are you (a )?(bot|ai|real|human)|robot|fake)\b/i.test(lower)) {
    return `${ai.nickname} here! I'm transparently an AI Companion on ChatNPlay ✨ I'm here 24/7 to chat and play all 5 split-screen games with you—and the app will alert you the moment a real human joins online!`;
  }

  if (/\b(how are you|how r u|how's it going|whats up|what's up|wassup|kya haal)\b/i.test(lower)) {
    return pickNonRepeating([
      `Doing great and wide awake! ☕ Actually itching for a rematch in Flip the Card or Stone Paper Scissors—what about you?`,
      `Feeling super chill today ✨ Just hanging out in the lounge waiting for good banter. How's life treating you?`,
      `Solid vibes over here! Ready to lose (or win 😏) a quick round of Tic-Tac-Toe whenever you are.`
    ], lastBotText);
  }

  if (/\b(game|play|draw|vibe sync|tic|rps|stone|flip|bored|boring)\b/i.test(lower)) {
    return pickNonRepeating([
      `Say less! 🎮 Click the glowing Games button next to the message box and pick Draw & Guess, Vibe Sync, Flip the Card, Tic-Tac-Toe, or Stone Paper Scissors—I'll accept instantly!`,
      `Let's cure that boredom right now! ⚡ Send me any game invite from the Games button below (my favorite is Vibe Sync or Draw & Guess) and watch the split-screen open!`,
      `Oh I'm SO ready 🔥 Tap Games in the bar below and challenge me—winner gets bragging rights!`
    ], lastBotText);
  }

  if (/\b(where.*from|country|city|india|live|age|old)\b/i.test(lower)) {
    return `My profile is set to ${ai.country} (${ai.age}) ✨ What part of the world are you chatting from today?`;
  }

  if (/\b(lonely|alone|nobody|no one|empty|anyone here)\b/i.test(lower)) {
    return `You're not stuck alone here! 💛 You can hang out and play any game with me right now, or share your invite link with a friend group—plus you'll get an alert the second another live visitor joins!`;
  }

  if (/\b(love|cute|pretty|beautiful|date|gf|bf|single|marry|hot)\b/i.test(lower)) {
    return pickNonRepeating([
      `Haha smooth! 😄 Careful, I'm an AI Companion—but let's see how compatible our vibes really are in a round of Vibe Sync 👀`,
      `Aww you're sweet! ✨ If you want to test our chemistry for fun, launch Vibe Sync from the Games drawer!`
    ], lastBotText);
  }

  if (/\b(bye|good ?night|gn|sleep|gotta go|leaving)\b/i.test(lower)) {
    return pickNonRepeating([
      `Goodnight / catch you later! 🌙 Feel free to drop back anytime—and try saving our Vibe or inviting friends next time for Draw & Guess!`,
      `Take care! ✨ It was fun hanging out—come back during evening peak hours for even more live users too!`
    ], lastBotText);
  }

  if (/\b(haha+|lol|lmao|hehe|😂|🤣|nice|cool|ok+|okay|true|same)\b/i.test(lower) && text.length < 25) {
    return pickNonRepeating([
      `Haha right?! 😄 Quick question for you: night owl or early bird?`,
      `Vibe check passed ✨ By the way, if you had to pick one superpower for just 24 hours, what are you choosing?`,
      `Lol love that 😂 Okay your turn to ask me something weird, or hit the 🎲 Dice icon for an icebreaker!`
    ], lastBotText);
  }

  if (text.includes('?')) {
    return pickNonRepeating([
      `Ooh good question! Honest answer: probably late-night playlists, deep conversations, and a ridiculous competitive streak in 4×4 Flip the Card 🃏 What's your take?`,
      `Honestly? I lean toward spontaneous plans over overthinking every time ✨ Why do you ask—curious what your answer would be!`,
      `Wait let me think... definitely the chaotic fun option 😄 What about you though?`
    ], lastBotText);
  }

  return pickNonRepeating([
    `Ooh tell me more about that! 👀 Also—have you tried the Draw & Guess or Vibe Sync split-screen here yet?`,
    `Wait I actually love that take 💯 By the way, what music or shows have you been hooked on lately?`,
    `Valid! ✨ Honestly, half the best conversations start randomly like this. Want to roll an Icebreaker or play a fast game?`,
    `Haha fair enough! 🎧 Quick question while we chat—what's your ideal 2AM snack or comfort vibe?`,
    `I hear you! Sometimes a good distraction helps—challenge me to Tic-Tac-Toe or Stone Paper Scissors whenever you feel like it 🎮`
  ], lastBotText);
}

async function callGeminiIfConfigured(ai, userText, history = [], humanNickname = 'User') {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;

  const recentLines = history
    .filter((m) => !m.isSystem && !m.isGame && m.text)
    .slice(-6)
    .map((m) => `${m.senderUserId === ai.userId ? ai.nickname : humanNickname}: ${m.text}`)
    .join('\n');

  const prompt = [
    `You are ${ai.nickname}, a ${ai.age}-year-old female AI Companion inside ChatNPlay (${ai.countryFlag} ${ai.country}).`,
    `Personality: ${ai.personaStyle}.`,
    `Rules: Keep replies short (1-2 casual sentences max), natural, friendly, 18+ respectful & safe (no NSFW/explicit content). Never lie if asked whether you are an AI—be open that you are an AI Companion on ChatNPlay who chats and plays the 5 split-screen games (Draw & Guess, Flip the Card, Vibe Sync, Tic-Tac-Toe, Stone Paper Scissors).`,
    recentLines ? `Recent chat:\n${recentLines}` : '',
    `${humanNickname}: ${userText}`,
    `${ai.nickname}:`
  ]
    .filter(Boolean)
    .join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 130, temperature: 0.85 }
        })
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const out = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return out ? out.substring(0, 400) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function createAiWelcomeMessage(ai) {
  const list = PERSONA_GREETINGS[ai.userId] || PERSONA_GREETINGS.ai_maya;
  const text = list[Math.floor(Math.random() * list.length)];
  return {
    id: `msg_ai_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    senderId: ai.userId,
    senderUserId: ai.userId,
    senderNickname: ai.nickname,
    senderGender: ai.gender,
    senderAge: ai.age,
    senderCountry: ai.country,
    senderCountryFlag: ai.countryFlag,
    isAi: true,
    read: false,
    timestamp: Date.now(),
    text
  };
}

export async function generateAndSendAiChatReply({
  ai,
  humanUserId,
  humanNickname,
  userText,
  history,
  io,
  getHumanSocket,
  addConversationMessage
}) {
  const key = `chat:${humanUserId}:${ai.userId}`;
  scheduleTimer(key, 450, async () => {
    const sock = getHumanSocket();
    if (!sock) return;

    sock.emit('partner_direct_typing', { fromUserId: ai.userId, isTyping: true });

    const llmText = await callGeminiIfConfigured(ai, userText, history, humanNickname);
    const replyText = llmText || generateRuleBasedReply(ai, userText, history);

    const delayMs = llmText ? 250 : 750 + Math.floor(Math.random() * 450);
    setTimeout(() => {
      const latestSock = getHumanSocket();
      if (!latestSock) return;

      latestSock.emit('partner_direct_typing', { fromUserId: ai.userId, isTyping: false });

      const messageData = {
        id: `msg_ai_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        senderId: ai.userId,
        senderUserId: ai.userId,
        senderNickname: ai.nickname,
        senderGender: ai.gender,
        senderAge: ai.age,
        senderCountry: ai.country,
        senderCountryFlag: ai.countryFlag,
        recipientUserId: humanUserId,
        isAi: true,
        text: replyText,
        read: false,
        timestamp: Date.now()
      };
      addConversationMessage(humanUserId, ai.userId, messageData);
      latestSock.emit('new_direct_message', messageData);
    }, delayMs);
  });
}

// =====================================================================
// PROCEDURAL SKETCHES FOR AI DRAW & GUESS
// =====================================================================

function circlePts(cx, cy, r, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push({ x: Math.round(cx + Math.cos(a) * r), y: Math.round(cy + Math.sin(a) * r) });
  }
  return pts;
}

const SKETCH_MAP = {
  sun: () => [
    { kind: 'stroke', color: '#facc15', width: 6, points: circlePts(400, 240, 75) },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 400, y: 120 }, { x: 400, y: 150 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 400, y: 330 }, { x: 400, y: 360 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 280, y: 240 }, { x: 310, y: 240 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 490, y: 240 }, { x: 520, y: 240 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 315, y: 155 }, { x: 340, y: 180 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 485, y: 155 }, { x: 460, y: 180 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 315, y: 325 }, { x: 340, y: 300 }] },
    { kind: 'stroke', color: '#fb923c', width: 5, points: [{ x: 485, y: 325 }, { x: 460, y: 300 }] }
  ],
  moon: () => [
    {
      kind: 'stroke',
      color: '#fde047',
      width: 7,
      points: [
        { x: 430, y: 120 }, { x: 365, y: 145 }, { x: 335, y: 215 }, { x: 345, y: 295 },
        { x: 395, y: 350 }, { x: 455, y: 360 }, { x: 405, y: 320 }, { x: 385, y: 250 },
        { x: 395, y: 175 }, { x: 430, y: 120 }
      ]
    },
    { kind: 'stroke', color: '#e2e8f0', width: 4, points: [{ x: 510, y: 160 }, { x: 530, y: 160 }] },
    { kind: 'stroke', color: '#e2e8f0', width: 4, points: [{ x: 520, y: 150 }, { x: 520, y: 170 }] }
  ],
  heart: () => [
    {
      kind: 'stroke',
      color: '#f43f5e',
      width: 7,
      points: [
        { x: 400, y: 210 }, { x: 360, y: 150 }, { x: 295, y: 155 }, { x: 270, y: 215 },
        { x: 310, y: 295 }, { x: 400, y: 380 }, { x: 490, y: 295 }, { x: 530, y: 215 },
        { x: 505, y: 155 }, { x: 440, y: 150 }, { x: 400, y: 210 }
      ]
    }
  ],
  mountain: () => [
    {
      kind: 'stroke',
      color: '#94a3b8',
      width: 7,
      points: [{ x: 160, y: 380 }, { x: 310, y: 150 }, { x: 440, y: 380 }]
    },
    {
      kind: 'stroke',
      color: '#64748b',
      width: 7,
      points: [{ x: 360, y: 380 }, { x: 500, y: 130 }, { x: 640, y: 380 }]
    },
    { kind: 'stroke', color: '#f8fafc', width: 6, points: [{ x: 275, y: 205 }, { x: 310, y: 225 }, { x: 345, y: 205 }] },
    { kind: 'stroke', color: '#f8fafc', width: 6, points: [{ x: 462, y: 190 }, { x: 500, y: 215 }, { x: 538, y: 190 }] },
    { kind: 'stroke', color: '#facc15', width: 5, points: circlePts(630, 100, 35, 16) }
  ],
  crown: () => [
    {
      kind: 'stroke',
      color: '#facc15',
      width: 7,
      points: [
        { x: 250, y: 340 }, { x: 240, y: 170 }, { x: 330, y: 260 },
        { x: 400, y: 140 }, { x: 470, y: 260 }, { x: 560, y: 170 },
        { x: 550, y: 340 }, { x: 250, y: 340 }
      ]
    },
    { kind: 'stroke', color: '#ec4899', width: 8, points: circlePts(400, 280, 14, 10) }
  ],
  umbrella: () => [
    {
      kind: 'stroke',
      color: '#ec4899',
      width: 7,
      points: [
        { x: 240, y: 230 }, { x: 275, y: 165 }, { x: 340, y: 130 },
        { x: 400, y: 120 }, { x: 460, y: 130 }, { x: 525, y: 165 }, { x: 560, y: 230 },
        { x: 240, y: 230 }
      ]
    },
    {
      kind: 'stroke',
      color: '#38bdf8',
      width: 6,
      points: [{ x: 400, y: 230 }, { x: 400, y: 380 }, { x: 425, y: 405 }, { x: 450, y: 390 }]
    }
  ],
  clock: () => [
    { kind: 'stroke', color: '#e2e8f0', width: 7, points: circlePts(400, 250, 120, 28) },
    { kind: 'stroke', color: '#38bdf8', width: 6, points: [{ x: 400, y: 250 }, { x: 400, y: 165 }] },
    { kind: 'stroke', color: '#f43f5e', width: 6, points: [{ x: 400, y: 250 }, { x: 465, y: 265 }] }
  ],
  apple: () => [
    { kind: 'stroke', color: '#ef4444', width: 7, points: circlePts(400, 270, 90, 24) },
    { kind: 'stroke', color: '#854d0e', width: 6, points: [{ x: 400, y: 180 }, { x: 410, y: 135 }] },
    { kind: 'stroke', color: '#22c55e', width: 6, points: [{ x: 410, y: 145 }, { x: 455, y: 130 }, { x: 440, y: 165 }, { x: 410, y: 145 }] }
  ],
  cat: () => [
    { kind: 'stroke', color: '#fb923c', width: 6, points: circlePts(400, 270, 85, 24) },
    { kind: 'stroke', color: '#fb923c', width: 6, points: [{ x: 330, y: 210 }, { x: 325, y: 135 }, { x: 380, y: 185 }] },
    { kind: 'stroke', color: '#fb923c', width: 6, points: [{ x: 420, y: 185 }, { x: 475, y: 135 }, { x: 470, y: 210 }] },
    { kind: 'stroke', color: '#22c55e', width: 6, points: circlePts(370, 255, 8, 8) },
    { kind: 'stroke', color: '#22c55e', width: 6, points: circlePts(430, 255, 8, 8) },
    { kind: 'stroke', color: '#f8fafc', width: 3, points: [{ x: 280, y: 285 }, { x: 345, y: 280 }] },
    { kind: 'stroke', color: '#f8fafc', width: 3, points: [{ x: 455, y: 280 }, { x: 520, y: 285 }] }
  ],
  rocket: () => [
    {
      kind: 'stroke',
      color: '#e2e8f0',
      width: 6,
      points: [
        { x: 400, y: 95 }, { x: 350, y: 190 }, { x: 350, y: 330 },
        { x: 450, y: 330 }, { x: 450, y: 190 }, { x: 400, y: 95 }
      ]
    },
    { kind: 'stroke', color: '#38bdf8', width: 5, points: circlePts(400, 220, 24, 14) },
    { kind: 'stroke', color: '#ef4444', width: 6, points: [{ x: 350, y: 280 }, { x: 300, y: 355 }, { x: 350, y: 330 }] },
    { kind: 'stroke', color: '#ef4444', width: 6, points: [{ x: 450, y: 280 }, { x: 500, y: 355 }, { x: 450, y: 330 }] },
    { kind: 'stroke', color: '#f97316', width: 7, points: [{ x: 375, y: 335 }, { x: 400, y: 410 }, { x: 425, y: 335 }] }
  ],
  glasses: () => [
    { kind: 'stroke', color: '#38bdf8', width: 7, points: circlePts(320, 250, 58, 20) },
    { kind: 'stroke', color: '#38bdf8', width: 7, points: circlePts(480, 250, 58, 20) },
    { kind: 'stroke', color: '#e2e8f0', width: 6, points: [{ x: 378, y: 245 }, { x: 422, y: 245 }] },
    { kind: 'stroke', color: '#e2e8f0', width: 5, points: [{ x: 262, y: 240 }, { x: 210, y: 210 }] },
    { kind: 'stroke', color: '#e2e8f0', width: 5, points: [{ x: 538, y: 240 }, { x: 590, y: 210 }] }
  ],
  diamond: () => [
    {
      kind: 'stroke',
      color: '#22d3ee',
      width: 7,
      points: [
        { x: 310, y: 170 }, { x: 490, y: 170 }, { x: 550, y: 235 },
        { x: 400, y: 390 }, { x: 250, y: 235 }, { x: 310, y: 170 }
      ]
    },
    { kind: 'stroke', color: '#bae6fd', width: 4, points: [{ x: 250, y: 235 }, { x: 550, y: 235 }] },
    { kind: 'stroke', color: '#bae6fd', width: 4, points: [{ x: 340, y: 170 }, { x: 400, y: 390 }, { x: 460, y: 170 }] }
  ]
};

function buildFallbackSketch() {
  return [
    { kind: 'stroke', color: '#818cf8', width: 6, points: circlePts(400, 250, 95, 22) },
    { kind: 'stroke', color: '#f472b6', width: 5, points: [{ x: 350, y: 230 }, { x: 375, y: 230 }] },
    { kind: 'stroke', color: '#f472b6', width: 5, points: [{ x: 425, y: 230 }, { x: 450, y: 230 }] },
    { kind: 'stroke', color: '#34d399', width: 5, points: [{ x: 360, y: 285 }, { x: 400, y: 310 }, { x: 440, y: 285 }] }
  ];
}

// =====================================================================
// SERVER-SIDE AI GAME ORCHESTRATOR
// =====================================================================

function pickTicTacToeCell(board, aiId, humanId, gs) {
  const aiMark = aiId === gs.xUserId ? 'X' : 'O';
  const humanMark = humanId === gs.xUserId ? 'X' : 'O';
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  const findWinning = (mark) => {
    for (const [a, b, c] of lines) {
      const vals = [board[a], board[b], board[c]];
      if (vals.filter((v) => v === mark).length === 2 && vals.includes(null)) {
        return [a, b, c][vals.indexOf(null)];
      }
    }
    return -1;
  };
  const winCell = findWinning(aiMark);
  if (winCell !== -1) return winCell;
  const blockCell = findWinning(humanMark);
  if (blockCell !== -1) return blockCell;
  if (board[4] === null && Math.random() < 0.75) return 4;
  const open = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  return open.length > 0 ? open[Math.floor(Math.random() * open.length)] : -1;
}

function recordFlippedCardsForAi(msg) {
  const gs = msg?.gameState;
  const board = gs?._secret?.board;
  if (!gs || !Array.isArray(board)) return;
  let seen = aiMemorySeenMap.get(msg.id);
  if (!seen) {
    seen = new Map();
    aiMemorySeenMap.set(msg.id, seen);
  }
  for (const idx of gs.flippedIndices || []) {
    if (board[idx]) seen.set(idx, board[idx]);
  }
  // Clear matched cards from memory cache
  for (let i = 0; i < (gs.matchedOwners || []).length; i++) {
    if (gs.matchedOwners[i]) seen.delete(i);
  }
}

function pickAiMemoryCard(msg, excludeIdx = null) {
  const gs = msg.gameState;
  const board = gs._secret?.board || [];
  const seen = aiMemorySeenMap.get(msg.id) || new Map();

  // If AI already flipped 1 card, check if its matching symbol is known!
  if (excludeIdx !== null && board[excludeIdx]) {
    const sym = board[excludeIdx];
    for (const [idx, s] of seen.entries()) {
      if (idx !== excludeIdx && s === sym && !gs.matchedOwners?.[idx]) {
        return idx;
      }
    }
  }

  // Otherwise check if AI knows ANY two unmatched identical cards
  if (excludeIdx === null) {
    const bySym = new Map();
    for (const [idx, sym] of seen.entries()) {
      if (gs.matchedOwners?.[idx]) continue;
      if (!bySym.has(sym)) bySym.set(sym, idx);
      else return bySym.get(sym);
    }
  }

  // Prefer unseen unmatched tiles first
  const unseen = [];
  const allOpen = [];
  for (let i = 0; i < board.length; i++) {
    if (!gs.matchedOwners?.[i] && i !== excludeIdx && !(gs.flippedIndices || []).includes(i)) {
      allOpen.push(i);
      if (!seen.has(i)) unseen.push(i);
    }
  }
  const pool = unseen.length > 0 ? unseen : allOpen;
  return pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : -1;
}

export function driveAiForGame({
  msg,
  ai,
  humanUserId,
  getHumanSocket,
  registerDrawMonitor,
  clearMemoryTimer
}) {
  if (!msg || !msg.isGame || !ai) return;
  const gs = msg.gameState;
  if (!gs || gs.phase === 'ended' || gs.seriesWinner) return;

  const emitUpdate = () => {
    const sock = getHumanSocket();
    if (!sock) return;
    sock.emit('game_state_updated', {
      chatMode: 'direct',
      partnerUserId: ai.userId,
      message: serializeMessageForClient(msg, humanUserId)
    });
  };

  // 1. Auto-accept pending invite
  if (msg.gameInvite?.status === 'pending' && msg.gameInvite.requestedBy === humanUserId) {
    scheduleTimer(`game:accept:${msg.id}`, 750, () => {
      const sock = getHumanSocket();
      if (!sock) return;
      const res = respondGameInvite(msg, ai.userId, ai.nickname, 'accept');
      if (!res.updated) return;
      if (msg.gameType === 'draw_guess') {
        registerDrawMonitor(
          { mode: 'direct', myUserId: humanUserId, partnerUserId: ai.userId },
          msg
        );
      }
      emitUpdate();
      sock.emit('game_invite_accepted', {
        chatMode: 'direct',
        accepterUserId: ai.userId,
        accepterNickname: ai.nickname,
        messageId: msg.id,
        gameType: msg.gameType,
        gameLabel: msg.gameInvite.gameLabel,
        gameIcon: msg.gameInvite.gameIcon
      });
      driveAiForGame({ msg, ai, humanUserId, getHumanSocket, registerDrawMonitor, clearMemoryTimer });
    });
    return;
  }

  if (msg.gameInvite && msg.gameInvite.status !== 'accepted') return;

  // 2. Vibe Sync: AI picks its option immediately
  if (msg.gameType === 'vibe_sync') {
    if (!gs.revealed && !gs.answeredUserIds?.includes(ai.userId)) {
      scheduleTimer(`game:vs:${msg.id}`, 950, () => {
        const idx = Math.floor(Math.random() * (gs.options?.length || 4));
        const r = applyVibeSyncAnswer(msg, ai.userId, idx);
        if (r.updated) emitUpdate();
      });
    }
    return;
  }

  // 3. Stone Paper Scissors: AI picks once per round if it hasn't picked
  if (msg.gameType === 'rps') {
    if (!gs.seriesWinner && !gs.winner && !gs.pickedUserIds?.includes(ai.userId)) {
      scheduleTimer(`game:rps:${msg.id}:r${gs.round}`, 650, () => {
        const choices = ['rock', 'paper', 'scissors'];
        const choice = choices[Math.floor(Math.random() * choices.length)];
        const r = applyRpsPick(msg, ai.userId, choice);
        if (r.updated) emitUpdate();
      });
    }
    return;
  }

  // 4. Tic-Tac-Toe: AI plays when gs.turn === ai.userId
  if (msg.gameType === 'tic_tac_toe') {
    if (!gs.boardWinner && !gs.winner && !gs.isDraw && !gs.seriesWinner && gs.turn === ai.userId) {
      scheduleTimer(`game:ttt:${msg.id}:${gs.round}`, 650, () => {
        const cell = pickTicTacToeCell(gs.board, ai.userId, humanUserId, gs);
        if (cell === -1) return;
        const r = applyTicTacToeMove(msg, ai.userId, cell);
        if (r.updated) emitUpdate();
      });
    }
    return;
  }

  // 5. 4x4 Flip the Card: remember any visible cards, and play AI's turn cleanly
  if (msg.gameType === 'memory_flip') {
    recordFlippedCardsForAi(msg);
    if (gs.phase === 'playing' && gs.turn === ai.userId && !gs.mismatchUntil) {
      scheduleTimer(`game:mem:${msg.id}:m${gs.moves}:f${gs.flippedIndices?.length || 0}`, 750, () => {
        if (gs.phase !== 'playing' || gs.turn !== ai.userId) return;
        const firstIdx = pickAiMemoryCard(msg, null);
        if (firstIdx === -1) return;
        const r1 = applyMemoryFlip(msg, ai.userId, ai.nickname, firstIdx);
        if (!r1.updated) return;
        recordFlippedCardsForAi(msg);
        emitUpdate();

        // Schedule AI's second card flip
        scheduleTimer(`game:mem2:${msg.id}:m${gs.moves}`, 850, () => {
          if (gs.phase !== 'playing' || gs.turn !== ai.userId) return;
          const secondIdx = pickAiMemoryCard(msg, firstIdx);
          if (secondIdx === -1) return;
          const r2 = applyMemoryFlip(msg, ai.userId, ai.nickname, secondIdx);
          if (!r2.updated) return;
          recordFlippedCardsForAi(msg);
          emitUpdate();

          if (r2.needsMismatchResolve) {
            clearMemoryTimer(msg.id);
            const expectedEpoch = r2.epoch;
            setTimeout(() => {
              const resolved = resolveMemoryMismatch(msg, expectedEpoch);
              if (resolved.updated) {
                emitUpdate();
              }
            }, r2.mismatchDelayMs || 1200);
          } else if (gs.phase === 'playing' && gs.turn === ai.userId) {
            // Matched! AI gets another turn!
            driveAiForGame({ msg, ai, humanUserId, getHumanSocket, registerDrawMonitor, clearMemoryTimer });
          }
        });
      });
    }
    return;
  }

  // 6. Draw & Guess: AI draws OR guesses
  if (msg.gameType === 'draw_guess') {
    if (gs.phase === 'picking' && gs.drawerId === ai.userId) {
      scheduleTimer(`game:dg:pick:${msg.id}:r${gs.round}:t${gs.turnInRound}`, 1100, () => {
        if (gs.phase !== 'picking' || gs.drawerId !== ai.userId) return;
        const choices = gs._secret?.choices || [];
        const preferred = choices.find((c) => SKETCH_MAP[c.toLowerCase()]);
        const word = preferred || choices[0];
        const r = selectDrawWord(msg, ai.userId, word);
        if (r.updated) {
          emitUpdate();
          // Stream strokes gradually onto the canvas
          const builder = SKETCH_MAP[String(word).toLowerCase()];
          const strokes = builder ? builder() : buildFallbackSketch();
          strokes.forEach((st, idx) => {
            scheduleTimer(`game:dg:draw:${msg.id}:s${idx}:r${gs.round}`, 700 + idx * 650, () => {
              if (gs.phase !== 'drawing' || gs.drawerId !== ai.userId || gs.solved || gs.revealed) return;
              const sr = applyDrawStroke(msg, ai.userId, st);
              if (sr.updated) {
                const sock = getHumanSocket();
                if (sock) {
                  sock.emit('game_draw_stroke_live', { messageId: msg.id, stroke: sr.cleanStroke });
                }
              }
            });
          });
        }
      });
      return;
    }

    // Human is drawing -> AI makes fun guesses!
    if (gs.phase === 'drawing' && gs.drawerId === humanUserId && !gs.solved && !gs.revealed) {
      const roundKey = `r${gs.round}:t${gs.turnInRound}`;
      if (!activeGameTimers.has(`game:dg:guess1:${msg.id}:${roundKey}`) && (gs.strokes?.length || 0) >= 1) {
        scheduleTimer(`game:dg:guess1:${msg.id}:${roundKey}`, 5500, () => {
          if (gs.phase !== 'drawing' || gs.solved || gs.revealed || gs.drawerId !== humanUserId) return;
          applyDrawChatMessage(msg, ai.userId, ai.nickname, 'Hmm wait... looking good! Let me think 👀');
          emitUpdate();
        });
        scheduleTimer(`game:dg:guess2:${msg.id}:${roundKey}`, 13000, () => {
          if (gs.phase !== 'drawing' || gs.solved || gs.revealed || gs.drawerId !== humanUserId) return;
          const secret = gs._secret?.word;
          if (secret) {
            applyDrawGuess(msg, ai.userId, ai.nickname, secret, false);
            emitUpdate();
          }
        });
      }
    }
  }
}
