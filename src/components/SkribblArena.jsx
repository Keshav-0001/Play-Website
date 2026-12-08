import React, { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Eraser,
  PaintBucket,
  Undo2,
  Trash2,
  Eye,
  Send,
  ArrowLeft,
  Timer,
  Sparkles,
  Trophy,
  Pencil,
  BarChart3,
  X
} from 'lucide-react';

const SKRIBBL_COLORS = [
  '#ffffff',
  '#9ca3af',
  '#111827',
  '#ef4444',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#a855f7',
  '#ec4899',
  '#92400e'
];

const BRUSH_SIZES = [4, 8, 14, 24];
const CANVAS_BG = '#0b0d17';
const CANVAS_W = 800;
const CANVAS_H = 500;

function hexToRgba(hex) {
  let clean = String(hex || '#ffffff').replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [255, 255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

function floodFillCanvas(ctx, startX, startY, fillHex) {
  const x0 = Math.max(0, Math.min(CANVAS_W - 1, Math.round(startX)));
  const y0 = Math.max(0, Math.min(CANVAS_H - 1, Math.round(startY)));
  const imageData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const data = imageData.data;

  const startIdx = (y0 * CANVAS_W + x0) * 4;
  const targetR = data[startIdx];
  const targetG = data[startIdx + 1];
  const targetB = data[startIdx + 2];
  const targetA = data[startIdx + 3];

  const [fillR, fillG, fillB, fillA] = hexToRgba(fillHex);
  if (
    Math.abs(targetR - fillR) <= 8 &&
    Math.abs(targetG - fillG) <= 8 &&
    Math.abs(targetB - fillB) <= 8 &&
    Math.abs(targetA - fillA) <= 8
  ) {
    return;
  }

  const tolerance = 32;
  const matchesTarget = (pixelOffset) =>
    Math.abs(data[pixelOffset] - targetR) <= tolerance &&
    Math.abs(data[pixelOffset + 1] - targetG) <= tolerance &&
    Math.abs(data[pixelOffset + 2] - targetB) <= tolerance &&
    Math.abs(data[pixelOffset + 3] - targetA) <= tolerance;

  const visited = new Uint8Array(CANVAS_W * CANVAS_H);
  const stack = [x0, y0];

  while (stack.length > 0) {
    const y = stack.pop();
    const x = stack.pop();
    const pos = y * CANVAS_W + x;
    if (visited[pos]) continue;

    const offset = pos * 4;
    if (!matchesTarget(offset)) continue;

    visited[pos] = 1;
    data[offset] = fillR;
    data[offset + 1] = fillG;
    data[offset + 2] = fillB;
    data[offset + 3] = fillA;

    if (x > 0 && !visited[pos - 1]) stack.push(x - 1, y);
    if (x < CANVAS_W - 1 && !visited[pos + 1]) stack.push(x + 1, y);
    if (y > 0 && !visited[pos - CANVAS_W]) stack.push(x, y - 1);
    if (y < CANVAS_H - 1 && !visited[pos + CANVAS_W]) stack.push(x, y + 1);
  }

  ctx.putImageData(imageData, 0, 0);
}

function drawActionOnContext(ctx, action) {
  if (!action) return;
  if (action.kind === 'fill') {
    floodFillCanvas(ctx, action.x, action.y, action.color || '#38bdf8');
    return;
  }
  const pts = action.points;
  if (!Array.isArray(pts) || pts.length === 0) return;
  ctx.strokeStyle = action.color || '#38bdf8';
  ctx.lineWidth = action.width || 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (pts.length === 1) {
    ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
  }
  ctx.stroke();
}

export function SkribblArena({
  msg,
  myUserId,
  partner,
  messages,
  socket,
  chatMode,
  onSendChatMessage,
  onCloseArena
}) {
  const gs = msg?.gameState || {};
  const isDrawer = gs.drawerId === myUserId;
  const phase = gs.phase || (gs.seriesWinner ? 'series_over' : gs.solved || gs.revealed ? 'round_over' : 'drawing');
  const partnerUserId = partner?.userId;
  const partnerNickname = partner?.nickname || 'Partner';

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const currentPointsRef = useRef([]);
  const feedEndRef = useRef(null);

  const [tool, setTool] = useState('pen'); // 'pen' | 'fill' | 'eraser'
  const [inkColor, setInkColor] = useState(SKRIBBL_COLORS[0]);
  const [brushSize, setBrushSize] = useState(8);
  const [inputValue, setInputValue] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showScorecard, setShowScorecard] = useState(false);
  const [panelNotice, setPanelNotice] = useState(null);

  useEffect(() => {
    if (!socket) return;
    let timerId = null;
    const handleMod = ({ reason }) => {
      if (!reason) return;
      setPanelNotice(reason);
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => setPanelNotice(null), 3500);
    };
    socket.on('message_moderated', handleMod);
    return () => {
      socket.off('message_moderated', handleMod);
      if (timerId) clearTimeout(timerId);
    };
  }, [socket]);

  // Live countdown ticker synced with server deadlines
  useEffect(() => {
    const updateTimer = () => {
      const targetTs = phase === 'picking' ? gs.pickEndsAt : phase === 'drawing' ? gs.drawEndsAt : null;
      if (!targetTs) {
        setSecondsLeft(0);
        return;
      }
      setSecondsLeft(Math.max(0, Math.ceil((targetTs - Date.now()) / 1000)));
    };
    updateTimer();
    const id = setInterval(updateTimer, 250);
    return () => clearInterval(id);
  }, [phase, gs.pickEndsAt, gs.drawEndsAt]);

  // Redraw full canvas whenever strokes or turn changes (also preserves drawing on re-entry!)
  const redrawCanvas = (actions) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    (actions || []).forEach((action) => drawActionOnContext(ctx, action));
  };

  useEffect(() => {
    redrawCanvas(gs.strokes || []);
  }, [gs.strokes, gs.round, gs.turnInRound, phase]);

  // Live incoming strokes / flood fills while Arena is mounted
  useEffect(() => {
    if (!socket || !msg?.id) return;
    const onLiveStroke = ({ messageId, stroke }) => {
      if (messageId !== msg.id || !stroke) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      drawActionOnContext(ctx, stroke);
    };
    socket.on('game_draw_stroke_live', onLiveStroke);
    return () => socket.off('game_draw_stroke_live', onLiveStroke);
  }, [socket, msg?.id]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gs.guesses?.length]);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: Math.max(0, Math.min(CANVAS_W - 1, Math.round((e.clientX - rect.left) * scaleX))),
      y: Math.max(0, Math.min(CANVAS_H - 1, Math.round((e.clientY - rect.top) * scaleY)))
    };
  };

  const activeColor = tool === 'eraser' ? CANVAS_BG : inkColor;

  const handlePointerDown = (e) => {
    if (!isDrawer || phase !== 'drawing' || gs.solved || gs.revealed) return;
    const pt = getCoords(e);

    if (tool === 'fill') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const action = { kind: 'fill', color: inkColor, x: pt.x, y: pt.y };
      drawActionOnContext(ctx, action);
      socket?.emit('draw_stroke', {
        chatMode,
        targetUserId: partnerUserId,
        messageId: msg.id,
        stroke: action
      });
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    currentPointsRef.current = [pt];

    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || !isDrawer || phase !== 'drawing' || gs.solved || gs.revealed) return;
    const pt = getCoords(e);
    const pts = currentPointsRef.current;
    const prev = pts[pts.length - 1];
    pts.push(pt);

    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    if (pts.length >= 12 && socket) {
      socket.emit('draw_stroke', {
        chatMode,
        targetUserId: partnerUserId,
        messageId: msg.id,
        stroke: { kind: 'stroke', color: activeColor, width: brushSize, points: [...pts] }
      });
      currentPointsRef.current = [pt];
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const pts = currentPointsRef.current;
    if (pts.length > 0 && socket) {
      socket.emit('draw_stroke', {
        chatMode,
        targetUserId: partnerUserId,
        messageId: msg.id,
        stroke: { kind: 'stroke', color: activeColor, width: brushSize, points: [...pts] }
      });
    }
    currentPointsRef.current = [];
  };

  const handleSubmitFeed = (e) => {
    e.preventDefault();
    const val = inputValue.trim();
    if (!val || !socket) return;

    if (!isDrawer && phase === 'drawing' && !gs.solved && !gs.revealed) {
      socket.emit('draw_guess_attempt', {
        chatMode,
        targetUserId: partnerUserId,
        messageId: msg.id,
        guess: val
      });
    } else {
      socket.emit('draw_chat_message', {
        chatMode,
        targetUserId: partnerUserId,
        messageId: msg.id,
        text: val
      });
    }
    setInputValue('');
  };

  const myScore = gs.scores?.[myUserId] || 0;
  const partnerScoreEntry = Object.entries(gs.scores || {}).find(([uid]) => uid !== myUserId);
  const partnerScore = partnerScoreEntry ? partnerScoreEntry[1] : 0;
  const totalRounds = gs.totalRounds || 5;
  const curRound = gs.round || 1;
  const turnInRound = gs.turnInRound || 1;

  const seriesStarterId = gs.seriesStarterId || gs.drawerId;
  const otherId = Object.keys(gs.players || {}).find((id) => id !== seriesStarterId) || partnerUserId;
  const nextDrawerId = turnInRound === 1 ? otherId : seriesStarterId;
  const nextDrawerLabel = nextDrawerId === myUserId
    ? 'Your Turn to Draw'
    : `${gs.players?.[nextDrawerId] || partnerNickname} Draws Next`;

  const nextStepCaption = turnInRound === 1
    ? `Next: ${nextDrawerLabel} (Round ${curRound}/${totalRounds} · Part 2/2)`
    : `Start Round ${curRound + 1}/${totalRounds} (${nextDrawerLabel})`;

  // Keep the Skribbl panel scoped strictly to live guesses (keeps main chat separate/clean!)
  const liveGuesses = (gs.guesses || []).map((g, idx) => ({
    id: `guess_${g.timestamp}_${idx}`,
    isMe: g.userId === myUserId,
    nickname: g.userId === myUserId ? 'You' : (g.nickname || partnerNickname),
    text: g.text,
    isChat: !!g.isChat,
    isDrawerMsg: !!g.isDrawerMsg,
    correct: !!g.correct,
    isClose: !!g.isClose
  }));

  const scorecard = Array.isArray(gs.scorecard) ? gs.scorecard : [];
  const fastestEntry = scorecard
    .filter((s) => s.solved)
    .sort((a, b) => a.elapsedSec - b.elapsedSec)[0] || null;

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full min-h-0 overflow-hidden bg-[#090b12]">
      {/* ============================================================== */}
      {/* LEFT 70%: BIG SKRIBBL DRAWING STUDIO                           */}
      {/* ============================================================== */}
      <div className="h-[58%] lg:h-full lg:w-[70%] flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0c0e18]">
        {/* Studio Top Header Bar */}
        <div className="px-3 sm:px-4 py-2.5 border-b border-white/[0.08] bg-[#121524] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-wrap">
            <button
              type="button"
              onClick={onCloseArena}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-neutral-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
              title="Minimize to normal Chat (your game & scorecard keep running!)"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Back to Chat</span>
            </button>

            <span className="px-2.5 py-1 rounded-xl bg-pink-500/15 border border-pink-400/35 text-pink-200 text-[11px] sm:text-xs font-extrabold shrink-0">
              🎨 Round {curRound}/{totalRounds} · T{turnInRound}/2
            </span>

            <span className="px-2.5 py-1 rounded-xl bg-white/[0.06] border border-white/10 text-[11px] sm:text-xs font-black text-white shrink-0">
              You {myScore} - {partnerScore} {partnerNickname}
            </span>

            <button
              type="button"
              onClick={() => setShowScorecard(!showScorecard)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-all ${
                showScorecard
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-neutral-300'
              }`}
              title="View Round-by-Round Scorecard"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Scorecard</span>
            </button>

            <button
              type="button"
              onClick={() =>
                socket?.emit('end_draw_game', {
                  chatMode,
                  targetUserId: partnerUserId,
                  messageId: msg.id
                })
              }
              className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-all"
              title="End Game for both players"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">End Game</span>
            </button>
          </div>

          {/* Word Hint / Secret Word + Timer */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            {phase === 'drawing' && (
              <div className="px-3 py-1 rounded-xl bg-[#181c30] border border-indigo-400/40 text-xs sm:text-sm font-black tracking-widest text-white">
                {isDrawer ? (
                  <span className="text-amber-300 tracking-normal">
                    Draw: <strong className="underline decoration-amber-400/60">{gs.secretWord}</strong>
                  </span>
                ) : (
                  <code className="text-cyan-300">{gs.wordHint}</code>
                )}
              </div>
            )}

            {(phase === 'picking' || phase === 'drawing') && (
              <div
                className={`px-2.5 py-1 rounded-xl border text-xs font-black flex items-center gap-1 shrink-0 ${
                  secondsLeft <= 15
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>{secondsLeft}s</span>
              </div>
            )}
          </div>
        </div>

        {/* Center High-Res Canvas Stage */}
        <div className="flex-1 min-h-0 p-2 sm:p-4 flex items-center justify-center relative bg-[#080a12] overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`max-w-full max-h-full aspect-[8/5] rounded-2xl border border-white/10 shadow-2xl bg-[#0b0d17] touch-none ${
                isDrawer && phase === 'drawing'
                  ? tool === 'fill'
                    ? 'cursor-cell'
                    : 'cursor-crosshair'
                  : 'cursor-default'
              }`}
            />

            {/* Optional Scorecard Drawer Overlay */}
            {showScorecard && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 backdrop-blur-sm rounded-2xl p-3 sm:p-5">
                <div className="max-w-lg w-full max-h-full flex flex-col bg-[#141726] border border-amber-400/40 rounded-3xl p-4 sm:p-5 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] shrink-0">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-amber-300 flex items-center gap-1.5">
                        <BarChart3 className="w-4 h-4" /> Match Scorecard ({curRound}/{totalRounds} Rounds)
                      </h3>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        You: <strong className="text-white">{myScore} pts</strong> · {partnerNickname}:{' '}
                        <strong className="text-white">{partnerScore} pts</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowScorecard(false)}
                      className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto min-h-0 mt-3 space-y-1.5 pr-1">
                    {scorecard.length === 0 ? (
                      <div className="py-8 text-center text-xs text-neutral-500">
                        No completed turns yet. Finish Round 1 to populate the scorecard!
                      </div>
                    ) : (
                      scorecard.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">
                              R{row.round}.{row.turnInRound} · <span className="text-amber-300">{row.word}</span>
                            </div>
                            <div className="text-[10px] text-neutral-400 truncate">
                              Drew: {row.drawerId === myUserId ? 'You' : row.drawerNickname} ·{' '}
                              {row.solved
                                ? `Guessed by ${row.guesserId === myUserId ? 'You' : row.guesserNickname} in ${row.elapsedSec}s`
                                : 'Not guessed'}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-bold block text-neutral-300">{row.speedTier}</span>
                            <span className="text-[11px] font-extrabold text-emerald-300">
                              +{row.guesserPts} / +{row.drawerPts}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Phase 1: 3-Word Choice Overlay */}
            {phase === 'picking' && !showScorecard && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl p-4">
                {isDrawer ? (
                  <div className="max-w-md w-full bg-[#151829] border-2 border-amber-400/60 rounded-3xl p-4 sm:p-6 text-center shadow-2xl">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1">
                      🎨 Round {curRound}/{totalRounds} · Part {turnInRound}/2 ({secondsLeft}s)
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-white mb-4">
                      Choose 1 of 3 words to draw:
                    </h3>
                    <div className="grid grid-cols-1 xs:grid-cols-3 gap-2.5">
                      {(gs.wordChoices || []).map((word) => (
                        <button
                          key={word}
                          type="button"
                          onClick={() =>
                            socket?.emit('draw_select_word', {
                              chatMode,
                              targetUserId: partnerUserId,
                              messageId: msg.id,
                              word
                            })
                          }
                          className="py-3 px-3 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-pink-600/30 hover:from-indigo-500/50 hover:to-pink-500/50 border border-indigo-400/50 hover:border-amber-300 text-white font-extrabold text-sm transition-all active:scale-95 cursor-pointer shadow-lg"
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#151829]/95 border border-white/15 rounded-2xl px-5 py-4 text-center shadow-xl">
                    <div className="text-2xl mb-1.5 animate-bounce">🎨</div>
                    <p className="text-sm font-bold text-white">
                      {gs.drawerNickname || partnerNickname} is choosing a word... ({secondsLeft}s)
                    </p>
                    <p className="text-xs text-neutral-400 mt-1">
                      Round {curRound}/{totalRounds} · Part {turnInRound}/2 — Get ready to guess fast for up to 150 pts!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Phase 3: Turn Over Overlay */}
            {phase === 'round_over' && !showScorecard && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/65 backdrop-blur-xs rounded-2xl p-4">
                <div className="max-w-sm w-full bg-[#151829]/95 border-2 border-emerald-400/50 rounded-3xl p-5 text-center shadow-2xl">
                  <div className="text-3xl mb-1">{gs.solved ? '⚡' : '⏰'}</div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {gs.solved
                      ? `${gs.winnerId === myUserId ? 'You' : gs.winnerNickname || 'Guesser'} guessed in ${gs.lastAward?.elapsedSec || '?'}s!`
                      : "Time's up!"}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                    Word: <strong className="text-amber-300">"{gs.word}"</strong>
                  </p>
                  {gs.solved && gs.lastAward && (
                    <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-bold text-emerald-300">
                      <span>{gs.lastAward.speedTier}</span>
                      <span>· Guesser +{gs.lastAward.guesserPts} pts · Drawer +{gs.lastAward.drawerPts} pts</span>
                    </div>
                  )}

                  <div className="mt-3 p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-extrabold text-white">
                    Score: You {myScore} pts — {partnerScore} pts {partnerNickname}
                  </div>

                  <div className="mt-3.5 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        socket?.emit('replay_chat_game', {
                          chatMode,
                          targetUserId: partnerUserId,
                          messageId: msg.id
                        })
                      }
                      className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95"
                    >
                      <Palette className="w-4 h-4 shrink-0" />
                      <span className="truncate">{nextStepCaption}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onCloseArena}
                      className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 text-xs font-bold cursor-pointer"
                    >
                      Back to Chat
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Phase 4: Series Complete Podium & Full Scorecard */}
            {phase === 'series_over' && !showScorecard && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm rounded-2xl p-3 sm:p-5">
                <div className="max-w-md w-full max-h-full flex flex-col bg-gradient-to-b from-[#1a1830] to-[#111321] border-2 border-amber-400/60 rounded-3xl p-4 sm:p-5 text-center shadow-[0_0_40px_rgba(251,191,36,0.25)]">
                  <div className="shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center mx-auto mb-2 text-amber-300">
                      <Trophy className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black text-white">
                      {gs.seriesWinner === 'tie'
                        ? `Draw Tie (${myScore} - ${partnerScore} pts)!`
                        : gs.seriesWinner === myUserId
                        ? 'You Won the Series!'
                        : `${partnerNickname} Won the Series!`}
                    </h3>
                    <p className="text-xs text-neutral-300 mt-1">
                      Final Score after {totalRounds} Rounds:{' '}
                      <strong className="text-amber-300">You {myScore} pts</strong> vs{' '}
                      <strong className="text-pink-300">{partnerNickname} {partnerScore} pts</strong>
                    </p>
                    {fastestEntry && (
                      <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/35 text-[11px] font-bold text-indigo-200">
                        <Sparkles className="w-3 h-3 text-amber-300" />
                        <span>
                          Fastest: "{fastestEntry.word}" in {fastestEntry.elapsedSec}s (+{fastestEntry.guesserPts} pts)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Compact Round Breakdown */}
                  <div className="flex-1 overflow-y-auto min-h-0 mt-3 space-y-1 text-left pr-1">
                    {scorecard.map((row, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-[11px]"
                      >
                        <span className="truncate text-neutral-200">
                          <strong>R{row.round}.{row.turnInRound}</strong> · {row.word}{' '}
                          <span className="text-neutral-400">
                            ({row.solved ? `${row.elapsedSec}s` : 'Missed'})
                          </span>
                        </span>
                        <span className="font-bold text-emerald-300 shrink-0 ml-2">
                          +{row.guesserPts} / +{row.drawerPts}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3.5 flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        socket?.emit('replay_chat_game', {
                          chatMode,
                          targetUserId: partnerUserId,
                          messageId: msg.id
                        })
                      }
                      className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95"
                    >
                      <Palette className="w-4 h-4" />
                      <span>Play New {totalRounds}-Round Series</span>
                    </button>
                    <button
                      type="button"
                      onClick={onCloseArena}
                      className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 text-xs font-bold cursor-pointer"
                    >
                      Back to Chat
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pro Drawing Toolbelt (Visible to Drawer while drawing) */}
        {isDrawer && phase === 'drawing' ? (
          <div className="px-3 sm:px-4 py-2.5 border-t border-white/[0.08] bg-[#121524] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
              {SKRIBBL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setInkColor(c);
                    if (tool === 'eraser') setTool('pen');
                  }}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 cursor-pointer transition-transform ${
                    inkColor === c && tool !== 'eraser' ? 'border-white scale-115 shadow-md' : 'border-white/15 opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                {BRUSH_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setBrushSize(sz);
                      if (tool === 'fill') setTool('pen');
                    }}
                    title={`Size ${sz}px`}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer ${
                      brushSize === sz && tool !== 'fill' ? 'bg-indigo-500/35 border border-indigo-400' : 'hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="rounded-full bg-white block"
                      style={{ width: Math.max(4, Math.min(16, sz * 0.7)), height: Math.max(4, Math.min(16, sz * 0.7)) }}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTool('pen')}
                title="Pen Brush"
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border cursor-pointer ${
                  tool === 'pen' ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200' : 'bg-white/[0.05] border-white/10 text-neutral-300'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTool('fill')}
                title="Bucket Fill"
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border cursor-pointer ${
                  tool === 'fill' ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200' : 'bg-white/[0.05] border-white/10 text-neutral-300'
                }`}
              >
                <PaintBucket className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTool('eraser')}
                title="Eraser"
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border cursor-pointer ${
                  tool === 'eraser' ? 'bg-pink-600/30 border-pink-400 text-pink-200' : 'bg-white/[0.05] border-white/10 text-neutral-300'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  socket?.emit('draw_undo', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id
                  })
                }
                title="Undo Last Stroke"
                className="px-2 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-neutral-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  socket?.emit('draw_clear', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id
                  })
                }
                title="Clear Canvas"
                className="px-2 py-1.5 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 border border-white/10 text-neutral-300 hover:text-rose-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  socket?.emit('draw_guess_attempt', {
                    chatMode,
                    targetUserId: partnerUserId,
                    messageId: msg.id,
                    revealOnly: true
                  })
                }
                title="Skip / Reveal word"
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reveal</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 py-2 border-t border-white/[0.06] bg-[#121524] text-center text-[11px] font-semibold text-neutral-400 shrink-0">
            {phase === 'drawing'
              ? `⚡ Guess under 10s for +150 pts · Watch ${gs.drawerNickname || partnerNickname} draw →`
              : phase === 'picking'
              ? `🎨 Round ${curRound}/${totalRounds} · Part ${turnInRound}/2 starting...`
              : phase === 'series_over'
              ? `🏆 Series Complete! Final Score: You ${myScore} - ${partnerScore} ${partnerNickname}`
              : `🏁 Turn Finished! Click above to continue`}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* RIGHT 30%: LIVE SKRIBBL GUESSES & CHAT                         */}
      {/* ============================================================== */}
      <div className="h-[42%] lg:h-full lg:w-[30%] flex flex-col min-h-0 bg-[#0d101b] relative">
        <div className="px-3.5 py-2.5 border-b border-white/[0.08] bg-[#131627] flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
              💬 Guesses & Chat
            </h3>
            <p className="text-[10px] text-neutral-400 truncate">
              {!isDrawer && phase === 'drawing'
                ? 'Faster guesses = more pts · chat freely!'
                : `Live chat & guesses · ${partnerNickname}`}
            </p>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
        </div>

        {panelNotice && (
          <div className="mx-2.5 mt-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold shrink-0">
            {panelNotice}
          </div>
        )}

        {/* Feed */}
        <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-2">
          {liveGuesses.length === 0 ? (
            <div className="text-center py-8 px-2 text-xs text-neutral-500">
              {phase === 'drawing'
                ? isDrawer
                  ? `Waiting for ${partnerNickname} to guess — you can also chat below!`
                  : 'Type your guess below to score points or chat!'
                : `Say hi or chat with ${partnerNickname} right here!`}
            </div>
          ) : (
            liveGuesses.map((item) => (
              <div
                key={item.id}
                className={`px-3 py-1.5 rounded-xl text-xs border ${
                  item.correct
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-extrabold'
                    : item.isClose
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                    : item.isChat
                    ? item.isMe
                      ? 'bg-cyan-500/15 border-cyan-400/35 text-cyan-100'
                      : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-100'
                    : 'bg-[#171a2b] border-white/[0.06] text-neutral-200'
                }`}
              >
                <span className="font-bold text-indigo-300">
                  {item.nickname}
                  {item.isChat && item.isDrawerMsg && (
                    <span className="ml-1 text-[9px] uppercase tracking-wider px-1 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      🎨 Drawer
                    </span>
                  )}
                  :{' '}
                </span>
                <span>{item.text}</span>
                {item.correct && <span className="ml-1">🎉</span>}
                {item.isClose && !item.correct && (
                  <span className="ml-1.5 text-[10px] text-amber-300 font-extrabold">(🤏 So close!)</span>
                )}
              </div>
            ))
          )}
          <div ref={feedEndRef} />
        </div>

        {/* Input Bar (Active for both Drawer and Guesser) */}
        <form onSubmit={handleSubmitFeed} className="p-2.5 border-t border-white/[0.08] bg-[#101320] flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            maxLength={120}
            placeholder={
              isDrawer && phase === 'drawing'
                ? `Chat with ${partnerNickname} while drawing...`
                : phase === 'drawing'
                ? 'Type your guess (or chat)...'
                : `Chat with ${partnerNickname}...`
            }
            className="min-w-0 flex-1 bg-[#181b2c] text-white placeholder-neutral-500 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 transition-all"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0 transition-all active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
