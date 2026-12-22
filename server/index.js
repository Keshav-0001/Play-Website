import './loadEnv.js';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import {
  serializeMessageForClient,
  createGameMessage,
  respondGameInvite,
  replayGameInPlace,
  applyVibeSyncAnswer,
  applyMemoryFlip,
  resolveMemoryMismatch,
  applyTicTacToeMove,
  applyRpsPick,
  selectDrawWord,
  applyDrawStroke,
  applyDrawUndo,
  applyDrawClear,
  applyDrawGuess,
  applyDrawChatMessage,
  endDrawGame,
  endChatGame,
  tickDrawGuessState,
  isDrawerSpoilerText,
  getLounge,
  getLoungesSummary,
  joinLoungeMember,
  leaveAllLounges,
  addLoungeMessage,
  toggleLoungeReaction,
  rollLoungePrompt,
  voteLoungeTopic,
  getLoungeTopicMeta,
  rotateStaleLoungeTopics,
  vibePassesRegistry,
  userIdToVibePass,
  vibeBondsRegistry,
  pendingVibeRequests,
  registerUserVibePass,
  markVibePassOffline,
  getBondKey,
  isMutualVibeByUserIds,
  getSavedVibesForPass,
  getBadgesForUserId,
  giveVibeBadge,
  createMutualVibeBondByUsers,
  getDailyPrompt,
  computeVibeRadarForUser,
  getVibePassMeta,
  addSparks,
  setAuraStyle,
  activateSpotlightBoost
} from './engagementEngine.js';
import {
  checkRateLimit,
  recordReportStrike
} from './persistence.js';
import {
  evaluateChatSafety,
  sanitizeNickname,
  clearSequenceBuffersOlderThan
} from './moderation.js';
import { registerBlogRoutes } from './blogRoutes.js';
import {
  AI_COMPANIONS,
  isAiCompanion,
  getAiCompanion,
  createAiWelcomeMessage,
  generateAndSendAiChatReply,
  driveAiForGame,
  clearAiTimersForHuman
} from './aiCompanions.js';

const allowedOriginsRaw = process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.trim() : '';
const corsOrigin = allowedOriginsRaw
  ? allowedOriginsRaw.split(',').map((o) => o.trim()).filter(Boolean)
  : '*';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({ origin: corsOrigin }));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  maxHttpBufferSize: 5 * 1024 * 1024,
  pingInterval: 25000,
  pingTimeout: 20000,
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 4000;
const MAX_DIRECTORY_BROADCAST = 300;
const CONVERSATION_IDLE_PRUNE_MS = 24 * 60 * 60 * 1000; // 24 hours
const REWIND_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

// Curated icebreaker questions
const ICEBREAKERS = [
  "What's the most unusual skill or hobby you have?",
  "If you had to relocate to any country tomorrow for a year, where would you go?",
  "What's a movie or TV show you think is massively overrated?",
  "What is the best piece of advice you've ever received?",
  "If you could have dinner with anyone from history, who would it be?",
  "What is an unwritten social rule that you wish everyone followed?",
  "What's something you recently changed your mind about?",
  "If you could master any musical instrument instantly, which one?",
  "What's the weirdest food combination you secretly enjoy?",
  "Are you an early bird, a night owl, or an exhausted pigeon?",
  "What's a book, podcast, or movie that left a lasting impression on you?",
  "If your life had a theme song right now, what genre would it be?",
  "What's the best concert or live performance you've ever attended?",
  "What is something you loved as a kid that you still love today?",
  "If you could instantly solve one global problem, which would you pick?"
];

// Legacy helper wrapper kept for single-call compatibility
function moderateMessage(text) {
  const verdict = evaluateChatSafety({ senderKey: null, text });
  if (!verdict.allowed) {
    return { flagged: true, reason: verdict.reason, text: '[Blocked]' };
  }
  return { flagged: false, reason: '', text };
}

// In-memory active state
// waitingQueue: Array<{ socketId, userId, nickname, age, gender, topics, joinedAt }>
let waitingQueue = [];

// activeRooms: Map<roomId, { users: [socketId1, socketId2], userMeta: { [socketId]: meta } }>
const activeRooms = new Map();

// socketToRoom: Map<socketId, roomId>
const socketToRoom = new Map();

// In-memory user directory: userId -> { userId, socketId, nickname, age, gender, country, countryCode, countryFlag, topics, isOnline, lastSeen }
const usersRegistry = new Map();

// 5-minute timeout for offline users
const OFFLINE_PURGE_TIMEOUT_MS = 5 * 60 * 1000;

// Persistent In-memory conversation store for direct chats:
// Key: [userIdA, userIdB].sort().join(':') -> Array<Message>
const conversations = new Map();


// Blocks Registry: blockerUserId -> Set<blockedUserId>
const blocksRegistry = new Map();

function isBlockedBetween(userId1, userId2) {
  if (!userId1 || !userId2) return false;
  const user1Blocks = blocksRegistry.get(userId1);
  if (user1Blocks && user1Blocks.has(userId2)) return true;
  const user2Blocks = blocksRegistry.get(userId2);
  if (user2Blocks && user2Blocks.has(userId1)) return true;
  return false;
}

function hasBlocked(blockerId, targetId) {
  if (!blockerId || !targetId) return false;
  const userBlocks = blocksRegistry.get(blockerId);
  return !!(userBlocks && userBlocks.has(targetId));
}

function getBlockStatus(userId1, userId2) {
  const iBlocked = hasBlocked(userId1, userId2);
  const theyBlocked = hasBlocked(userId2, userId1);
  return {
    isBlocked: iBlocked || theyBlocked,
    iBlockedThem: iBlocked,
    theyBlockedMe: theyBlocked
  };
}

// 2-Message Limitation Rule:
// A user can only send up to 2 messages until the opposite person replies.
// Once the opposite person replies with at least 1 message, chat unlocks fully.
function checkMessagePermission(senderUserId, recipientUserId) {
  if (isMutualVibeByUserIds(senderUserId, recipientUserId)) {
    return { allowed: true, isUnlocked: true };
  }

  const messages = getConversationMessages(senderUserId, recipientUserId);

  // Check if recipient has ever sent a non-system message or interacted with a game card
  const recipientHasReplied = messages.some(
    m =>
      !m.isSystem &&
      (m.senderUserId === recipientUserId ||
        (Array.isArray(m.participants) && m.participants.includes(recipientUserId)))
  );

  if (recipientHasReplied) {
    return { allowed: true, isUnlocked: true };
  }

  // Count messages already sent by this sender
  const senderCount = messages.filter(
    m => m.senderUserId === senderUserId && !m.isSystem
  ).length;

  if (senderCount >= 2) {
    return {
      allowed: false,
      isUnlocked: false,
      reason: 'Message limit reached (2/2 sent). Waiting for the other person to reply to unlock full chat.'
    };
  }

  return { allowed: true, isUnlocked: false, currentCount: senderCount + 1 };
}

function getConversationKey(id1, id2) {
  return [id1, id2].sort().join(':');
}

function getConversationMessages(id1, id2) {
  const key = getConversationKey(id1, id2);
  return conversations.get(key) || [];
}

function addConversationMessage(id1, id2, message) {
  const key = getConversationKey(id1, id2);
  if (!conversations.has(key)) {
    conversations.set(key, []);
  }
  const list = conversations.get(key);
  list.push(message);
  // Cap at 250 messages per conversation
  if (list.length > 250) {
    list.shift();
  }
  return message;
}

// Last random partner cache for Phase 9 "Rewind Last Skip" (userId -> { partnerUserId, partnerNickname, endedAt })
const lastRandomPartnerMap = new Map();

let userListBroadcastTimer = null;

function flushUserListBroadcast() {
  if (userListBroadcastTimer) {
    clearTimeout(userListBroadcastTimer);
    userListBroadcastTimer = null;
  }
  const now = Date.now();
  const realUsers = Array.from(usersRegistry.values())
    .filter(u => u.isOnline || (now - (u.lastSeen || 0) <= OFFLINE_PURGE_TIMEOUT_MS))
    .map(u => {
      const pass = userIdToVibePass.get(u.userId);
      const passRec = pass ? vibePassesRegistry.get(pass) : null;
      return {
        userId: u.userId,
        nickname: u.nickname,
        age: u.age,
        gender: u.gender,
        country: u.country || 'India',
        countryCode: u.countryCode || 'IN',
        countryFlag: u.countryFlag || '🇮🇳',
        topics: u.topics || [],
        badges: getBadgesForUserId(u.userId),
        auraStyle: passRec?.auraStyle || 'default',
        isBoosted: !!(passRec?.boostUntil && passRec.boostUntil > now),
        boostUntil: passRec?.boostUntil || 0,
        isOnline: !!u.isOnline,
        isAi: false,
        lastSeen: u.lastSeen
      };
    })
    .sort((a, b) => {
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      if (a.isBoosted !== b.isBoosted) return a.isBoosted ? -1 : 1;
      return (b.lastSeen || 0) - (a.lastSeen || 0);
    })
    .slice(0, MAX_DIRECTORY_BROADCAST);

  const aiUsers = AI_COMPANIONS.map((ai) => ({
    userId: ai.userId,
    nickname: ai.nickname,
    age: ai.age,
    gender: ai.gender,
    country: ai.country,
    countryCode: ai.countryCode,
    countryFlag: ai.countryFlag,
    topics: ai.topics,
    badges: [],
    auraStyle: ai.auraStyle,
    isBoosted: false,
    boostUntil: 0,
    isOnline: true,
    isAi: true,
    aiLabel: ai.aiLabel,
    bio: ai.personaStyle,
    lastSeen: now
  }));

  const users = [...realUsers, ...aiUsers];
  io.emit('user_list', users);
}

