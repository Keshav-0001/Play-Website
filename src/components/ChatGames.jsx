import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Gamepad2,
  X,
  Lock,
  CheckCircle2,
  Palette,
  Eraser,
  Send,
  RotateCcw,
  Eye,
  Trophy,
  Dices,
  Maximize2
} from 'lucide-react';

const DRAW_COLORS = ['#38bdf8', '#f43f5e', '#fbbf24', '#34d399', '#ffffff'];

const RPS_EMOJI = {
  rock: '🪨',
  paper: '📄',
  scissors: '✂️'
};

export function GameLauncherDrawer({ isOpen, onClose, onLaunchGame, onRollIcebreaker }) {
  const [tab, setTab] = useState('menu'); // 'menu' | 'vibe_sync' | 'draw_guess' | 'memory_flip'

  if (!isOpen) return null;

  return (
    <div className="mb-2.5 bg-[#141624] border border-indigo-500/30 rounded-2xl p-3.5 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150">
      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <Gamepad2 className="w-4 h-4 text-cyan-300 shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-extrabold text-white tracking-wide uppercase block">
              {tab === 'menu'
                ? 'Vibe Games & Activities'
                : tab === 'vibe_sync'
                ? 'Pick Vibe Sync Category'
                : tab === 'draw_guess'
                ? 'Select Skribbl Match Length'
                : 'Pick Flip Card Match Rounds'}
            </span>
            {tab === 'menu' && (
              <span className="text-[10px] text-cyan-200/80 font-medium block truncate">
                Play games side-by-side while chatting with your partner
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {tab !== 'menu' && (
            <button
              type="button"
              onClick={() => setTab('menu')}
              className="px-2 py-1 rounded-lg text-[11px] font-bold text-neutral-300 hover:text-white bg-white/[0.06]"
            >
              ← Back
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setTab('menu');
              onClose();
            }}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {tab === 'menu' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => setTab('vibe_sync')}
            className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 hover:from-indigo-500/25 hover:to-purple-500/25 border border-indigo-500/30 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="text-xl mb-1">🔮</div>
            <div className="text-xs font-bold text-white">Vibe Sync</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Blind reveal</div>
          </button>

          <button
            type="button"
            onClick={() => setTab('memory_flip')}
            className="p-3 rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 border border-amber-500/30 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="text-xl mb-1">🃏</div>
            <div className="text-xs font-bold text-white">Flip the Card</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">4×4 · 3 / 5 Rounds</div>
          </button>

          <button
            type="button"
            onClick={() => setTab('draw_guess')}
            className="p-3 rounded-xl bg-gradient-to-br from-pink-500/15 to-rose-500/15 hover:from-pink-500/25 hover:to-rose-500/25 border border-pink-500/30 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="text-xl mb-1">🎨</div>
            <div className="text-xs font-bold text-white">Draw & Guess</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">3 / 5 / 10 Rounds</div>
          </button>

          <button
            type="button"
            onClick={() => {
              onLaunchGame('tic_tac_toe');
              onClose();
            }}
            className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/15 to-sky-500/15 hover:from-cyan-500/25 hover:to-sky-500/25 border border-cyan-500/30 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="text-xl mb-1">❌⭕</div>
            <div className="text-xs font-bold text-white">Tic-Tac-Toe</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Quick match</div>
          </button>

          <button
            type="button"
            onClick={() => {
              onLaunchGame('rps');
              onClose();
            }}
            className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 hover:from-emerald-500/25 hover:to-teal-500/25 border border-emerald-500/30 text-left transition-all active:scale-95 cursor-pointer col-span-2 sm:col-span-1"
          >
            <div className="text-xl mb-1">🪨📄✂️</div>
            <div className="text-xs font-bold text-white">RPS Best of 3</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Showdown</div>
          </button>

          {onRollIcebreaker && (
            <button
              type="button"
              onClick={() => {
                onRollIcebreaker();
                onClose();
              }}
              className="sm:hidden col-span-2 p-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 flex items-center justify-center gap-2 text-xs font-bold text-amber-200 transition-all active:scale-95 cursor-pointer"
            >
              <Dices className="w-4 h-4 text-amber-300" />
              <span>Roll Random Icebreaker Question</span>
            </button>
          )}
        </div>
      )}

      {tab === 'vibe_sync' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { id: 'all', label: 'Surprise Mix', icon: '🎲' },
            { id: 'chill', label: 'Chill Vibes', icon: '🌊' },
            { id: 'would_you_rather', label: 'Would You Rather', icon: '⚖️' },
            { id: 'deep', label: 'Deep 3AM', icon: '🌙' },
            { id: 'spicy', label: 'Flirt & Spicy', icon: '🌶️' }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onLaunchGame('vibe_sync', { category: cat.id });
                setTab('menu');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#1a1d2e] hover:bg-indigo-600/25 border border-white/[0.08] hover:border-indigo-400/50 text-center transition-all active:scale-95 cursor-pointer"
            >
              <div className="text-lg">{cat.icon}</div>
              <div className="text-[11px] font-bold text-white mt-1">{cat.label}</div>
            </button>
          ))}
        </div>
      )}

      {tab === 'draw_guess' && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { rounds: 3, label: '3 Rounds', sub: 'Quick · 6 turns', icon: '⚡' },
            { rounds: 5, label: '5 Rounds', sub: 'Classic · 10 turns', icon: '🎨' },
            { rounds: 10, label: '10 Rounds', sub: 'Marathon · 20 turns', icon: '🏆' }
          ].map((opt) => (
            <button
              key={opt.rounds}
              type="button"
              onClick={() => {
                onLaunchGame('draw_guess', { rounds: opt.rounds });
                setTab('menu');
                onClose();
              }}
              className="p-3 rounded-xl bg-gradient-to-br from-pink-500/15 to-indigo-500/15 hover:from-pink-500/30 hover:to-indigo-500/30 border border-pink-400/35 hover:border-amber-400 text-center transition-all active:scale-95 cursor-pointer"
            >
              <div className="text-xl">{opt.icon}</div>
              <div className="text-xs font-extrabold text-white mt-1">{opt.label}</div>
              <div className="text-[10px] text-neutral-400 mt-0.5">{opt.sub}</div>
            </button>
          ))}
        </div>
      )}

      {tab === 'memory_flip' && (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { rounds: 3, label: '3-Round Match', sub: '4×4 matrix · Quick series', icon: '⚡' },
            { rounds: 5, label: '5-Round Match', sub: '4×4 matrix · Classic series', icon: '🃏' }
          ].map((opt) => (
            <button
              key={opt.rounds}
              type="button"
              onClick={() => {
                onLaunchGame('memory_flip', { rounds: opt.rounds });
                setTab('menu');
                onClose();
              }}
              className="p-3 rounded-xl bg-gradient-to-br from-amber-500/15 to-indigo-500/15 hover:from-amber-500/30 hover:to-indigo-500/30 border border-amber-400/35 hover:border-amber-300 text-center transition-all active:scale-95 cursor-pointer"
            >
              <div className="text-xl">{opt.icon}</div>
              <div className="text-xs font-extrabold text-white mt-1">{opt.label}</div>
              <div className="text-[10px] text-neutral-400 mt-0.5">{opt.sub}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DrawGuessCard({ msg, myUserId, partnerNickname, socket, chatMode, partnerUserId, onOpenSkribblArena }) {
  const gs = msg.gameState || {};
  const isDrawer = gs.drawerId === myUserId;
  const phase = gs.phase || (gs.solved || gs.revealed ? 'round_over' : 'drawing');
  const myScore = gs.scores?.[myUserId] || 0;
  const partnerScoreEntry = Object.entries(gs.scores || {}).find(([uid]) => uid !== myUserId);
  const partnerScore = partnerScoreEntry ? partnerScoreEntry[1] : 0;
  const totalRounds = gs.totalRounds || 5;
  const curRound = gs.round || 1;
  const turnInRound = gs.turnInRound || 1;
  const [showEndedScorecard, setShowEndedScorecard] = useState(false);

  const seriesStarterId = gs.seriesStarterId || gs.drawerId;
  const otherId = Object.keys(gs.players || {}).find((id) => id !== seriesStarterId) || partnerUserId;
  const nextDrawerId = turnInRound === 1 ? otherId : seriesStarterId;
  const nextDrawerLabel = nextDrawerId === myUserId
    ? 'Your Turn to Draw'
    : `${gs.players?.[nextDrawerId] || partnerNickname || 'Partner'} Draws Next`;

  const scorecard = Array.isArray(gs.scorecard) ? gs.scorecard : [];

  const handleEndGame = () => {
    socket?.emit('end_draw_game', {
      chatMode,
      targetUserId: partnerUserId,
      messageId: msg.id
    });
  };

  if (phase === 'ended') {
    return (
      <div className="w-full max-w-sm mx-auto my-2 p-4 rounded-2xl bg-gradient-to-b from-[#171822] to-[#101119] border border-white/15 shadow-lg opacity-95">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-neutral-300 truncate">
            <Palette className="w-4 h-4 text-neutral-400 shrink-0" />
            <span>Skribbl • Ended (R{curRound}/{totalRounds})</span>
          </div>
          <span className="text-xs font-black text-white px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 shrink-0">
            {myScore} - {partnerScore} pts
          </span>
        </div>

        <p className="text-xs text-rose-200 font-semibold mb-1.5 leading-snug">
          🛑 Game ended by {gs.endedBy === myUserId ? 'You' : gs.endedByNickname || partnerNickname || 'Partner'}.
        </p>

        {(myScore > 0 || partnerScore > 0) && (
          <p className="text-[11px] text-amber-200/90 font-bold mb-2">
            {gs.seriesWinner === 'tie'
              ? `🤝 Final Score Tied (${myScore} – ${partnerScore} pts)`
              : gs.seriesWinner === myUserId
              ? `🏆 You led with ${myScore} – ${partnerScore} pts`
              : `🏆 ${partnerNickname || 'Partner'} led with ${partnerScore} – ${myScore} pts`}
          </p>
        )}

        {scorecard.length > 0 && (
          <div className="mb-2">
            <button
              type="button"
              onClick={() => setShowEndedScorecard(!showEndedScorecard)}
              className="w-full py-1.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-neutral-200 text-[11px] font-bold cursor-pointer transition-all"
            >
              {showEndedScorecard ? 'Hide Scorecard ▲' : `📊 Final Scorecard (${scorecard.length} turns) ▼`}
            </button>
            {showEndedScorecard && (
              <div className="mt-2 max-h-36 overflow-y-auto space-y-1 text-left">
                {scorecard.map((row, i) => (
                  <div
                    key={`${row.round}_${row.turnInRound}_${i}`}
                    className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-between gap-2 text-[10px]"
                  >
                    <span className="text-neutral-300 truncate">
                      R{row.round}.{row.turnInRound} · <strong className="text-white">{row.word}</strong>
                    </span>
                    <span className="text-emerald-300 font-bold shrink-0">
                      {row.solved ? `+${row.guesserPts}/${row.drawerPts}` : '0 pts'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="text-[11px] text-neutral-400 text-center pt-1.5 border-t border-white/[0.06]">
          Send a new invite from <strong className="text-neutral-200">🎮 Games</strong> to play again.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm mx-auto my-2 p-4 rounded-2xl bg-gradient-to-b from-[#171a2d] to-[#10121e] border border-pink-500/40 shadow-xl">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-pink-300 truncate">
          <Palette className="w-4 h-4 shrink-0" />
          <span>Skribbl • R{curRound}/{totalRounds} (T{turnInRound}/2)</span>
        </div>
        <span className="text-xs font-black text-white px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 shrink-0">
          {myScore} - {partnerScore} pts
        </span>
      </div>

      <p className="text-xs text-neutral-300 mb-3 leading-snug">
        {phase === 'series_over'
          ? gs.seriesWinner === 'tie'
            ? `🤝 Match tied ${myScore} - ${partnerScore} pts after ${totalRounds} rounds!`
            : `🏆 ${gs.seriesWinner === myUserId ? 'You won' : partnerNickname || 'Partner'} won the ${totalRounds}-Round Series!`
          : phase === 'picking'
          ? isDrawer
            ? '🎨 Pick 1 of 3 secret words inside the Studio to start!'
            : `⏳ ${gs.drawerNickname || partnerNickname} is choosing a word...`
          : phase === 'drawing'
          ? isDrawer
            ? `✏️ Drawing "${gs.secretWord || '...'}" — watch guesses in Studio!`
            : `🤔 Hint: ${gs.wordHint || '...'} — Open Studio to draw & guess!`
          : gs.solved
          ? `🎉 ${gs.winnerId === myUserId ? 'You' : gs.winnerNickname || 'Guesser'} guessed "${gs.word}" in ${gs.lastAward?.elapsedSec || '?'}s (+${gs.lastAward?.guesserPts || 0} pts)!`
          : `⏰ Round finished! Word: "${gs.word}"`}
      </p>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onOpenSkribblArena?.(msg.id)}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all active:scale-95"
        >
          <Palette className="w-3.5 h-3.5" />
          <span>{phase === 'series_over' ? 'View Final Scorecard & Podium' : 'Open 70/30 Skribbl Studio'}</span>
        </button>

        {(phase === 'round_over' || phase === 'series_over') && (
          <button
            type="button"
            onClick={() => {
              socket?.emit('replay_chat_game', {
                chatMode,
                targetUserId: partnerUserId,
                messageId: msg.id
              });
              onOpenSkribblArena?.(msg.id);
            }}
            className="w-full py-1.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-pink-400/40 text-pink-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{phase === 'series_over' ? `New ${totalRounds}-Round Series` : `Next: ${nextDrawerLabel}`}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleEndGame}
          className="w-full py-1.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
        >
          <X className="w-3 h-3" />
          <span>End Game</span>
        </button>
      </div>
    </div>
  );
}

function MemoryFlipCard({ msg, myUserId, partnerNickname, socket, chatMode, partnerUserId, inArena = false, onOpenGameArena }) {
  const gs = msg.gameState || {};
  const totalCards = 16;
  const totalPairs = gs.totalPairs || 8;
  const totalRounds = gs.totalRounds || 5;
  const curRound = gs.round || 1;
  const matchedOwners = Array.isArray(gs.matchedOwners) ? gs.matchedOwners : Array(totalCards).fill(null);
  const flippedIndices = Array.isArray(gs.flippedIndices) ? gs.flippedIndices : [];
  const visibleCards = gs.visibleCards || {};

  const myScore = gs.scores?.[myUserId] || 0;
  const partnerScoreEntry = Object.entries(gs.scores || {}).find(([uid]) => uid !== myUserId);
  const partnerScore = partnerScoreEntry ? partnerScoreEntry[1] : 0;

  const mySeriesScore = gs.seriesScores?.[myUserId] || 0;
  const partnerSeriesEntry = Object.entries(gs.seriesScores || {}).find(([uid]) => uid !== myUserId);
  const partnerSeriesScore = partnerSeriesEntry ? partnerSeriesEntry[1] : 0;

  const pairsFound = myScore + partnerScore;
  const pairsLeft = Math.max(0, totalPairs - pairsFound);

  const phase = gs.phase || 'playing';
  const isMyTurn = phase === 'playing' && gs.turn === myUserId;
  const isPeekingMismatch = phase === 'playing' && !!gs.mismatchUntil && flippedIndices.length === 2;
  const canFlipCard = isMyTurn && !isPeekingMismatch;

  const last = gs.lastAction;

  const handleFlipCard = (cardIdx) => {
    if (!canFlipCard) return;
    if (matchedOwners[cardIdx] || flippedIndices.includes(cardIdx)) return;
    socket?.emit('memory_flip_card', {
      chatMode,
      targetUserId: partnerUserId,
      messageId: msg.id,
      cardIndex: cardIdx
    });
  };

  const handleReplayOrNext = () => {
    socket?.emit('replay_chat_game', {
      chatMode,
      targetUserId: partnerUserId,
      messageId: msg.id
    });
  };

  const handleEndGame = () => {
    socket?.emit('end_chat_game', {
      chatMode,
      targetUserId: partnerUserId,
      messageId: msg.id
    });
  };

  if (phase === 'ended') {
    return (
      <div className="w-full max-w-sm mx-auto my-2 p-4 rounded-2xl bg-gradient-to-b from-[#171822] to-[#101119] border border-white/15 shadow-lg opacity-95">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-extrabold text-neutral-300">
            🃏 Flip the Card • Ended (R{curRound}/{totalRounds})
          </span>
          <span className="text-xs font-black text-white px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10">
            {mySeriesScore} - {partnerSeriesScore} Rounds
          </span>
        </div>

        <p className="text-xs text-rose-200 font-semibold mb-1.5">
          🛑 Game ended by {gs.endedBy === myUserId ? 'You' : gs.endedByNickname || partnerNickname || 'Partner'}.
        </p>

        {(mySeriesScore > 0 || partnerSeriesScore > 0) && (
          <p className="text-[11px] text-amber-200/90 font-bold mb-2">
            {gs.seriesWinner === 'tie' || gs.winner === 'tie'
              ? `🤝 Series Tied (${mySeriesScore} – ${partnerSeriesScore} rounds)`
              : (gs.seriesWinner || gs.winner) === myUserId
              ? `🏆 You led the series (${mySeriesScore} – ${partnerSeriesScore})`
              : `🏆 ${partnerNickname || 'Partner'} led the series (${partnerSeriesScore} – ${mySeriesScore})`}
          </p>
        )}

        <div className="text-[11px] text-neutral-400 text-center pt-1.5 border-t border-white/[0.06]">
          Send a new invite from <strong className="text-neutral-200">🎮 Games</strong> to play again.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-[390px] mx-auto ${inArena ? 'my-0' : 'my-2'} p-3.5 sm:p-4 rounded-2xl bg-gradient-to-b from-[#1b192d] to-[#111320] border shadow-xl transition-all ${
        isMyTurn
          ? 'border-emerald-400/70 ring-2 ring-emerald-400/25 shadow-[0_0_24px_rgba(52,211,153,0.18)]'
          : 'border-amber-500/35'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
            <span>🃏 Flip the Card (4×4)</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] text-neutral-200">
              R{curRound}/{totalRounds}
            </span>
          </div>
          <div className="text-[10px] text-neutral-400 mt-0.5">
            Series: <strong className="text-white">{mySeriesScore} - {partnerSeriesScore}</strong> · {pairsLeft} pairs left
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-black">
          <span className="px-2 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
            You: {myScore}
          </span>
          <span className="px-2 py-1 rounded-xl bg-pink-500/15 border border-pink-400/40 text-pink-200">
            {partnerNickname || 'Partner'}: {partnerScore}
          </span>
        </div>
      </div>

      {/* Clear Turn / Series Banner Visible to Both Screens */}
      {phase === 'series_over' ? (
        <div className="mb-3 p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs font-extrabold flex items-center justify-center gap-1.5 text-center">
          <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            {gs.seriesWinner === 'tie'
              ? `Match Tied ${mySeriesScore} – ${partnerSeriesScore} after ${totalRounds} rounds! 🤝`
              : gs.seriesWinner === myUserId
              ? `You won the ${totalRounds}-Round Match (${mySeriesScore} – ${partnerSeriesScore})! 🎉`
              : `${partnerNickname || 'Partner'} won the ${totalRounds}-Round Match (${partnerSeriesScore} – ${mySeriesScore})!`}
          </span>
        </div>
      ) : phase === 'round_over' ? (
        <div className="mb-3 p-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-100 text-xs font-extrabold text-center">
          {gs.roundWinner === 'tie'
            ? `🤝 Round ${curRound} Draw (${myScore} – ${partnerScore} pairs)!`
            : gs.roundWinner === myUserId
            ? `🎉 You won Round ${curRound} (${myScore} – ${partnerScore} pairs)!`
            : `${partnerNickname || 'Partner'} won Round ${curRound} (${partnerScore} – ${myScore} pairs)!`}
        </div>
      ) : (
        <div
          className={`mb-2.5 px-3 py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-between gap-2 ${
            isPeekingMismatch
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : isMyTurn
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
              : 'bg-white/[0.05] border-white/10 text-neutral-300'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isPeekingMismatch
                  ? 'bg-amber-300 animate-ping'
                  : isMyTurn
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-amber-400/70'
              }`}
            />
            <span className="truncate">
              {isPeekingMismatch
                ? 'Memorize these 2 cards...'
                : isMyTurn
                ? `YOUR TURN — Flip card ${flippedIndices.length + 1} of 2`
                : `${partnerNickname || 'Partner'}'s turn — watch the board!`}
            </span>
          </span>
          {last?.type === 'match' && (
            <span className="text-[10px] text-emerald-300 shrink-0">
              🎯 {last.byUserId === myUserId ? 'You' : last.byNickname} +1!
            </span>
          )}
          {last?.type === 'reset' && flippedIndices.length === 0 && pairsFound === 0 && (
            <span className="text-[10px] text-cyan-300 shrink-0">
              🔄 Reset by {last.byUserId === myUserId ? 'You' : last.byNickname}
            </span>
          )}
        </div>
      )}

      {/* 4x4 Interactive Card Grid */}
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: totalCards }, (_, idx) => {
          const owner = matchedOwners[idx];
          const isMatched = !!owner;
          const isFlipped = flippedIndices.includes(idx);
          const isOpen = isMatched || isFlipped;
          const symbol = visibleCards[idx];
          const matchedByMe = owner === myUserId;

          return (
            <button
              key={idx}
              type="button"
              disabled={!canFlipCard || isOpen}
              onClick={() => handleFlipCard(idx)}
              className={`aspect-square rounded-xl border flex items-center justify-center relative select-none transition-all duration-150 ${
                isMatched
                  ? matchedByMe
                    ? 'bg-cyan-500/20 border-cyan-400/60 shadow-inner'
                    : 'bg-pink-500/20 border-pink-400/60 shadow-inner'
                  : isFlipped
                  ? 'bg-[#262a47] border-amber-300 ring-2 ring-amber-400/40 scale-[1.03] shadow-lg'
                  : canFlipCard
                  ? 'bg-gradient-to-br from-[#20243d] to-[#171a2d] hover:from-indigo-600/35 hover:to-amber-500/25 border-white/15 hover:border-amber-300/70 cursor-pointer active:scale-95'
                  : 'bg-[#171a2a] border-white/[0.08] opacity-85 cursor-default'
              }`}
            >
              {isOpen ? (
                <>
                  <span className="text-2xl sm:text-3xl">
                    {symbol || '✨'}
                  </span>
                  {isMatched && (
                    <span
                      className={`absolute bottom-1 right-1 w-2 h-2 rounded-full ${
                        matchedByMe ? 'bg-cyan-300' : 'bg-pink-300'
                      }`}
                    />
                  )}
                </>
              ) : (
                <span className="text-xs sm:text-sm font-black text-indigo-300/50">?</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Controls: Next Round / Reset / Play Again + End Game */}
      <div className="mt-3 pt-2.5 border-t border-white/[0.08] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleReplayOrNext}
          className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            phase === 'round_over' || phase === 'series_over'
              ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/50 text-amber-200'
              : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-indigo-200'
          }`}
        >
          <RotateCcw className="w-3 h-3 shrink-0" />
          <span>
            {phase === 'series_over'
              ? `New ${totalRounds}-Round Match`
              : phase === 'round_over'
              ? `Next Round (${curRound + 1}/${totalRounds}) →`
              : 'Reset Round'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleEndGame}
          title="End game for both players"
          className="py-1.5 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
        >
          <X className="w-3 h-3 shrink-0" />
          <span>End Game</span>
        </button>
      </div>
      {!inArena && onOpenGameArena && (
        <button
          type="button"
          onClick={() => onOpenGameArena(msg.id)}
          className="mt-2 w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600/80 to-violet-600/80 hover:from-indigo-500 hover:to-violet-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
        >
          <Maximize2 className="w-3 h-3" />
          <span>Open 70/30 Game + Chat View</span>
        </button>
      )}
    </div>
  );
}

export function GameMessageCard({
  msg,
  myUserId,
  partnerUserId,
  partnerNickname,
  socket,
  chatMode,
  onLaunchGame,
  onOpenSkribblArena,
  onOpenGameArena,
  inArena = false
}) {
  const gs = msg.gameState || {};
  const invite = msg.gameInvite;
  const openStudioFn = onOpenGameArena || onOpenSkribblArena;

  // Handle Pending / Rejected Game Request Gate (Applies to all games)
  if (invite && invite.status === 'pending') {
    const iRequested = invite.requestedBy === myUserId;
    return (
      <div className="w-full max-w-sm mx-auto my-2 p-4 rounded-2xl bg-gradient-to-b from-[#1b1a2e] to-[#111320] border border-amber-400/50 shadow-xl text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider mb-2">
          <span>{invite.gameIcon || '🎮'}</span>
          <span>Game Challenge</span>
        </div>

        {iRequested ? (
          <>
            <p className="text-xs sm:text-sm font-bold text-white leading-snug">
              Waiting for <span className="text-amber-300">{partnerNickname || 'your partner'}</span> to accept{' '}
              <span className="text-indigo-300">{invite.gameLabel}</span>...
            </p>
            <p className="text-[11px] text-neutral-400 mt-1.5">
              ⏳ You'll hear a chime as soon as they accept!
            </p>
          </>
        ) : (
          <>
            <p className="text-xs sm:text-sm font-bold text-white leading-snug">
              <span className="text-amber-300">{invite.requestedByNickname || partnerNickname || 'Partner'}</span>{' '}
              requested you to play <span className="text-indigo-300">{invite.gameLabel}</span>!
            </p>
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              <button
                type="button"
                onClick={() =>
                  socket?.emit('respond_game_invite', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id,
                    decision: 'reject'
                  })
                }
                className="py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs transition-all active:scale-95 cursor-pointer"
              >
                ✕ Reject
              </button>
              <button
                type="button"
                onClick={() =>
                  socket?.emit('respond_game_invite', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id,
                    decision: 'accept'
                  })
                }
                className="py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-black font-extrabold text-xs shadow-lg shadow-amber-500/25 transition-all active:scale-95 cursor-pointer"
              >
                ✓ Accept
              </button>
            </div>
          </>
        )}

        {!inArena && openStudioFn && (
          <button
            type="button"
            onClick={() => openStudioFn(msg.id)}
            className="mt-2.5 w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600/80 to-indigo-600/80 hover:from-emerald-500 hover:to-indigo-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Open 70/30 Game + Chat View</span>
          </button>
        )}
      </div>
    );
  }

  if (invite && invite.status === 'rejected') {
    return (
      <div className="w-full max-w-xs mx-auto my-2 px-3.5 py-2.5 rounded-2xl bg-[#151621] border border-white/10 text-center">
        <span className="text-xs font-semibold text-neutral-400">
          {invite.gameIcon || '🎮'} {invite.gameLabel} • Declined by{' '}
          <span className="text-rose-300">{invite.respondedByNickname || partnerNickname || 'partner'}</span>
        </span>
      </div>
    );
  }

  // 1. BLIND VIBE SYNC CARD
  if (msg.gameType === 'vibe_sync') {
    if (gs.phase === 'ended') {
      return (
        <div className="w-full max-w-sm mx-auto my-2 p-4 rounded-2xl bg-[#141520] border border-white/15 text-center">
          <div className="text-xs font-extrabold text-neutral-300 mb-1">🔮 Vibe Sync • Ended</div>
          <p className="text-xs text-rose-200 font-semibold mb-1.5">
            🛑 Ended by {gs.endedBy === myUserId ? 'You' : gs.endedByNickname || partnerNickname || 'Partner'}.
          </p>
          <div className="text-[11px] text-neutral-400">
            Send a new invite from <strong className="text-neutral-200">🎮 Games</strong> to play again.
          </div>
        </div>
      );
    }

    const answeredIds = gs.answeredUserIds || [];
    const iAnswered = answeredIds.includes(myUserId) || gs.myPick !== undefined;
    const partnerAnswered = answeredIds.some((id) => id !== myUserId);

    return (
      <div className={`w-full max-w-sm mx-auto ${inArena ? 'my-0' : 'my-2'} p-4 rounded-2xl bg-gradient-to-b from-[#171a2d] to-[#10121f] border border-indigo-500/35 shadow-xl`}>
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Vibe Sync • Blind Reveal
          </span>
          {gs.revealed ? (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                gs.isMatch
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
              }`}
            >
              {gs.isMatch ? '⚡ VIBE MATCH!' : '😈 Opposites!'}
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-neutral-400 flex items-center gap-1">
              <Lock className="w-3 h-3" /> {answeredIds.length}/2 locked
            </span>
          )}
        </div>

        <p className="text-sm font-bold text-white mb-3 leading-snug">{gs.prompt}</p>

        <div className="space-y-1.5">
          {(gs.options || []).map((opt, idx) => {
            const isMyChoice = gs.revealed
              ? gs.answers?.[myUserId] === idx
              : gs.myPick === idx;
            const partnerEntry = gs.revealed && gs.answers
              ? Object.entries(gs.answers).find(([uid]) => uid !== myUserId)
              : null;
            const isPartnerChoice = partnerEntry ? partnerEntry[1] === idx : false;

            return (
              <button
                key={idx}
                type="button"
                disabled={gs.revealed}
                onClick={() =>
                  socket?.emit('vibe_sync_answer', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id,
                    optionIndex: idx
                  })
                }
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between gap-2 ${
                  isMyChoice && isPartnerChoice
                    ? 'bg-emerald-500/20 border-emerald-400 text-white'
                    : isMyChoice
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : isPartnerChoice
                    ? 'bg-pink-500/20 border-pink-400 text-pink-100'
                    : 'bg-[#1a1d2e] hover:bg-[#22263d] border-white/[0.08] text-neutral-200 cursor-pointer'
                }`}
              >
                <span>{opt}</span>
                <span className="flex items-center gap-1 shrink-0 text-[10px] font-bold">
                  {isMyChoice && (
                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/40 text-indigo-100">You</span>
                  )}
                  {isPartnerChoice && (
                    <span className="px-1.5 py-0.5 rounded bg-pink-500/40 text-pink-100">
                      {partnerNickname || 'Partner'}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {!gs.revealed && (
          <div className="mt-2.5 text-[11px] text-center text-neutral-400">
            {iAnswered && !partnerAnswered
              ? `Locked in! Waiting for ${partnerNickname || 'partner'}...`
              : !iAnswered && partnerAnswered
              ? `${partnerNickname || 'Partner'} locked in! Pick yours to reveal 👀`
              : 'Pick secretly — answers reveal together!'}
          </div>
        )}

        {gs.revealed && (
          <button
            type="button"
            onClick={() =>
              socket?.emit('replay_chat_game', {
                chatMode,
                targetUserId: partnerUserId,
                messageId: msg.id,
                payload: { category: gs.category || 'all' }
              })
            }
            className="mt-3 w-full py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-indigo-300 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Next Vibe Sync
          </button>
        )}

        {!inArena && openStudioFn && (
          <button
            type="button"
            onClick={() => openStudioFn(msg.id)}
            className="mt-2 w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600/80 to-violet-600/80 hover:from-indigo-500 hover:to-violet-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Open 70/30 Game + Chat View</span>
          </button>
        )}
      </div>
    );
  }

  // 2. FLIP THE CARD (4x4 MEMORY MATCH)
  if (msg.gameType === 'memory_flip') {
    return (
      <MemoryFlipCard
        msg={msg}
        myUserId={myUserId}
        partnerNickname={partnerNickname}
        socket={socket}
        chatMode={chatMode}
        partnerUserId={partnerUserId}
        inArena={inArena}
        onOpenGameArena={openStudioFn}
      />
    );
  }

  // 3. TIC-TAC-TOE CARD (BEST OF 5 SERIES)
  if (msg.gameType === 'tic_tac_toe') {
    const myScore = gs.scores?.[myUserId] || 0;
    const partnerScoreEntry = Object.entries(gs.scores || {}).find(([uid]) => uid !== myUserId);
    const partnerScore = partnerScoreEntry ? partnerScoreEntry[1] : 0;

    if (gs.phase === 'ended') {
      return (
        <div className="w-full max-w-xs mx-auto my-2 p-4 rounded-2xl bg-[#141520] border border-white/15 text-center">
          <div className="flex items-center justify-between text-xs font-extrabold text-neutral-300 mb-1.5">
            <span>❌⭕ Tic-Tac-Toe • Ended</span>
            <span>{myScore} - {partnerScore}</span>
          </div>
          <p className="text-xs text-rose-200 font-semibold mb-1.5">
            🛑 Ended by {gs.endedBy === myUserId ? 'You' : gs.endedByNickname || partnerNickname || 'Partner'}.
          </p>
          <div className="text-[11px] text-neutral-400">
            Send a new invite from <strong className="text-neutral-200">🎮 Games</strong> to play again.
          </div>
        </div>
      );
    }

    const boardDone = !!(gs.boardWinner || gs.winner || gs.isDraw || gs.seriesWinner);
    const isMyTurn = !boardDone && gs.turn === myUserId;
    const myMark = gs.xUserId === myUserId ? 'X' : 'O';
    const roundNum = gs.round || 1;
    const maxRounds = gs.maxRounds || 5;
    const roundWinnerId = gs.boardWinner || gs.winner;
    const winnerName = roundWinnerId === myUserId ? `You won Round ${roundNum}! 🎉` : `${partnerNickname || 'Partner'} won Round ${roundNum}!`;

    return (
      <div className={`w-full max-w-xs mx-auto ${inArena ? 'my-0' : 'my-2'} p-4 rounded-2xl bg-gradient-to-b from-[#141c29] to-[#10121c] border border-cyan-500/35 shadow-xl text-center`}>
        <div className="flex items-center justify-between mb-2.5 gap-2">
          <span className="text-xs font-extrabold text-cyan-300 truncate">
            ❌⭕ Tic-Tac-Toe • {roundNum > maxRounds ? 'Tiebreaker' : `R${roundNum}/${maxRounds}`}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-bold text-neutral-400">
              (<span className={myMark === 'X' ? 'text-cyan-400' : 'text-pink-400'}>{myMark}</span>)
            </span>
            <span className="text-xs font-black text-white px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10">
              {myScore} - {partnerScore}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 max-w-[190px] mx-auto my-2">
          {(gs.board || Array(9).fill(null)).map((cell, idx) => {
            const isWinCell = Array.isArray(gs.winLine) && gs.winLine.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                disabled={!isMyTurn || cell !== null}
                onClick={() =>
                  socket?.emit('ttt_move', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id,
                    cellIndex: idx
                  })
                }
                className={`h-14 rounded-xl text-xl font-black border transition-all flex items-center justify-center ${
                  isWinCell
                    ? 'bg-emerald-500/25 border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-[#1a1f30] border-white/10'
                } ${isMyTurn && cell === null ? 'hover:bg-cyan-500/15 hover:border-cyan-400/50 cursor-pointer' : ''} ${
                  cell === 'X' ? 'text-cyan-400' : 'text-pink-400'
                }`}
              >
                {cell}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 text-xs font-bold">
          {gs.seriesWinner ? (
            <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 flex items-center justify-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>
                {gs.seriesWinner === myUserId
                  ? `You won the Series (${myScore}-${partnerScore})!`
                  : `${partnerNickname || 'Partner'} won the Series (${partnerScore}-${myScore})!`}
              </span>
            </div>
          ) : roundWinnerId ? (
            <span className="text-emerald-400">{winnerName}</span>
          ) : gs.isDraw ? (
            <span className="text-amber-300">Round {roundNum} Draw! 🤝</span>
          ) : isMyTurn ? (
            <span className="text-cyan-300 animate-pulse">Your turn! Tap a square</span>
          ) : (
            <span className="text-neutral-400">Waiting for {partnerNickname || 'partner'}...</span>
          )}
        </div>

        {boardDone && (
          <button
            type="button"
            onClick={() =>
              socket?.emit('replay_chat_game', {
                chatMode,
                targetUserId: partnerUserId,
                messageId: msg.id
              })
            }
            className="mt-2.5 w-full py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />{' '}
            {gs.seriesWinner
              ? 'New 5-Round Series'
              : roundNum >= maxRounds
              ? 'Sudden Death Round →'
              : `Next Round (${roundNum + 1}/${maxRounds}) →`}
          </button>
        )}

        {!inArena && openStudioFn && (
          <button
            type="button"
            onClick={() => openStudioFn(msg.id)}
            className="mt-2 w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600/80 to-cyan-600/80 hover:from-indigo-500 hover:to-cyan-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Open 70/30 Game + Chat View</span>
          </button>
        )}
      </div>
    );
  }

  // 4. STONE PAPER SCISSORS (BEST OF 5 SERIES)
  if (msg.gameType === 'rps') {
    const RPS_LABEL = { rock: 'Stone', paper: 'Paper', scissors: 'Scissors' };
    const myScore = gs.scores?.[myUserId] || 0;
    const partnerScoreEntry = Object.entries(gs.scores || {}).find(([uid]) => uid !== myUserId);
    const partnerScore = partnerScoreEntry ? partnerScoreEntry[1] : 0;

    if (gs.phase === 'ended') {
      return (
        <div className="w-full max-w-xs mx-auto my-2 p-4 rounded-2xl bg-[#141520] border border-white/15 text-center">
          <div className="flex items-center justify-between text-xs font-extrabold text-neutral-300 mb-1.5">
            <span>🪨📄✂️ Stone Paper Scissors • Ended</span>
            <span>{myScore} - {partnerScore}</span>
          </div>
          <p className="text-xs text-rose-200 font-semibold mb-1.5">
            🛑 Ended by {gs.endedBy === myUserId ? 'You' : gs.endedByNickname || partnerNickname || 'Partner'}.
          </p>
          <div className="text-[11px] text-neutral-400">
            Send a new invite from <strong className="text-neutral-200">🎮 Games</strong> to play again.
          </div>
        </div>
      );
    }

    const maxRounds = gs.maxRounds || 5;
    const seriesWinner = gs.seriesWinner || gs.winner;
    const iPicked = (gs.pickedUserIds || []).includes(myUserId) || !!gs.myPick;
    const partnerPicked = (gs.pickedUserIds || []).some((id) => id !== myUserId);
    const isPartnerTurnHighlight = !seriesWinner && partnerPicked && !iPicked;
    const isMySuggestedOpen = !seriesWinner && !iPicked && !partnerPicked && gs.nextSuggestedOpenerId === myUserId;

    return (
      <div
        className={`w-full max-w-xs mx-auto ${inArena ? 'my-0' : 'my-2'} p-4 rounded-2xl bg-gradient-to-b from-[#13201b] to-[#10121c] border shadow-xl text-center transition-all ${
          isPartnerTurnHighlight
            ? 'border-amber-400 ring-2 ring-amber-400/45 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
            : 'border-emerald-500/35'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-emerald-300">
            🪨📄✂️ Stone Paper Scissors • {gs.round > maxRounds ? 'Tiebreaker' : `R${gs.round}/${maxRounds}`}
          </span>
          <span className="text-xs font-black text-white px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10">
            {myScore} - {partnerScore}
          </span>
        </div>

        {gs.lastRound && (
          <div className="mb-2.5 p-2 rounded-xl bg-white/[0.05] text-[11px] text-neutral-300">
            Round {gs.lastRound.round}: You{' '}
            <span className="text-sm">{RPS_EMOJI[gs.lastRound.picks?.[myUserId]] || '❔'}</span> vs{' '}
            <span className="text-sm">
              {RPS_EMOJI[
                Object.entries(gs.lastRound.picks || {}).find(([uid]) => uid !== myUserId)?.[1]
              ] || '❔'}
            </span>{' '}
            •{' '}
            <strong className="text-white">
              {gs.lastRound.winner === 'tie'
                ? 'Tie!'
                : gs.lastRound.winner === myUserId
                ? 'You won!'
                : `${partnerNickname || 'Partner'} won!`}
            </strong>
          </div>
        )}

        {seriesWinner ? (
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold flex items-center justify-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-300" />
              {seriesWinner === myUserId
                ? `You won the Series (${myScore}-${partnerScore})!`
                : `${partnerNickname || 'Partner'} won the Series (${partnerScore}-${myScore})!`}
            </div>
            <button
              type="button"
              onClick={() =>
                socket?.emit('replay_chat_game', {
                  chatMode,
                  targetUserId: partnerUserId,
                  messageId: msg.id
                })
              }
              className="w-full py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> New 5-Round Series
            </button>
          </div>
        ) : (
          <>
            {/* Highlighted Turn / Selection Banner */}
            {isPartnerTurnHighlight ? (
              <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/70 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-2 animate-pulse shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d] shrink-0"></span>
                <span>Your partner selected — now your turn!</span>
              </div>
            ) : iPicked && !partnerPicked ? (
              <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  Selected {RPS_LABEL[gs.myPick] || 'move'}! Waiting for {partnerNickname || 'partner'}...
                </span>
              </div>
            ) : isMySuggestedOpen ? (
              <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/50 text-cyan-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping shrink-0"></span>
                <span>Round {gs.round}: Your chance to open first!</span>
              </div>
            ) : (
              <div className="mb-2.5 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-neutral-300 text-[11px] font-semibold">
                Round {gs.round} Open — Either player can pick first!
              </div>
            )}

            <div
              className={`grid grid-cols-3 gap-2 my-1 rounded-2xl transition-all ${
                isPartnerTurnHighlight ? 'p-1.5 bg-amber-500/10 ring-1 ring-amber-400/50' : ''
              }`}
            >
              {['rock', 'paper', 'scissors'].map((choice) => {
                const isSelected = gs.myPick === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={iPicked}
                    onClick={() =>
                      socket?.emit('rps_pick', {
                        chatMode,
                        targetUserId: partnerUserId,
                        messageId: msg.id,
                        choice
                      })
                    }
                    className={`relative py-2.5 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-emerald-500/30 border-emerald-400 ring-2 ring-emerald-400/50 scale-105 shadow-lg shadow-emerald-500/20'
                        : isPartnerTurnHighlight
                        ? 'bg-[#1f2430] hover:bg-amber-500/20 border-amber-400/50 hover:border-amber-300 cursor-pointer active:scale-95'
                        : 'bg-[#1a1f29] hover:bg-emerald-500/15 border-white/10 hover:border-emerald-400/40 cursor-pointer active:scale-95'
                    } disabled:cursor-default ${iPicked && !isSelected ? 'opacity-50' : ''}`}
                  >
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-black text-[10px] font-black flex items-center justify-center shadow">
                        ✓
                      </span>
                    )}
                    <div className="text-2xl">{RPS_EMOJI[choice]}</div>
                    <div className="text-[10px] font-bold text-neutral-200 mt-0.5">
                      {RPS_LABEL[choice]}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {!inArena && openStudioFn && (
          <button
            type="button"
            onClick={() => openStudioFn(msg.id)}
            className="mt-2.5 w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600/80 to-indigo-600/80 hover:from-emerald-500 hover:to-indigo-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Open 70/30 Game + Chat View</span>
          </button>
        )}
      </div>
    );
  }

  // 5. DRAW & GUESS
  if (msg.gameType === 'draw_guess') {
    return (
      <DrawGuessCard
        msg={msg}
        myUserId={myUserId}
        partnerNickname={partnerNickname}
        socket={socket}
        chatMode={chatMode}
        partnerUserId={partnerUserId}
        onOpenSkribblArena={onOpenSkribblArena}
      />
    );
  }

  return null;
}
