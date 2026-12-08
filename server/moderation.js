import fs from 'node:fs';
import path from 'node:path';

const WORD_LIST_PATH = path.resolve(process.cwd(), 'server', 'data', 'blockedWords.json');

let cachedLists = null;

function loadWordLists() {
  if (cachedLists) return cachedLists;
  try {
    const raw = fs.readFileSync(WORD_LIST_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    cachedLists = {
      strictSubstrings: (parsed.strictSubstrings || []).map((w) => collapsePhonetic(w)),
      exactTokens: new Set((parsed.exactTokens || []).map((w) => normalizeToken(w))),
      hindiDevanagari: parsed.hindiDevanagari || []
    };
  } catch (err) {
    console.warn('[Moderation] Failed to load blockedWords.json, using empty fallback:', err?.message);
    cachedLists = { strictSubstrings: [], exactTokens: new Set(), hindiDevanagari: [] };
  }
  return cachedLists;
}

export function reloadBlockedWords() {
  cachedLists = null;
  return loadWordLists();
}

const LEET_MAP = {
  '@': 'a',
  '4': 'a',
  '3': 'e',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  '$': 's',
  '7': 't',
  '8': 'b',
  '+': 't'
};

const NUMBER_WORDS = {
  zero: '0', oh: '0',
  one: '1', ek: '1',
  two: '2', do: '2',
  three: '3', teen: '3',
  four: '4', char: '4',
  five: '5', paanch: '5', panch: '5',
  six: '6', che: '6', chhah: '6',
  seven: '7', saat: '7',
  eight: '8', aath: '8',
  nine: '9', nau: '9'
};

function stripUnicodeNoise(str) {
  return String(str || '')
    .normalize('NFKD')
    .replace(/[\u200B-\u200D\uFEFF\u0300-\u036f]/g, '')
    .toLowerCase();
}

function applyLeet(str) {
  return stripUnicodeNoise(str).replace(/[@431!|05$78+]/g, (ch) => LEET_MAP[ch] || ch);
}

function normalizeToken(str) {
  return applyLeet(str)
    .replace(/[^a-z]/g, '')
    .replace(/(.)\1{2,}/g, '$1');
}

function collapsePhonetic(str) {
  return applyLeet(str)
    .replace(/[^a-z]/g, '')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1');
}

// Collapse spaced single-letter chains like "f u c k" or "i n s t a" without merging normal words
function collapseSpacedLetters(str) {
  return str.replace(/(?:^|\s)([a-z@0-9](?:[\s._*\-]+[a-z@0-9]){1,14})(?=\s|$)/gi, (full, group) => {
    const compacted = group.replace(/[\s._*\-]+/g, '');
    return ` ${compacted} `;
  });
}

function convertSpokenNumbersToDigits(str) {
  return stripUnicodeNoise(str).replace(
    /\b(?:zero|oh|one|ek|two|do|three|teen|four|char|five|paanch|panch|six|che|chhah|seven|saat|eight|aath|nine|nau)\b(?:\s+\b(?:zero|oh|one|ek|two|do|three|teen|four|char|five|paanch|panch|six|che|chhah|seven|saat|eight|aath|nine|nau)\b){3,}/g,
    (seq) =>
      seq
        .split(/\s+/)
        .map((w) => NUMBER_WORDS[w] ?? '')
        .join('')
  );
}

export function containsAbusiveContent(text) {
  const { strictSubstrings, exactTokens, hindiDevanagari } = loadWordLists();
  const unicodeClean = stripUnicodeNoise(text);

  for (const hw of hindiDevanagari) {
    if (hw && unicodeClean.includes(hw)) {
      return true;
    }
  }

  // Collapse spaced single letters first ("f u c k" -> "fuck", "m . c" -> "mc")
  const spacedFixed = collapseSpacedLetters(applyLeet(text));
  const rawTokens = spacedFixed.split(/[^a-z]+/).filter(Boolean);

  for (const tok of rawTokens) {
    const tokSingle = tok.replace(/(.)\1{2,}/g, '$1');
    const tokCollapsed = tok.replace(/(.)\1+/g, '$1');
    const tokPhonetic = collapsePhonetic(tok);

    if (exactTokens.has(tok) || exactTokens.has(tokSingle) || exactTokens.has(tokCollapsed) || exactTokens.has(tokPhonetic)) {
      return true;
    }

    for (const root of strictSubstrings) {
      if (root && (tokPhonetic.includes(root) || tokCollapsed.includes(root))) {
        return true;
      }
    }
  }

  // Also check symbol-obfuscated contiguous form within short separator runs ("f*u*c*k", "b.i.t.c.h")
  const symbolStripped = applyLeet(text).replace(/[.*_\-`'~^]+/g, '');
  const symTokens = symbolStripped.split(/[^a-z]+/).filter(Boolean);
  for (const tok of symTokens) {
    const tokCollapsed = tok.replace(/(.)\1+/g, '$1');
    const tokPhonetic = collapsePhonetic(tok);
    if (exactTokens.has(tok) || exactTokens.has(tokCollapsed)) return true;
    for (const root of strictSubstrings) {
      if (root && (tokPhonetic.includes(root) || tokCollapsed.includes(root))) {
        return true;
      }
    }
  }

  return false;
}

const SINGLE_PHONE_REGEX = /(?:\+?\d[\s.\-()_]*){7,}/;
const SOCIAL_URL_REGEX = /(?:instagram\.com|ig\.me|snapchat\.com|t\.me|telegram\.me|wa\.me|whatsapp\.com|discord\.gg|https?:\/\/|www\.)/i;
const HANDLE_REGEX = /(?:^|\s)@[a-zA-Z0-9_.]{3,}/;
const SOCIAL_KEYWORD_AND_ID_REGEX =
  /\b(?:insta(?:gram)?|ig|snap(?:chat)?|telegram|tg|whatsapp|wa|discord|kik|facebook|fb|insta\s*id|my\s*id)\b(?:\s*(?:id|is|pe|par|on|me|:|-|=|@))*\s*[a-zA-Z0-9_.]{3,}/i;
const REVERSE_ID_AND_SOCIAL_REGEX =
  /[a-zA-Z0-9_]{3,}[._][a-zA-Z0-9_.]{1,}\s+(?:on\s+)?\b(?:insta(?:gram)?|ig|snap(?:chat)?|telegram|tg|discord)\b/i;

function detectSingleContact(text) {
  const converted = convertSpokenNumbersToDigits(text);
  if (SINGLE_PHONE_REGEX.test(converted)) {
    return { kind: 'phone', reason: 'Phone numbers are not allowed for safety.' };
  }

  const spacedFixed = collapseSpacedLetters(stripUnicodeNoise(text));
  if (
    SOCIAL_URL_REGEX.test(text) ||
    SOCIAL_URL_REGEX.test(spacedFixed) ||
    HANDLE_REGEX.test(text) ||
    SOCIAL_KEYWORD_AND_ID_REGEX.test(spacedFixed) ||
    REVERSE_ID_AND_SOCIAL_REGEX.test(spacedFixed)
  ) {
    return { kind: 'social', reason: 'Instagram, Snapchat, Telegram & external IDs are not allowed.' };
  }

  return null;
}

// Sliding sequence window per sender+conversation to catch split phone numbers / Insta IDs
const SEQUENCE_WINDOW_MS = 2 * 60 * 1000;
const sequenceBuffers = new Map(); // `${scopeKey}:${senderKey}` -> Array<{ text, digitChunk, ts }>

export function clearSequenceBuffersOlderThan(maxAgeMs = SEQUENCE_WINDOW_MS) {
  const cutoff = Date.now() - maxAgeMs;
  for (const [k, arr] of sequenceBuffers.entries()) {
    const fresh = arr.filter((item) => item.ts >= cutoff);
    if (fresh.length === 0) sequenceBuffers.delete(k);
    else sequenceBuffers.set(k, fresh);
  }
}

function extractPureDigitChunk(text) {
  const converted = convertSpokenNumbersToDigits(text).trim();
  const digitsOnly = converted.replace(/[^\d]/g, '');
  if (!digitsOnly) return '';
  // Treat message as a phone-sequence chunk if it's mostly digits/separators or pairs digits with phone hints
  const withoutDigitsAndSep = converted.replace(/[\d\s.\-()+_,:]/g, '');
  const hasPhoneHint = /\b(?:no|num|number|call|ph|phone|mob|mobile|wa|whatsapp|ping|ring)\b/i.test(converted);
  if (withoutDigitsAndSep.length <= 3 || hasPhoneHint) {
    return digitsOnly;
  }
  return '';
}

/**
 * Check a message (and recent sender sequence) for profanity, phones, or social IDs.
 * Returns { allowed: boolean, reason?: string, category?: string }.
 */
export function evaluateChatSafety({ senderKey, scopeKey = 'global', text }) {
  const clean = String(text || '').trim();
  if (!clean) return { allowed: true };

  if (containsAbusiveContent(clean)) {
    return {
      allowed: false,
      category: 'abuse',
      reason: 'Abusive or offensive language is strictly prohibited.'
    };
  }

  const directContact = detectSingleContact(clean);
  if (directContact) {
    return {
      allowed: false,
      category: directContact.kind,
      reason: directContact.reason
    };
  }

  // Cross-message sequence check ("987" -> "654" -> "3210", or "my ig" -> "id is" -> "rohit_07")
  if (senderKey) {
    const bufKey = `${scopeKey}:${senderKey}`;
    const now = Date.now();
    const recent = (sequenceBuffers.get(bufKey) || []).filter((item) => now - item.ts < SEQUENCE_WINDOW_MS);
    const digitChunk = extractPureDigitChunk(clean);

    // 1. Consecutive digit-chunk sequence check
    if (digitChunk) {
      let combinedDigits = digitChunk;
      for (let i = recent.length - 1; i >= 0; i--) {
        if (!recent[i].digitChunk) break;
        combinedDigits = recent[i].digitChunk + combinedDigits;
      }
      if (combinedDigits.length >= 7) {
        return {
          allowed: false,
          category: 'phone_sequence',
          reason: 'Sending phone numbers across split messages is not allowed.'
        };
      }
    }

    // 2. Social ID sequence check across recent 4 messages
    const joinedWindow = [...recent.slice(-3).map((r) => r.text), clean].join(' ');
    const joinedSpacedFixed = collapseSpacedLetters(stripUnicodeNoise(joinedWindow));
    if (
      SOCIAL_KEYWORD_AND_ID_REGEX.test(joinedSpacedFixed) ||
      REVERSE_ID_AND_SOCIAL_REGEX.test(joinedSpacedFixed)
    ) {
      return {
        allowed: false,
        category: 'social_sequence',
        reason: 'Sharing Instagram or social IDs across split messages is not allowed.'
      };
    }

    recent.push({ text: clean, digitChunk, ts: now });
    if (recent.length > 5) recent.shift();
    sequenceBuffers.set(bufKey, recent);
  }

  return { allowed: true };
}

export function sanitizeNickname(rawName) {
  const cleaned = String(rawName || 'Stranger').trim().substring(0, 20);
  if (!cleaned || containsAbusiveContent(cleaned) || detectSingleContact(cleaned)) {
    return 'Stranger';
  }
  return cleaned;
}