function broadcastUserList() {
  // Immediate on small rooms; coalesce high-frequency connect/disconnect bursts at scale
  if (usersRegistry.size <= 15) {
    flushUserListBroadcast();
    return;
  }
  if (!userListBroadcastTimer) {
    userListBroadcastTimer = setTimeout(flushUserListBroadcast, 1200);
  }
}

// Background sweep: purge offline users after 5 minutes + prune stale in-memory chats
setInterval(() => {
  const now = Date.now();
  let changed = false;

  for (const [userId, user] of usersRegistry.entries()) {
    if (!user.isOnline && (now - (user.lastSeen || 0) > OFFLINE_PURGE_TIMEOUT_MS)) {
      usersRegistry.delete(userId);
      changed = true;
    }
  }

  for (const [convKey, list] of conversations.entries()) {
    const lastTs = list.length > 0 ? (list[list.length - 1]?.timestamp || 0) : 0;
    if (now - lastTs > CONVERSATION_IDLE_PRUNE_MS) {
      const [idA, idB] = convKey.split(':');
      const aOnline = usersRegistry.get(idA)?.isOnline;
      const bOnline = usersRegistry.get(idB)?.isOnline;
      if (!aOnline && !bOnline) {
        conversations.delete(convKey);
      }
    }
  }

  for (const [uid, entry] of lastRandomPartnerMap.entries()) {
    if (!entry || now - (entry.endedAt || 0) > REWIND_CACHE_TTL_MS) {
      lastRandomPartnerMap.delete(uid);
    }
  }

  clearSequenceBuffersOlderThan();

  if (changed) {
    broadcastUserList();
  }
}, 15000);

// Random Matchmaking loop runs every 500ms
setInterval(() => {
  if (waitingQueue.length < 2) return;

  const now = Date.now();

  for (let i = 0; i < waitingQueue.length; i++) {
    const userA = waitingQueue[i];
    if (!userA) continue;

    let bestMatchIndex = -1;
    let highestScore = -1;

    for (let j = 0; j < waitingQueue.length; j++) {
      if (i === j) continue;
      const userB = waitingQueue[j];
      if (!userB) continue;
      if (Boolean(userA.speedMode) !== Boolean(userB.speedMode)) continue;

      const sharedTopics = (userA.topics || []).filter(t => (userB.topics || []).includes(t));
      const waitTimeA = now - userA.joinedAt;
      const waitTimeB = now - userB.joinedAt;

      let score = sharedTopics.length * 10;
      if (waitTimeA > 4000 || waitTimeB > 4000) {
        score += 5;
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatchIndex = j;
      }
    }

    if (bestMatchIndex !== -1) {
      const userB = waitingQueue[bestMatchIndex];

      const higherIdx = Math.max(i, bestMatchIndex);
      const lowerIdx = Math.min(i, bestMatchIndex);
      waitingQueue.splice(higherIdx, 1);
      waitingQueue.splice(lowerIdx, 1);

      const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      const sharedTopics = (userA.topics || []).filter(t => (userB.topics || []).includes(t));
      const isSpeedMode = Boolean(userA.speedMode && userB.speedMode);
      const speedDurationSec = 180;
      const speedEndsAt = isSpeedMode ? Date.now() + speedDurationSec * 1000 : null;

      activeRooms.set(roomId, {
        users: [userA.socketId, userB.socketId],
        userMeta: {
          [userA.socketId]: { userId: userA.userId, nickname: userA.nickname, age: userA.age, gender: userA.gender, country: userA.country, countryCode: userA.countryCode, countryFlag: userA.countryFlag, topics: userA.topics },
          [userB.socketId]: { userId: userB.userId, nickname: userB.nickname, age: userB.age, gender: userB.gender, country: userB.country, countryCode: userB.countryCode, countryFlag: userB.countryFlag, topics: userB.topics }
        },
        sharedTopics,
        isSpeedMode,
        speedDurationSec,
        speedEndsAt,
        speedVotes: {},
        messages: []
      });

      socketToRoom.set(userA.socketId, roomId);
      socketToRoom.set(userB.socketId, roomId);

      const socketA = io.sockets.sockets.get(userA.socketId);
      const socketB = io.sockets.sockets.get(userB.socketId);
      const regA = usersRegistry.get(userA.userId);
      const regB = usersRegistry.get(userB.userId);

      if (socketA) {
        socketA.join(roomId);
        socketA.emit('matched', {
          roomId,
          isDirect: false,
          isSpeedMode,
          speedEndsAt,
          speedDurationSec,
          partner: {
            userId: userB.userId,
            nickname: userB.nickname,
            age: userB.age,
            gender: userB.gender,
            country: userB.country || 'India',
            countryCode: userB.countryCode || 'IN',
            countryFlag: userB.countryFlag || '🇮🇳',
            topics: userB.topics,
            badges: getBadgesForUserId(userB.userId),
            voiceIntro: regB?.voiceIntro || null
          },
          sharedTopics
        });
      }

      if (socketB) {
        socketB.join(roomId);
        socketB.emit('matched', {
          roomId,
          isDirect: false,
          isSpeedMode,
          speedEndsAt,
          speedDurationSec,
          partner: {
            userId: userA.userId,
            nickname: userA.nickname,
            age: userA.age,
            gender: userA.gender,
            country: userA.country || 'India',
            countryCode: userA.countryCode || 'IN',
            countryFlag: userA.countryFlag || '🇮🇳',
            topics: userA.topics,
            badges: getBadgesForUserId(userA.userId),
            voiceIntro: regA?.voiceIntro || null
          },
          sharedTopics
        });
      }

      break;
    }
  }
}, 500);

// 1-second timer monitor for active Skribbl / Draw & Guess rounds (auto-pick, progressive hints, round timeout)
const activeDrawMonitors = new Map();
const activeMemoryTimers = new Map();

function clearMemoryTimer(messageId) {
  const existing = activeMemoryTimers.get(messageId);
  if (existing) {
    clearTimeout(existing);
    activeMemoryTimers.delete(messageId);
  }
} // messageId -> { msg, mode, userA, userB, roomId }

function registerDrawMonitor(ctx, msg) {
  if (!msg || msg.gameType !== 'draw_guess') return;
  activeDrawMonitors.set(msg.id, {
    msg,
    mode: ctx.mode,
    userA: ctx.myUserId,
    userB: ctx.partnerUserId,
    roomId: ctx.roomId || null
  });
}

setInterval(() => {
  if (activeDrawMonitors.size === 0) return;
  const now = Date.now();
  for (const [msgId, entry] of activeDrawMonitors.entries()) {
    const res = tickDrawGuessState(entry.msg, now);
    if (res.updated) {
      if (entry.mode === 'direct') {
        const uA = usersRegistry.get(entry.userA);
        const uB = usersRegistry.get(entry.userB);
        if (uA?.socketId) {
          io.to(uA.socketId).emit('game_state_updated', {
            chatMode: 'direct',
            partnerUserId: entry.userB,
            message: serializeMessageForClient(entry.msg, entry.userA)
          });
        }
        if (uB?.socketId) {
          io.to(uB.socketId).emit('game_state_updated', {
            chatMode: 'direct',
            partnerUserId: entry.userA,
            message: serializeMessageForClient(entry.msg, entry.userB)
          });
        }
        if (isAiCompanion(entry.userB)) {
          const aiComp = getAiCompanion(entry.userB);
          driveAiForGame({
            msg: entry.msg,
            ai: aiComp,
            humanUserId: entry.userA,
            getHumanSocket: () => {
              const u = usersRegistry.get(entry.userA);
              return u?.socketId ? io.sockets.sockets.get(u.socketId) : null;
            },
            registerDrawMonitor,
            clearMemoryTimer
          });
        }
      } else if (entry.roomId) {
        const room = activeRooms.get(entry.roomId);
        if (room) {
          room.users.forEach((sid) => {
            const meta = room.userMeta?.[sid];
            const uid = meta?.userId || sid;
            io.to(sid).emit('game_state_updated', {
              chatMode: 'random',
              partnerUserId: uid === entry.userA ? entry.userB : entry.userA,
              message: serializeMessageForClient(entry.msg, uid)
            });
          });
        }
      }
    }
    if (res.done) {
      activeDrawMonitors.delete(msgId);
    }
  }
}, 1000);

// Auto-rotate stale lounge topics every 15 minutes when members are active
setInterval(() => {
  const rotated = rotateStaleLoungeTopics(Date.now());
  if (rotated.length === 0) return;
  rotated.forEach(({ loungeId, systemMessage, ...topicMeta }) => {
    io.to(`lounge:${loungeId}`).emit('lounge_prompt_updated', { loungeId, ...topicMeta });
    if (systemMessage) {
      io.to(`lounge:${loungeId}`).emit('new_lounge_message', systemMessage);
    }
  });
  io.emit('lounges_summary', getLoungesSummary());
}, 30000);

function handleLeaveRoom(socketId, reason = 'left') {
  waitingQueue = waitingQueue.filter(u => u.socketId !== socketId);

  const roomId = socketToRoom.get(socketId);
  if (!roomId) return;

  const room = activeRooms.get(roomId);
  if (room) {
    const myMeta = room.userMeta?.[socketId];
    const partnerId = room.users.find(id => id !== socketId);
    const partnerMeta = partnerId ? room.userMeta?.[partnerId] : null;
    if (myMeta?.userId && partnerMeta?.userId && reason !== 'reported') {
      lastRandomPartnerMap.set(myMeta.userId, {
        partnerUserId: partnerMeta.userId,
        partnerNickname: partnerMeta.nickname,
        endedAt: Date.now()
      });
      lastRandomPartnerMap.set(partnerMeta.userId, {
        partnerUserId: myMeta.userId,
        partnerNickname: myMeta.nickname,
        endedAt: Date.now()
      });
    }
    if (partnerId) {
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner_disconnected', { reason });
        partnerSocket.leave(roomId);
      }
      socketToRoom.delete(partnerId);
    }
    activeRooms.delete(roomId);
  }
  socketToRoom.delete(socketId);
}


io.on('connection', (socket) => {
  const rawForwarded = socket.handshake.headers?.['x-forwarded-for'];
  const rawIp = (typeof rawForwarded === 'string' ? rawForwarded.split(',')[0] : socket.handshake.address || '').trim();
  socket.clientIp = rawIp ? `ip:${rawIp}` : null;

  function enforceChatSafety(scopeKey, text) {
    const senderKey = socket.vibePass || socket.userId || socket.clientIp || socket.id;
    const verdict = evaluateChatSafety({ senderKey, scopeKey, text });
    if (!verdict.allowed) {
      socket.emit('message_moderated', { reason: verdict.reason });
      return { allowed: false };
    }
    return { allowed: true, text };
  }

  broadcastUserList();
  socket.emit('lounges_summary', getLoungesSummary());

  // 0. Register User into Directory
  socket.on('register_user', (userData) => {
    if (!userData) return;
    const userId = userData.userId || `usr_${socket.id}`;
    socket.userId = userId;

    const prevUser = usersRegistry.get(userId);
    const userRecord = {
      userId,
      socketId: socket.id,
      nickname: sanitizeNickname(userData.nickname),
      age: userData.age || '22',
      gender: userData.gender === 'female' ? 'female' : 'male',
      country: userData.country || 'India',
      countryCode: userData.countryCode || 'IN',
      countryFlag: userData.countryFlag || '🇮🇳',
      topics: Array.isArray(userData.topics) ? userData.topics.slice(0, 5) : [],
      voiceIntro: prevUser?.voiceIntro || null,
      isOnline: true,
      lastSeen: Date.now()
    };

    usersRegistry.set(userId, userRecord);
    const { vibePass: assignedPass, meta } = registerUserVibePass(userRecord, userData.vibePass);
    socket.vibePass = assignedPass;
    socket.emit('vibe_pass_assigned', { vibePass: assignedPass });
    socket.emit('daily_vibe_status', {
      streakDays: meta.streakDays,
      sparks: meta.sparks,
      auraStyle: meta.auraStyle,
      boostUntil: meta.boostUntil,
      dailyBonusAwarded: meta.dailyBonusAwarded,
      dailyPrompt: getDailyPrompt()
    });
    socket.emit('vibe_radar', {
      matches: computeVibeRadarForUser(userId, Array.from(usersRegistry.values()))
    });

    if (Array.isArray(userData.knownSavedPasses)) {
      socket.knownSavedPasses = userData.knownSavedPasses;
    }

    socket.emit('saved_vibes_status', getSavedVibesForPass(assignedPass, socket.knownSavedPasses || []));
    broadcastUserList();
  });

  // Request Directory List
  socket.on('get_user_list', () => {
    broadcastUserList();
  });

  // ==============================================================
  // BLOCKING MANAGEMENT
  // ==============================================================

  // Block a user
  socket.on('block_user', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;
    if (!blocksRegistry.has(socket.userId)) {
      blocksRegistry.set(socket.userId, new Set());
    }
    blocksRegistry.get(socket.userId).add(targetUserId);

    // Notify blocker
    socket.emit('block_updated', {
      targetUserId,
      isBlocked: true,
      iBlockedThem: true,
      theyBlockedMe: false
    });

    // Notify blocked user immediately - their chat panel of targetUserId gets blocked!
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('block_updated', {
        targetUserId: socket.userId,
        isBlocked: true,
        iBlockedThem: false,
        theyBlockedMe: true
      });
    }
  });

  // Unblock a user
  socket.on('unblock_user', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;
    if (blocksRegistry.has(socket.userId)) {
      blocksRegistry.get(socket.userId).delete(targetUserId);
    }

    const theyBlocked = hasBlocked(targetUserId, socket.userId);

    socket.emit('block_updated', {
      targetUserId,
      isBlocked: theyBlocked,
      iBlockedThem: false,
      theyBlockedMe: theyBlocked
    });

    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('block_updated', {
        targetUserId: socket.userId,
        isBlocked: theyBlocked,
        iBlockedThem: theyBlocked,
        theyBlockedMe: false
      });
    }
  });

  // Get Block Status
  socket.on('get_block_status', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;
    const status = getBlockStatus(socket.userId, targetUserId);
    socket.emit('block_status', { targetUserId, ...status });
  });

  // ==============================================================
  // DIRECT 1-ON-1 MESSAGING (Persistent, Non-Intrusive, History Preserved)
  // ==============================================================

  // Open Direct Chat (supports targetUserId or targetVibePass for Reconnect Pass, plus AI Companions)
  socket.on('start_direct_chat', ({ targetUserId, targetVibePass }) => {
    if (!socket.userId) return;
    let resolvedUserId = targetUserId;
    if (!resolvedUserId && targetVibePass) {
      resolvedUserId = vibePassesRegistry.get(targetVibePass)?.userId;
    }
    if (!resolvedUserId || resolvedUserId === socket.userId) {
      socket.emit('direct_chat_error', { message: 'You cannot start a chat with yourself.' });
      return;
    }

    const aiTarget = getAiCompanion(resolvedUserId);
    if (aiTarget) {
      let history = getConversationMessages(socket.userId, resolvedUserId);
      if (history.length === 0) {
        addConversationMessage(socket.userId, resolvedUserId, createAiWelcomeMessage(aiTarget));
        history = getConversationMessages(socket.userId, resolvedUserId);
      }
      const blockStatus = getBlockStatus(socket.userId, resolvedUserId);
      socket.emit('direct_chat_ready', {
        partner: {
          userId: aiTarget.userId,
          nickname: aiTarget.nickname,
          age: aiTarget.age,
          gender: aiTarget.gender,
          country: aiTarget.country,
          countryCode: aiTarget.countryCode,
          countryFlag: aiTarget.countryFlag,
          topics: aiTarget.topics,
          badges: [],
          auraStyle: aiTarget.auraStyle,
          voiceIntro: null,
          isOnline: true,
          isAi: true,
          aiLabel: aiTarget.aiLabel,
          isMutualVibe: false,
          vibePass: null,
          vibeRequestByMe: false,
          vibeRequestByPartner: false
        },
        messages: history.map((m) => serializeMessageForClient(m, socket.userId)),
        blockStatus,
        permission: { allowed: true, isUnlocked: true }
      });
      return;
    }

    const targetUser = resolvedUserId ? usersRegistry.get(resolvedUserId) : null;
    if (!targetUser) {
      socket.emit('direct_chat_error', { message: 'This user is not currently online.' });
      return;
    }

    if (!targetUser.isOnline || !targetUser.socketId || !io.sockets.sockets.get(targetUser.socketId)) {
      socket.emit('direct_chat_error', { message: `${targetUser.nickname} is currently offline.` });
      return;
    }

    const history = getConversationMessages(socket.userId, resolvedUserId);
    // Mark any unread incoming messages as read by current user
    let updatedHistory = false;
    history.forEach((m) => {
      if (m.senderUserId === resolvedUserId && !m.read) {
        m.read = true;
        m.readAt = Date.now();
        updatedHistory = true;
      }
    });
    if (updatedHistory && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_messages_read', {
        readerUserId: socket.userId
      });
    }

    const blockStatus = getBlockStatus(socket.userId, resolvedUserId);
    const permission = checkMessagePermission(socket.userId, resolvedUserId);
    const isMutual = isMutualVibeByUserIds(socket.userId, resolvedUserId);
    const reqKey = getConversationKey(socket.userId, resolvedUserId);
    const pendingSet = pendingVibeRequests.get(reqKey);

    socket.emit('direct_chat_ready', {
      partner: {
        userId: targetUser.userId,
        nickname: targetUser.nickname,
        age: targetUser.age,
        gender: targetUser.gender,
        country: targetUser.country || 'India',
        countryCode: targetUser.countryCode || 'IN',
        countryFlag: targetUser.countryFlag || '🇮🇳',
        topics: targetUser.topics,
        badges: getBadgesForUserId(resolvedUserId),
        voiceIntro: targetUser.voiceIntro || null,
        isOnline: targetUser.isOnline,
        isMutualVibe: isMutual,
        vibePass: isMutual ? userIdToVibePass.get(resolvedUserId) : null,
        vibeRequestByMe: !!(pendingSet && pendingSet.has(socket.userId)),
        vibeRequestByPartner: !!(pendingSet && pendingSet.has(resolvedUserId))
      },
      messages: history.map((m) => serializeMessageForClient(m, socket.userId)),
      blockStatus,
      permission
    });
  });

  // Fetch Conversation History
  socket.on('get_conversation_history', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;
    const messages = getConversationMessages(socket.userId, targetUserId);
    // Mark unread messages sent by targetUserId as read
    let updatedHistory = false;
    messages.forEach((m) => {
      if (m.senderUserId === targetUserId && !m.read) {
        m.read = true;
        m.readAt = Date.now();
        updatedHistory = true;
      }
    });
    const targetUser = usersRegistry.get(targetUserId);
    if (updatedHistory && targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_messages_read', {
        readerUserId: socket.userId
      });
    }

    const blockStatus = getBlockStatus(socket.userId, targetUserId);
    socket.emit('conversation_history', {
      targetUserId,
      messages: messages.map((m) => serializeMessageForClient(m, socket.userId)),
      blockStatus
    });
  });

  // Mark Direct Messages Read
  socket.on('mark_direct_messages_read', ({ senderUserId }) => {
    if (!socket.userId || !senderUserId) return;
    const history = getConversationMessages(socket.userId, senderUserId);
    let updated = false;
    history.forEach((m) => {
      if (m.senderUserId === senderUserId && !m.read) {
        m.read = true;
        m.readAt = Date.now();
        updated = true;
      }
    });

    if (updated) {
      const senderUser = usersRegistry.get(senderUserId);
      if (senderUser && senderUser.socketId) {
        io.to(senderUser.socketId).emit('direct_messages_read', {
          readerUserId: socket.userId
        });
      }
      socket.emit('direct_messages_read', {
        readerUserId: socket.userId
      });
    }
  });

  // Send Direct Message (Persistent with Block check, Rate limit & 2-Message limit check)
  socket.on('send_direct_message', ({ targetUserId, text }) => {
    if (!socket.userId || !targetUserId || targetUserId === socket.userId) return;

    const rl = checkRateLimit(socket.vibePass || socket.userId, 'dm', 8, 10000);
    if (!rl.allowed) {
      socket.emit('message_moderated', { reason: rl.reason });
      return;
    }

    // Check if blocked
    if (isBlockedBetween(socket.userId, targetUserId)) {
      socket.emit('direct_chat_blocked_notice', { message: 'You cannot message this user because this conversation is blocked.' });
      return;
    }

    // Check 2-message limit until partner replies
    const permission = checkMessagePermission(socket.userId, targetUserId);
    if (!permission.allowed) {
      socket.emit('direct_chat_limit_notice', { message: permission.reason });
      return;
    }

    const trimmed = (text || '').trim().substring(0, 1000);
    if (!trimmed) return;

    const history = getConversationMessages(socket.userId, targetUserId);
    if (isDrawerSpoilerText(history, socket.userId, trimmed)) {
      socket.emit('message_moderated', { reason: 'Shhh! Avoid typing your own secret drawing word in chat!' });
      return;
    }

    const safety = enforceChatSafety(getConversationKey(socket.userId, targetUserId), trimmed);
    if (!safety.allowed) return;
    const safeText = safety.text;

    const senderUser = usersRegistry.get(socket.userId);
    const messageData = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderId: socket.id,
      senderUserId: socket.userId,
      senderNickname: senderUser?.nickname || 'Stranger',
      senderGender: senderUser?.gender || 'male',
      senderAge: senderUser?.age || '22',
      senderCountry: senderUser?.country || 'India',
      senderCountryFlag: senderUser?.countryFlag || '🇮🇳',
      recipientUserId: targetUserId,
      text: safeText,
      read: false,
      timestamp: Date.now()
    };

    addConversationMessage(socket.userId, targetUserId, messageData);
    socket.emit('direct_message_sent', messageData);

    const aiTarget = getAiCompanion(targetUserId);
    if (aiTarget) {
      const senderIdSnapshot = socket.userId;
      generateAndSendAiChatReply({
        ai: aiTarget,
        humanUserId: senderIdSnapshot,
        humanNickname: senderUser?.nickname || 'User',
        userText: safeText,
        history: getConversationMessages(senderIdSnapshot, aiTarget.userId),
        io,
        getHumanSocket: () => {
          const u = usersRegistry.get(senderIdSnapshot);
          return u?.socketId ? io.sockets.sockets.get(u.socketId) : null;
        },
        addConversationMessage
      });
      return;
    }

    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('new_direct_message', messageData);
    }
  });

  // Direct Message Edit (Only allowed before recipient replies)
  socket.on('edit_direct_message', ({ messageId, targetUserId, newText }) => {
    if (!socket.userId || !targetUserId || !messageId) return;
    const trimmed = (newText || '').trim().substring(0, 1000);
    if (!trimmed) return;

    const history = getConversationMessages(socket.userId, targetUserId);
    const targetIdx = history.findIndex((m) => m.id === messageId);
    if (targetIdx === -1) return;

    const targetMsg = history[targetIdx];
    if (targetMsg.senderUserId !== socket.userId && targetMsg.senderId !== socket.id) {
      return;
    }

    // Disallow editing if the recipient has already replied after this message!
    const hasRecipientRepliedAfter = history.slice(targetIdx + 1).some(
      (m) => m.senderUserId === targetUserId && !m.isSystem
    );
    if (hasRecipientRepliedAfter) {
      socket.emit('direct_chat_error', { message: 'Message cannot be edited after the other person has replied.' });
      return;
    }

    const safetyEdit = enforceChatSafety(getConversationKey(socket.userId, targetUserId), trimmed);
    if (!safetyEdit.allowed) return;
    const safeText = safetyEdit.text;

    targetMsg.text = safeText;
    targetMsg.isEdited = true;
    targetMsg.editedAt = Date.now();

    const editPayload = {
      messageId,
      senderUserId: socket.userId,
      targetUserId,
      newText: safeText,
      editedAt: targetMsg.editedAt
    };

    // Notify sender
    socket.emit('direct_message_edited', editPayload);

    // Notify recipient
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_message_edited', editPayload);
    }
  });

  // Direct Icebreaker
  socket.on('roll_direct_icebreaker', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;

    if (isBlockedBetween(socket.userId, targetUserId)) {
      socket.emit('direct_chat_blocked_notice', { message: 'This conversation is blocked.' });
      return;
    }

    const permission = checkMessagePermission(socket.userId, targetUserId);
    if (!permission.allowed) {
      socket.emit('direct_chat_limit_notice', { message: permission.reason });
      return;
    }

    const randomQuestion = ICEBREAKERS[Math.floor(Math.random() * ICEBREAKERS.length)];
    const senderUser = usersRegistry.get(socket.userId);
    const messageData = {
      id: `ice_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderId: socket.id,
      senderUserId: socket.userId,
      senderNickname: senderUser?.nickname || 'Stranger',
      recipientUserId: targetUserId,
      isIcebreaker: true,
      text: randomQuestion,
      rolledBy: senderUser?.nickname || 'Stranger',
      read: false,
      timestamp: Date.now()
    };

    addConversationMessage(socket.userId, targetUserId, messageData);
    socket.emit('direct_message_sent', messageData);

    const aiTarget = getAiCompanion(targetUserId);
    if (aiTarget) {
      const senderIdSnapshot = socket.userId;
      generateAndSendAiChatReply({
        ai: aiTarget,
        humanUserId: senderIdSnapshot,
        humanNickname: senderUser?.nickname || 'User',
        userText: randomQuestion,
        history: getConversationMessages(senderIdSnapshot, aiTarget.userId),
        io,
        getHumanSocket: () => {
          const u = usersRegistry.get(senderIdSnapshot);
          return u?.socketId ? io.sockets.sockets.get(u.socketId) : null;
        },
        addConversationMessage
      });
      return;
    }

    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('new_direct_message', messageData);
    }
  });

  // Direct Typing Indicator
  socket.on('direct_typing', ({ targetUserId, isTyping }) => {
    if (!socket.userId || !targetUserId) return;
    if (isBlockedBetween(socket.userId, targetUserId)) return;
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('partner_direct_typing', {
        fromUserId: socket.userId,
        isTyping
      });
    }
  });

  // Direct WebRTC Live Calling
  socket.on('direct_call_invite', ({ targetUserId }) => {
    if (!socket.userId || !targetUserId) return;
    const aiTarget = getAiCompanion(targetUserId);
    if (aiTarget) {
      socket.emit('direct_call_unavailable', {
        reason: `${aiTarget.nickname} is an AI Companion — text chat and all 5 live games work right here!`
      });
      return;
    }
    if (isBlockedBetween(socket.userId, targetUserId)) {
      socket.emit('direct_call_unavailable', { reason: 'Cannot place call. User is blocked.' });
      return;
    }
    const permission = checkMessagePermission(socket.userId, targetUserId);
    if (!permission.isUnlocked) {
      socket.emit('direct_call_unavailable', {
        reason: 'Unlock full chat first (wait for their reply) before requesting a voice call.'
      });
      return;
    }
    const targetUser = usersRegistry.get(targetUserId);
    const senderUser = usersRegistry.get(socket.userId);
    const targetSock = targetUser?.socketId ? io.sockets.sockets.get(targetUser.socketId) : null;
    if (!targetUser || !targetUser.isOnline || !targetSock) {
      socket.emit('direct_call_unavailable', {
        reason: `${targetUser?.nickname || 'Partner'} is offline right now.`
      });
      return;
    }
    targetSock.emit('direct_incoming_call', {
      fromUserId: socket.userId,
      fromNickname: senderUser?.nickname || 'Stranger'
    });
  });

  socket.on('direct_call_answer', ({ targetUserId, accepted, reason }) => {
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_call_answered', {
        fromUserId: socket.userId,
        accepted,
        reason
      });
    }
  });

  socket.on('direct_webrtc_signal', ({ targetUserId, signal }) => {
    if (isBlockedBetween(socket.userId, targetUserId)) return;
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_webrtc_signal', {
        fromUserId: socket.userId,
        signal
      });
    }
  });

  socket.on('direct_call_end', ({ targetUserId }) => {
    const targetUser = usersRegistry.get(targetUserId);
    if (targetUser && targetUser.socketId) {
      io.to(targetUser.socketId).emit('direct_call_ended', {
        fromUserId: socket.userId
      });
    }
  });





  // ==============================================================
  // RANDOM ANONYMOUS CHAT ROOMS (Ephemeral Omegle-style matching)
  // ==============================================================

  function buildQueueEntry(userData) {
    return {
      socketId: socket.id,
      userId: userData?.userId || socket.userId || socket.id,
      nickname: sanitizeNickname(userData?.nickname),
      age: userData?.age || '22',
      gender: userData?.gender || 'male',
      country: userData?.country || 'India',
      countryCode: userData?.countryCode || 'IN',
      countryFlag: userData?.countryFlag || '🇮🇳',
      topics: Array.isArray(userData?.topics) ? userData.topics.slice(0, 5) : [],
      speedMode: Boolean(userData?.speedMode),
      joinedAt: Date.now()
    };
  }

  // 1. Join Matchmaking Queue
  socket.on('find_partner', (userData) => {
    handleLeaveRoom(socket.id);
    const safeUser = buildQueueEntry(userData);
    waitingQueue.push(safeUser);
    socket.emit('searching', { queueSize: waitingQueue.length, speedMode: safeUser.speedMode });
  });

  // 2. Cancel Search
  socket.on('cancel_search', () => {
    waitingQueue = waitingQueue.filter(u => u.socketId !== socket.id);
    socket.emit('search_cancelled');
  });

  // 3. Send Message in Random Room
  socket.on('send_message', ({ text, targetUserId }) => {
    if (targetUserId) {
      if (isBlockedBetween(socket.userId, targetUserId)) {
        socket.emit('direct_chat_blocked_notice', { message: 'This conversation is blocked.' });
        return;
      }
      const permission = checkMessagePermission(socket.userId, targetUserId);
      if (!permission.allowed) {
        socket.emit('direct_chat_limit_notice', { message: permission.reason });
        return;
      }

      const trimmed = (text || '').trim().substring(0, 1000);
      if (!trimmed) return;
      const safetyDirect = enforceChatSafety(getConversationKey(socket.userId, targetUserId), trimmed);
      if (!safetyDirect.allowed) return;
      const safeText = safetyDirect.text;

      const senderUser = usersRegistry.get(socket.userId);
      const messageData = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        senderId: socket.id,
        senderUserId: socket.userId,
        senderNickname: senderUser?.nickname || 'Stranger',
        senderGender: senderUser?.gender || 'male',
        senderAge: senderUser?.age || '22',
        recipientUserId: targetUserId,
        text: safeText,
        read: false,
        timestamp: Date.now()
      };
      addConversationMessage(socket.userId, targetUserId, messageData);
      socket.emit('direct_message_sent', messageData);

      const targetUser = usersRegistry.get(targetUserId);
      if (targetUser && targetUser.socketId) {
        io.to(targetUser.socketId).emit('new_direct_message', messageData);
      }
      return;
    }

    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;

    const trimmed = (text || '').trim().substring(0, 1000);
    if (!trimmed) return;

    const room = activeRooms.get(roomId);
    if (room && isDrawerSpoilerText(room.messages, socket.userId || socket.id, trimmed)) {
      socket.emit('message_moderated', { reason: 'Shhh! Avoid typing your own secret drawing word in chat!' });
      return;
    }

    const safetyRoom = enforceChatSafety(roomId, trimmed);
    if (!safetyRoom.allowed) return;
    const safeText = safetyRoom.text;

    const myMeta = room?.userMeta?.[socket.id];
    const messageData = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderId: socket.id,
      senderUserId: myMeta?.userId || socket.userId || socket.id,
      senderNickname: myMeta?.nickname || 'Stranger',
      text: safeText,
      read: false,
      timestamp: Date.now()
    };

    if (room) {
      room.messages.push(messageData);
      if (room.messages.length > 200) room.messages.shift();
    }
    io.to(roomId).emit('new_message', messageData);
  });

  // Mark Random Room Message Read
  socket.on('mark_room_message_read', ({ messageId }) => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;
    socket.to(roomId).emit('room_message_read', { messageId });
  });

  // Edit Message in Random Room
  socket.on('edit_message', ({ messageId, newText }) => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId || !messageId) return;

    const trimmed = (newText || '').trim().substring(0, 1000);
    if (!trimmed) return;

    const safetyRoomEdit = enforceChatSafety(roomId, trimmed);
    if (!safetyRoomEdit.allowed) return;
    const safeText = safetyRoomEdit.text;

    io.to(roomId).emit('message_edited', {
      messageId,
      newText: safeText,
      editedAt: Date.now()
    });
  });

  // 4. Typing Indicator in Random Room
  socket.on('typing', ({ isTyping }) => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;
    socket.to(roomId).emit('partner_typing', { isTyping });
  });

  // 4c. WebRTC Live Voice Call Signaling in Random Room
  socket.on('call_invite', () => {
    const roomId = socketToRoom.get(socket.id);
    const room = roomId ? activeRooms.get(roomId) : null;
    if (!roomId || !room || room.users.length < 2) {
      socket.emit('call_unavailable', { reason: 'Partner is no longer connected.' });
      return;
    }
    const myMeta = room.userMeta?.[socket.id];
    socket.to(roomId).emit('incoming_call', {
      from: socket.id,
      fromUserId: myMeta?.userId || socket.id,
      fromNickname: myMeta?.nickname || 'Stranger'
    });
  });

  socket.on('call_answer', ({ accepted, reason }) => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;
    socket.to(roomId).emit('call_answered', { accepted, reason, by: socket.id });
  });

  socket.on('webrtc_signal', ({ signal }) => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;
    socket.to(roomId).emit('webrtc_signal', { signal, from: socket.id });
  });

  socket.on('call_end', () => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;
    socket.to(roomId).emit('call_ended');
  });

  // 5. Roll Icebreaker in Random Room
  socket.on('roll_icebreaker', () => {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;

    const randomQuestion = ICEBREAKERS[Math.floor(Math.random() * ICEBREAKERS.length)];
    io.to(roomId).emit('icebreaker_prompt', {
      question: randomQuestion,
      rolledBy: socket.id
    });
  });

  // 6. Skip / Next Partner in Random Room
  socket.on('next_partner', (userData) => {
    handleLeaveRoom(socket.id, 'skipped');
    if (userData) {
      const safeUser = buildQueueEntry(userData);
      socket.emit('searching', { queueSize: waitingQueue.length + 1, speedMode: safeUser.speedMode });
      waitingQueue.push(safeUser);
    }
  });

  // 7. Report User in Random Room
  socket.on('report_partner', ({ reason }) => {
    const roomId = socketToRoom.get(socket.id);
    if (roomId) {
      const room = activeRooms.get(roomId);
      const partnerSocketId = room?.users?.find((id) => id !== socket.id);
      const partnerMeta = partnerSocketId ? room?.userMeta?.[partnerSocketId] : null;
      if (partnerMeta?.userId) {
        const partnerPass = userIdToVibePass.get(partnerMeta.userId);
        recordReportStrike(socket.vibePass || socket.userId || socket.id, partnerPass || partnerMeta.userId);
      }
      handleLeaveRoom(socket.id, 'reported');
    }
    socket.emit('report_received', { message: 'Thank you. The user has been disconnected and flagged.' });
  });

  // ==============================================================
  // PHASE 2: IN-CHAT INTERACTIVE GAMES, VIBE SYNC & REACTIONS
  // ==============================================================

  function resolveChatTarget(chatMode, targetUserId) {
    if (chatMode === 'random') {
      const roomId = socketToRoom.get(socket.id);
      const room = roomId ? activeRooms.get(roomId) : null;
      if (!room) return null;
      const partnerSocketId = room.users.find((id) => id !== socket.id);
      const partnerSocket = partnerSocketId ? io.sockets.sockets.get(partnerSocketId) : null;
      const myMeta = room.userMeta[socket.id];
      const partnerMeta = partnerSocketId ? room.userMeta[partnerSocketId] : null;
      return {
        mode: 'random',
        roomId,
        room,
        myUserId: myMeta?.userId || socket.userId || socket.id,
        myNickname: myMeta?.nickname || 'Stranger',
        partnerUserId: partnerMeta?.userId || partnerSocketId || 'partner',
        partnerNickname: partnerMeta?.nickname || 'Stranger',
        partnerSocket,
        messages: room.messages
      };
    }

    if (!socket.userId || !targetUserId || targetUserId === socket.userId) return null;
    if (isBlockedBetween(socket.userId, targetUserId)) {
      socket.emit('direct_chat_blocked_notice', { message: 'This conversation is blocked.' });
      return null;
    }
    const senderUser = usersRegistry.get(socket.userId);
    const aiPartner = getAiCompanion(targetUserId);
    if (aiPartner) {
      return {
        mode: 'direct',
        myUserId: socket.userId,
        myNickname: senderUser?.nickname || 'Stranger',
        partnerUserId: aiPartner.userId,
        partnerNickname: aiPartner.nickname,
        partnerSocket: null,
        aiPartner,
        messages: getConversationMessages(socket.userId, aiPartner.userId)
      };
    }
    const partnerUser = usersRegistry.get(targetUserId);
    const partnerSocket = partnerUser?.socketId ? io.sockets.sockets.get(partnerUser.socketId) : null;
    return {
      mode: 'direct',
      myUserId: socket.userId,
      myNickname: senderUser?.nickname || 'Stranger',
      partnerUserId: targetUserId,
      partnerNickname: partnerUser?.nickname || 'Stranger',
      partnerSocket,
      aiPartner: null,
      messages: getConversationMessages(socket.userId, targetUserId)
    };
  }

  function triggerAiTurn(ctx, msg) {
    if (!ctx?.aiPartner || !msg) return;
    const myIdSnapshot = ctx.myUserId;
    driveAiForGame({
      msg,
      ai: ctx.aiPartner,
      humanUserId: myIdSnapshot,
      getHumanSocket: () => {
        const u = usersRegistry.get(myIdSnapshot);
        return u?.socketId ? io.sockets.sockets.get(u.socketId) : null;
      },
      registerDrawMonitor,
      clearMemoryTimer
    });
  }

  function broadcastGameUpdate(ctx, msg) {
    const forMe = serializeMessageForClient(msg, ctx.myUserId);
    socket.emit('game_state_updated', {
      chatMode: ctx.mode,
      partnerUserId: ctx.partnerUserId,
      message: forMe
    });
    if (ctx.partnerSocket) {
      const forPartner = serializeMessageForClient(msg, ctx.partnerUserId);
      ctx.partnerSocket.emit('game_state_updated', {
        chatMode: ctx.mode,
        partnerUserId: ctx.myUserId,
        message: forPartner
      });
    }
    if (ctx.aiPartner) {
      triggerAiTurn(ctx, msg);
    }
  }

  // Launch any Phase 2 mini-game or Vibe Sync card
  socket.on('launch_chat_game', ({ chatMode = 'direct', targetUserId, gameType, payload }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;

    if (ctx.mode === 'direct') {
      const permission = checkMessagePermission(ctx.myUserId, ctx.partnerUserId);
      if (!permission.allowed) {
        socket.emit('direct_chat_limit_notice', { message: permission.reason });
        return;
      }
    }

    const msg = createGameMessage({
      gameType,
      senderUserId: ctx.myUserId,
      senderSocketId: socket.id,
      senderNickname: ctx.myNickname,
      partnerUserId: ctx.partnerUserId,
      partnerNickname: ctx.partnerNickname,
      payload
    });

    if (msg.error) {
      socket.emit('direct_chat_error', { message: msg.error });
      return;
    }

    if (ctx.mode === 'direct') {
      addConversationMessage(ctx.myUserId, ctx.partnerUserId, msg);
      socket.emit('direct_message_sent', serializeMessageForClient(msg, ctx.myUserId));
      if (ctx.partnerSocket) {
        ctx.partnerSocket.emit('new_direct_message', serializeMessageForClient(msg, ctx.partnerUserId));
      }
      if (ctx.aiPartner) {
        triggerAiTurn(ctx, msg);
      }
    } else {
      ctx.room.messages.push(msg);
      if (ctx.room.messages.length > 200) ctx.room.messages.shift();
      socket.emit('new_message', serializeMessageForClient(msg, ctx.myUserId));
      if (ctx.partnerSocket) {
        ctx.partnerSocket.emit('new_message', serializeMessageForClient(msg, ctx.partnerUserId));
      }
    }

    if (ctx.partnerSocket && msg.gameInvite) {
      ctx.partnerSocket.emit('game_invite_received', {
        chatMode: ctx.mode,
        fromUserId: ctx.myUserId,
        fromNickname: ctx.myNickname,
        messageId: msg.id,
        gameType,
        gameLabel: msg.gameInvite.gameLabel,
        gameIcon: msg.gameInvite.gameIcon
      });
    }
  });

  // Accept or Reject an incoming Chat Game Request
  socket.on('respond_game_invite', ({ chatMode = 'direct', targetUserId, messageId, decision }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = respondGameInvite(msg, ctx.myUserId, ctx.myNickname, decision);
    if (!res.updated) return;

    if (res.status === 'accepted' && msg.gameType === 'draw_guess') {
      registerDrawMonitor(ctx, msg);
    }

    broadcastGameUpdate(ctx, msg);

    if (ctx.partnerSocket && msg.gameInvite) {
      if (res.status === 'accepted') {
        ctx.partnerSocket.emit('game_invite_accepted', {
          chatMode: ctx.mode,
          accepterUserId: ctx.myUserId,
          accepterNickname: ctx.myNickname,
          messageId: msg.id,
          gameType: msg.gameType,
          gameLabel: msg.gameInvite.gameLabel,
          gameIcon: msg.gameInvite.gameIcon
        });
      } else {
        ctx.partnerSocket.emit('game_invite_rejected', {
          chatMode: ctx.mode,
          rejecterUserId: ctx.myUserId,
          rejecterNickname: ctx.myNickname,
          messageId: msg.id,
          gameType: msg.gameType,
          gameLabel: msg.gameInvite.gameLabel,
          gameIcon: msg.gameInvite.gameIcon
        });
      }
    }
  });

  // Replay / New Round In-Place on Same Game Card (no re-invite required)
  socket.on('replay_chat_game', ({ chatMode = 'direct', targetUserId, messageId, payload }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = replayGameInPlace(msg, ctx.myUserId, ctx.myNickname, payload);
    if (res.updated) {
      if (msg.gameType === 'draw_guess') {
        registerDrawMonitor(ctx, msg);
      } else if (msg.gameType === 'memory_flip') {
        clearMemoryTimer(msg.id);
      }
      broadcastGameUpdate(ctx, msg);
    }
  });

  // Vibe Sync Answer
  socket.on('vibe_sync_answer', ({ chatMode = 'direct', targetUserId, messageId, optionIndex }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyVibeSyncAnswer(msg, ctx.myUserId, optionIndex);
    if (res.updated) broadcastGameUpdate(ctx, msg);
  });

  // Flip the Card (6x6 / 4x4 Memory Match)
  socket.on('memory_flip_card', ({ chatMode = 'direct', targetUserId, messageId, cardIndex }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyMemoryFlip(msg, ctx.myUserId, ctx.myNickname, cardIndex);
    if (!res.updated) return;

    broadcastGameUpdate(ctx, msg);

    if (res.needsMismatchResolve) {
      clearMemoryTimer(msg.id);
      const expectedEpoch = res.epoch;
      const timerId = setTimeout(() => {
        activeMemoryTimers.delete(msg.id);
        const latestCtx = resolveChatTarget(chatMode, targetUserId);
        if (!latestCtx) return;
        const resolved = resolveMemoryMismatch(msg, expectedEpoch);
        if (resolved.updated) {
          broadcastGameUpdate(latestCtx, msg);
        }
      }, res.mismatchDelayMs || 1200);
      activeMemoryTimers.set(msg.id, timerId);
    }
  });

  // Tic-Tac-Toe Move
  socket.on('ttt_move', ({ chatMode = 'direct', targetUserId, messageId, cellIndex }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyTicTacToeMove(msg, ctx.myUserId, cellIndex);
    if (res.updated) broadcastGameUpdate(ctx, msg);
  });

  // Rock Paper Scissors Pick
  socket.on('rps_pick', ({ chatMode = 'direct', targetUserId, messageId, choice }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyRpsPick(msg, ctx.myUserId, choice);
    if (res.updated) broadcastGameUpdate(ctx, msg);
  });

  // Draw & Guess (Skribbl): Drawer Picks 1 of 3 Secret Words
  socket.on('draw_select_word', ({ chatMode = 'direct', targetUserId, messageId, word }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = selectDrawWord(msg, ctx.myUserId, word);
    if (res.updated) {
      registerDrawMonitor(ctx, msg);
      broadcastGameUpdate(ctx, msg);
    }
  });

  // Draw & Guess: Live Stroke / Bucket Fill
  socket.on('draw_stroke', ({ chatMode = 'direct', targetUserId, messageId, stroke }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyDrawStroke(msg, ctx.myUserId, stroke);
    if (res.updated && ctx.partnerSocket) {
      ctx.partnerSocket.emit('game_draw_stroke_live', {
        messageId,
        stroke: res.cleanStroke
      });
    }
    if (res.updated && ctx.aiPartner) {
      triggerAiTurn(ctx, msg);
    }
  });

  // Draw & Guess: Undo Last Stroke
  socket.on('draw_undo', ({ chatMode = 'direct', targetUserId, messageId }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyDrawUndo(msg, ctx.myUserId);
    if (res.updated) broadcastGameUpdate(ctx, msg);
  });

  // Draw & Guess: Clear Canvas
  socket.on('draw_clear', ({ chatMode = 'direct', targetUserId, messageId }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyDrawClear(msg, ctx.myUserId);
    if (res.updated) broadcastGameUpdate(ctx, msg);
  });

  // Draw & Guess: Submit Guess or Reveal
  socket.on('draw_guess_attempt', ({ chatMode = 'direct', targetUserId, messageId, guess, revealOnly }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = applyDrawGuess(msg, ctx.myUserId, ctx.myNickname, guess, !!revealOnly);
    if (res.updated) {
      if (msg.gameState?.phase === 'round_over' || msg.gameState?.phase === 'series_over') {
        activeDrawMonitors.delete(msg.id);
      }
      broadcastGameUpdate(ctx, msg);
    }
  });

  // Draw & Guess: Live Drawer / Panel Chat Message
  socket.on('draw_chat_message', ({ chatMode = 'direct', targetUserId, messageId, text }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const trimmed = String(text || '').trim().substring(0, 120);
    if (!trimmed) return;

    const scopeKey = ctx.mode === 'direct' ? getConversationKey(ctx.myUserId, targetUserId) : ctx.roomId;
    const safetyDraw = enforceChatSafety(scopeKey, trimmed);
    if (!safetyDraw.allowed) return;
    const safeText = safetyDraw.text;

    const res = applyDrawChatMessage(msg, ctx.myUserId, ctx.myNickname, safeText);
    if (res.isSpoiler) {
      socket.emit('message_moderated', { reason: res.error });
      return;
    }
    if (res.updated) {
      broadcastGameUpdate(ctx, msg);
    }
  });

  // End Active Game (Draw & Guess / Flip the Card) for Both Players
  socket.on('end_chat_game', ({ chatMode = 'direct', targetUserId, messageId }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = endChatGame(msg, ctx.myUserId, ctx.myNickname);
    if (res.updated) {
      activeDrawMonitors.delete(msg.id);
      clearMemoryTimer(msg.id);
      broadcastGameUpdate(ctx, msg);
    }
  });

  // Draw & Guess: Permanently End Game for Both Players (backward-compatible alias)
  socket.on('end_draw_game', ({ chatMode = 'direct', targetUserId, messageId }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    const res = endChatGame(msg, ctx.myUserId, ctx.myNickname);
    if (res.updated) {
      activeDrawMonitors.delete(msg.id);
      clearMemoryTimer(msg.id);
      broadcastGameUpdate(ctx, msg);
    }
  });

  // Emoji Reaction on 1-on-1 message
  socket.on('react_message', ({ chatMode = 'direct', targetUserId, messageId, emoji }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx || !emoji) return;
    const msg = ctx.messages.find((m) => m.id === messageId);
    if (!msg || msg.isSystem) return;
    if (!msg.reactions) msg.reactions = {};
    if (!Array.isArray(msg.reactions[emoji])) msg.reactions[emoji] = [];
    const idx = msg.reactions[emoji].indexOf(ctx.myUserId);
    if (idx === -1) {
      msg.reactions[emoji].push(ctx.myUserId);
    } else {
      msg.reactions[emoji].splice(idx, 1);
      if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    }
    const payload = { chatMode: ctx.mode, messageId, reactions: msg.reactions };
    socket.emit('message_reacted', payload);
    if (ctx.partnerSocket) ctx.partnerSocket.emit('message_reacted', payload);
  });

  // ==============================================================
  // PHASE 3A: PUBLIC TOPIC LOUNGES
  // ==============================================================

  socket.on('get_lounges_summary', () => {
    socket.emit('lounges_summary', getLoungesSummary());
  });

  socket.on('join_lounge', ({ loungeId }) => {
    if (!socket.userId || !loungeId) return;
    const user = usersRegistry.get(socket.userId);
    if (!user) return;

    // Leave previous socket.io lounge rooms
    for (const roomName of socket.rooms) {
      if (roomName.startsWith('lounge:')) {
        socket.leave(roomName);
      }
    }

    const loungeData = joinLoungeMember(loungeId, user);
    if (!loungeData) return;

    socket.join(`lounge:${loungeId}`);
    socket.emit('lounge_joined', loungeData);
    io.to(`lounge:${loungeId}`).emit('lounge_members_updated', {
      loungeId,
      members: loungeData.members
    });
    const joinedLounge = getLounge(loungeId);
    if (joinedLounge) {
      io.to(`lounge:${loungeId}`).emit('lounge_prompt_updated', {
        loungeId,
        ...getLoungeTopicMeta(joinedLounge)
      });
    }
    io.emit('lounges_summary', getLoungesSummary());
  });

  socket.on('leave_lounge', ({ loungeId }) => {
    if (!socket.userId) return;
    const leftIds = leaveAllLounges(socket.userId);
    for (const roomName of socket.rooms) {
      if (roomName.startsWith('lounge:')) {
        socket.leave(roomName);
      }
    }
    leftIds.forEach((id) => {
      const l = getLounge(id);
      if (l) {
        io.to(`lounge:${id}`).emit('lounge_members_updated', {
          loungeId: id,
          members: Array.from(l.members.values())
        });
        io.to(`lounge:${id}`).emit('lounge_prompt_updated', {
          loungeId: id,
          ...getLoungeTopicMeta(l)
        });
      }
    });
    io.emit('lounges_summary', getLoungesSummary());
  });

  socket.on('send_lounge_message', ({ loungeId, text }) => {
    if (!socket.userId || !loungeId) return;
    const rl = checkRateLimit(socket.vibePass || socket.userId, 'lounge', 6, 10000);
    if (!rl.allowed) {
      socket.emit('message_moderated', { reason: rl.reason });
      return;
    }
    const lounge = getLounge(loungeId);
    const user = usersRegistry.get(socket.userId);
    if (!lounge || !user) return;

    const trimmed = (text || '').trim().substring(0, 600);
    if (!trimmed) return;

    const safetyLounge = enforceChatSafety(`lounge:${loungeId}`, trimmed);
    if (!safetyLounge.allowed) return;
    const safeText = safetyLounge.text;

    const msg = addLoungeMessage(loungeId, {
      id: `lmsg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      loungeId,
      senderUserId: user.userId,
      senderNickname: user.nickname,
      senderAge: user.age,
      senderGender: user.gender,
      senderCountry: user.country,
      senderCountryCode: user.countryCode,
      text: safeText,
      reactions: {},
      timestamp: Date.now()
    });

    io.to(`lounge:${loungeId}`).emit('new_lounge_message', msg);
    io.emit('lounges_summary', getLoungesSummary());
  });

  socket.on('react_lounge_message', ({ loungeId, messageId, emoji }) => {
    if (!socket.userId || !loungeId || !messageId || !emoji) return;
    const res = toggleLoungeReaction(loungeId, messageId, socket.userId, emoji);
    if (res) {
      io.to(`lounge:${loungeId}`).emit('lounge_message_reacted', { loungeId, ...res });
    }
  });

  socket.on('roll_lounge_prompt', ({ loungeId }) => {
    if (!socket.userId || !loungeId) return;
    const res = voteLoungeTopic(loungeId, socket.userId, Date.now());
    if (!res) return;
    if (res.error) {
      socket.emit('lounge_topic_notice', { loungeId, reason: res.error });
      return;
    }
    if (res.cooldown) {
      socket.emit('lounge_topic_notice', {
        loungeId,
        waitSec: res.waitSec,
        reason: `⏳ Topic is locked for ${res.waitSec}s so everyone can chat first!`
      });
      return;
    }
    const { systemMessage, switched, ...topicMeta } = res;
    io.to(`lounge:${loungeId}`).emit('lounge_prompt_updated', { loungeId, ...topicMeta });
    if (switched) {
      if (systemMessage) {
        io.to(`lounge:${loungeId}`).emit('new_lounge_message', systemMessage);
      }
      io.emit('lounges_summary', getLoungesSummary());
    }
  });

  // ==============================================================
  // PHASE 3B: MUTUAL "SAVE VIBE" & RECONNECT PASS
  // ==============================================================

  socket.on('get_saved_vibes', ({ knownSavedPasses } = {}) => {
    if (!socket.vibePass) return;
    if (Array.isArray(knownSavedPasses)) {
      socket.knownSavedPasses = knownSavedPasses;
    }
    socket.emit('saved_vibes_status', getSavedVibesForPass(socket.vibePass, socket.knownSavedPasses || []));
  });

  socket.on('request_save_vibe', ({ chatMode = 'direct', targetUserId }) => {
    const ctx = resolveChatTarget(chatMode, targetUserId);
    if (!ctx) return;

    const myPass = userIdToVibePass.get(ctx.myUserId);
    const partnerPass = userIdToVibePass.get(ctx.partnerUserId);
    if (!myPass || !partnerPass) return;

    const reqKey = getConversationKey(ctx.myUserId, ctx.partnerUserId);
    if (!pendingVibeRequests.has(reqKey)) {
      pendingVibeRequests.set(reqKey, new Set());
    }
    const reqSet = pendingVibeRequests.get(reqKey);
    reqSet.add(ctx.myUserId);

    // Check if partner already requested -> MUTUAL VIBE CONFIRMED!
    if (reqSet.has(ctx.partnerUserId)) {
      const bondInfo = createMutualVibeBondByUsers(ctx.myUserId, ctx.partnerUserId);
      const bondKey = bondInfo?.bond?.bondId || getBondKey(myPass, partnerPass);
      const createdAt = bondInfo?.bond?.createdAt || Date.now();
      pendingVibeRequests.delete(reqKey);

      const myUser = usersRegistry.get(ctx.myUserId);
      const partnerUser = usersRegistry.get(ctx.partnerUserId);

      socket.emit('vibe_bond_confirmed', {
        partnerUserId: ctx.partnerUserId,
        partnerPass,
        partnerProfile: partnerUser || { userId: ctx.partnerUserId, nickname: ctx.partnerNickname },
        bondId: bondKey,
        createdAt
      });

      if (ctx.partnerSocket) {
        ctx.partnerSocket.emit('vibe_bond_confirmed', {
          partnerUserId: ctx.myUserId,
          partnerPass: myPass,
          partnerProfile: myUser || { userId: ctx.myUserId, nickname: ctx.myNickname },
          bondId: bondKey,
          createdAt
        });
      }
    } else {
      // One-sided request: notify both so UI updates
      socket.emit('save_vibe_pending', {
        partnerUserId: ctx.partnerUserId,
        requestedByMe: true,
        requestedByPartner: false
      });

      if (ctx.partnerSocket) {
        ctx.partnerSocket.emit('save_vibe_pending', {
          partnerUserId: ctx.myUserId,
          partnerNickname: ctx.myNickname,
          requestedByMe: false,
          requestedByPartner: true
        });
      }
    }
  });

  // ==============================================================
  // PHASE 4: SPEED VIBE VOTE & VIBE COMPLIMENTS / BADGES
  // ==============================================================

  socket.on('speed_vibe_vote', ({ vote }) => {
    const roomId = socketToRoom.get(socket.id);
    const room = roomId ? activeRooms.get(roomId) : null;
    if (!room || !room.isSpeedMode) return;

    const myMeta = room.userMeta[socket.id];
    const partnerSocketId = room.users.find((id) => id !== socket.id);
    const partnerSocket = partnerSocketId ? io.sockets.sockets.get(partnerSocketId) : null;
    const partnerMeta = partnerSocketId ? room.userMeta[partnerSocketId] : null;
    if (!myMeta || !partnerMeta) return;

    if (vote === 'next') {
      handleLeaveRoom(socket.id, 'skipped');
      socket.emit('speed_vibe_result', { outcome: 'next' });
      return;
    }

    if (vote === 'keep') {
      room.speedVotes[myMeta.userId] = 'keep';
      if (room.speedVotes[partnerMeta.userId] === 'keep') {
        room.isSpeedMode = false;
        const bondInfo = createMutualVibeBondByUsers(myMeta.userId, partnerMeta.userId);
        io.to(roomId).emit('speed_vibe_result', { outcome: 'keep' });

        if (bondInfo) {
          const myReg = usersRegistry.get(myMeta.userId);
          const partnerReg = usersRegistry.get(partnerMeta.userId);
          socket.emit('vibe_bond_confirmed', {
            partnerUserId: partnerMeta.userId,
            partnerPass: bondInfo.passB,
            partnerProfile: partnerReg || partnerMeta,
            bondId: bondInfo.bond.bondId,
            createdAt: bondInfo.bond.createdAt
          });
          if (partnerSocket) {
            partnerSocket.emit('vibe_bond_confirmed', {
              partnerUserId: myMeta.userId,
              partnerPass: bondInfo.passA,
              partnerProfile: myReg || myMeta,
              bondId: bondInfo.bond.bondId,
              createdAt: bondInfo.bond.createdAt
            });
          }
        }
      } else {
        socket.emit('speed_vibe_waiting', { waitingForPartner: true });
        if (partnerSocket) {
          partnerSocket.emit('speed_vibe_partner_kept', { partnerNickname: myMeta.nickname });
        }
      }
    }
  });

  socket.on('give_vibe_badge', ({ targetUserId, badgeId }) => {
    if (!socket.userId || !targetUserId || !badgeId) return;
    const res = giveVibeBadge(socket.userId, targetUserId, badgeId);
    if (res.error) return;

    const targetUser = usersRegistry.get(targetUserId);
    const senderUser = usersRegistry.get(socket.userId);
    socket.emit('vibe_badge_sent', {
      targetUserId,
      targetNickname: targetUser?.nickname || 'Partner',
      senderNickname: senderUser?.nickname || 'You',
      badgeId,
      badgeLabel: res.badgeLabel,
      badgeIcon: res.badgeIcon,
      badges: res.badges,
      alreadyGiven: !!res.alreadyGiven
    });

    if (res.awarded) {
      broadcastUserList();
      if (targetUser?.socketId) {
        io.to(targetUser.socketId).emit('vibe_badge_received', {
          fromUserId: socket.userId,
          fromNickname: senderUser?.nickname || 'Stranger',
          badgeId,
          badgeLabel: res.badgeLabel,
          badgeIcon: res.badgeIcon,
          badges: res.badges
        });
      }
    }
  });

  // ==============================================================
  // PHASE 7, 8 & 9: VIBE RADAR, AURA, BOOST, REWIND
  // ==============================================================

  socket.on('get_vibe_radar', () => {
    if (!socket.userId) return;
    socket.emit('vibe_radar', {
      matches: computeVibeRadarForUser(socket.userId, Array.from(usersRegistry.values()))
    });
  });

  socket.on('set_aura_style', ({ auraStyle }) => {
    if (!socket.vibePass) return;
    const valid = ['default', 'gold', 'neon', 'rose'];
    if (!valid.includes(auraStyle)) return;
    const current = getVibePassMeta(socket.vibePass);
    const cost = auraStyle === 'default' || current?.aura_style === auraStyle ? 0 : 30;
    const res = setAuraStyle(socket.vibePass, auraStyle, cost);
    if (res.error) {
      socket.emit('message_moderated', { reason: res.error });
      return;
    }
    const reg = vibePassesRegistry.get(socket.vibePass);
    if (reg) reg.auraStyle = auraStyle;
    socket.emit('vibe_wallet_updated', {
      sparks: res.meta.sparks,
      auraStyle: res.meta.aura_style,
      boostUntil: res.meta.boost_until
    });
    broadcastUserList();
  });

  socket.on('activate_spotlight_boost', () => {
    if (!socket.vibePass) return;
    const res = activateSpotlightBoost(socket.vibePass, 15 * 60 * 1000, 40);
    if (res.error) {
      socket.emit('message_moderated', { reason: res.error });
      return;
    }
    const reg = vibePassesRegistry.get(socket.vibePass);
    if (reg) reg.boostUntil = res.meta.boost_until;
    socket.emit('vibe_wallet_updated', {
      sparks: res.meta.sparks,
      auraStyle: res.meta.aura_style,
      boostUntil: res.meta.boost_until
    });
    broadcastUserList();
  });

  socket.on('rewind_last_match', () => {
    if (!socket.userId || !socket.vibePass) return;
    const last = lastRandomPartnerMap.get(socket.userId);
    if (!last || !last.partnerUserId) {
      socket.emit('message_moderated', { reason: 'No recent random partner to rewind.' });
      return;
    }
    const targetUser = usersRegistry.get(last.partnerUserId);
    if (!targetUser || !targetUser.isOnline) {
      socket.emit('message_moderated', { reason: `${last.partnerNickname || 'That stranger'} is no longer online.` });
      return;
    }
    const meta = getVibePassMeta(socket.vibePass);
    if (!meta || meta.sparks < 20) {
      socket.emit('message_moderated', { reason: 'Need 20 Sparks to Rewind your last skip.' });
      return;
    }
    const updatedMeta = addSparks(socket.vibePass, -20);
    socket.emit('vibe_wallet_updated', {
      sparks: updatedMeta.sparks,
      auraStyle: updatedMeta.aura_style,
      boostUntil: updatedMeta.boost_until
    });
    socket.emit('rewind_match_target', { targetUserId: last.partnerUserId });
  });

  // 8. Disconnect - Mark offline
  socket.on('disconnect', () => {
    if (socket.userId) {
      clearAiTimersForHuman(socket.userId);
      const leftIds = leaveAllLounges(socket.userId);
      leftIds.forEach((id) => {
        const l = getLounge(id);
        if (l) {
          io.to(`lounge:${id}`).emit('lounge_members_updated', {
            loungeId: id,
            members: Array.from(l.members.values())
          });
          io.to(`lounge:${id}`).emit('lounge_prompt_updated', {
            loungeId: id,
            ...getLoungeTopicMeta(l)
          });
        }
      });
      if (leftIds.length > 0) {
        io.emit('lounges_summary', getLoungesSummary());
      }

      markVibePassOffline(socket.userId);
      const user = usersRegistry.get(socket.userId);
      if (user && user.socketId === socket.id) {
        user.isOnline = false;
        user.socketId = null;
        user.lastSeen = Date.now();
        broadcastUserList();
      }
    }
    handleLeaveRoom(socket.id, 'disconnected');
  });
});

app.get('/health', (req, res) => {
  const registeredOnline = Array.from(usersRegistry.values()).filter((u) => u.isOnline).length;
  res.json({
    status: 'ok',
    uptimeSec: Math.round(process.uptime()),
    memMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    online: io.engine.clientsCount,
    registeredOnline,
    waiting: waitingQueue.length,
    activeRooms: activeRooms.size,
    conversations: conversations.size,
    lounges: getLoungesSummary().length
  });
});

// Serve compiled Astro static bundle (`dist/`) in production
const distDir = path.resolve(process.cwd(), 'dist');

// Canonical host (non-www) + trailing-slash (no trailing slash) 301 normalization
const configuredSiteUrl = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
let canonicalHost = '';
let canonicalProtocol = 'https';
if (configuredSiteUrl) {
  try {
    const parsed = new URL(configuredSiteUrl);
    canonicalHost = parsed.host.toLowerCase();
    canonicalProtocol = parsed.protocol.replace(/:$/, '') || 'https';
  } catch { }
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/socket.io') || req.path.startsWith('/api/') || req.path === '/health') {
    return next();
  }

  const reqHost = String(req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isLocalHost = reqHost.startsWith('localhost') || reqHost.startsWith('127.0.0.1');
  const needsHostRedirect =
    canonicalHost &&
    !isLocalHost &&
    reqHost &&
    reqHost !== canonicalHost &&
    reqHost === `www.${canonicalHost}`;

  const hasTrailingSlash =
    req.path.length > 1 &&
    req.path.endsWith('/') &&
    !path.extname(req.path);

  if (needsHostRedirect || hasTrailingSlash) {
    const targetPath = hasTrailingSlash ? req.path.replace(/\/+$/, '') || '/' : req.path;
    const queryIdx = req.originalUrl.indexOf('?');
    const queryStr = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
    const targetOrigin = needsHostRedirect ? `${canonicalProtocol}://${canonicalHost}` : '';
    return res.redirect(301, `${targetOrigin}${targetPath}${queryStr}`);
  }

  if (req.path === '/chat' || req.path === '/admin' || req.path.startsWith('/admin/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  if (req.path === '/404' || req.path === '/404.html') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const notFoundFile = path.join(distDir, '404.html');
    if (fs.existsSync(notFoundFile)) {
      return res.status(404).sendFile(notFoundFile);
    }
    return res.status(404).send('Not Found');
  }

  return next();
});

// Register SSR /blog, /blog/:slug, dynamic /sitemap.xml, and hidden /api/admin/* blog routes
registerBlogRoutes(app, { distDir });

if (process.env.SERVE_STATIC !== 'false' && fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      extensions: ['html'],
      redirect: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}_astro${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (
          filePath.includes(`${path.sep}flags${path.sep}`) ||
          /\.(png|svg|ico|webp|jpg|jpeg|webmanifest)$/i.test(filePath)
        ) {
          res.setHeader('Cache-Control', 'public, max-age=86400');
        } else if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      }
    })
  );

  // Serve directory index HTML for clean extensionless URLs without trailing-slash redirects
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (path.extname(req.path)) return next();
    const safeRel = path.normalize(req.path).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    const candidate = safeRel ? path.join(distDir, safeRel, 'index.html') : path.join(distDir, 'index.html');
    if (candidate.startsWith(distDir) && fs.existsSync(candidate)) {
      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(candidate);
    }
    return next();
  });

  const notFoundFile = path.join(distDir, '404.html');
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (fs.existsSync(notFoundFile)) {
      return res.status(404).sendFile(notFoundFile);
    }
    return res.status(404).send('Not Found');
  });

  console.log(`[VibeChat Server] Serving production static build from ${distDir}`);
}

httpServer.listen(PORT, () => {
  console.log(`[VibeChat Server] Real-time engine listening on port ${PORT}`);
});

function gracefulShutdown(signal) {
  console.log(`[VibeChat Server] Received ${signal}, shutting down cleanly...`);
  io.close(() => {
    httpServer.close(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));