import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, X, Smile, Lock } from 'lucide-react';
import { GameMessageCard } from './ChatGames.jsx';

const QUICK_EMOJIS = ['😂', '🔥', '❤️', '👀', '🎉', '😮', '👏', '😈'];

const ARENA_TITLES = {
  memory_flip: { icon: '🃏', label: 'Flip the Card' },
  tic_tac_toe: { icon: '❌⭕', label: 'Tic-Tac-Toe' },
  rps: { icon: '🪨📄✂️', label: 'Stone Paper Scissors' },
  vibe_sync: { icon: '🔮', label: 'Vibe Sync' }
};

export function GameSplitArena({
  msg,
  myUserId,
  partner,
  messages,
  socket,
  chatMode,
  partnerTyping,
  isPartnerBlocked,
  isChatLockedByLimit,
  onSendChatMessage,
  onCloseArena
}) {
  const gs = msg?.gameState || {};
  const partnerUserId = partner?.userId;
  const partnerNickname = partner?.nickname || 'Partner';
  const meta = ARENA_TITLES[msg?.gameType] || { icon: '🎮', label: 'Vibe Game' };

  const [inputText, setInputText] = useState('');
  const [showQuickEmojis, setShowQuickEmojis] = useState(false);
  const [panelNotice, setPanelNotice] = useState(null);
  const feedEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    let timerId = null;
    const handleMod = ({ reason }) => {
      if (!reason) return;
      setPanelNotice(reason);
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => setPanelNotice(null), 4000);
    };
    socket.on('message_moderated', handleMod);
    return () => {
      socket.off('message_moderated', handleMod);
      if (timerId) clearTimeout(timerId);
    };
  }, [socket]);

  const chatMessages = (messages || []).filter((m) => !m.isGame);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length, partnerTyping]);

  useEffect(() => {
    return () => clearTimeout(typingTimeoutRef.current);
  }, []);

  const emitTypingState = (isTyping) => {
    if (!socket) return;
    if (chatMode === 'direct' && partnerUserId) {
      socket.emit('direct_typing', { targetUserId: partnerUserId, isTyping });
    } else if (chatMode === 'random') {
      socket.emit('typing', { isTyping });
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    if (!val.trim()) {
      clearTimeout(typingTimeoutRef.current);
      emitTypingState(false);
    } else {
      emitTypingState(true);
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => emitTypingState(false), 1800);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = inputText.trim();
    if (!val) return;
    clearTimeout(typingTimeoutRef.current);
    emitTypingState(false);
    onSendChatMessage?.(val);
    setInputText('');
    setShowQuickEmojis(false);
  };

  const handleEndGame = () => {
    socket?.emit('end_chat_game', {
      chatMode,
      targetUserId: partnerUserId,
      messageId: msg.id
    });
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full min-h-0 overflow-hidden bg-[#090b12]">
      {/* ============================================================== */}
      {/* LEFT 70%: FIXED GAME PLAYGROUND (NEVER SCROLLS AWAY)           */}
      {/* ============================================================== */}
      <div className="h-[56%] lg:h-full lg:w-[70%] flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0c0e18]">
        {/* Header */}
        <div className="px-3 sm:px-4 py-2.5 border-b border-white/[0.08] bg-[#121524] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onCloseArena}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-neutral-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
              title="Back to full Chat view (game stays active!)"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Chat</span>
            </button>

            <span className="px-2.5 py-1 rounded-xl bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 text-xs font-extrabold truncate">
              {meta.icon} {meta.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-xs font-semibold text-neutral-400">
              vs <strong className="text-white">{partnerNickname}</strong>
            </span>
            {gs.phase !== 'ended' && (
              <button
                type="button"
                onClick={handleEndGame}
                title="End game for both players"
                className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
              >
                <X className="w-3.5 h-3.5" />
                <span>End Game</span>
              </button>
            )}
          </div>
        </div>

        {/* Centered Interactive Board */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.10),transparent_70%)]">
          <div className="w-full flex items-center justify-center">
            <GameMessageCard
              msg={msg}
              myUserId={myUserId}
              partnerUserId={partnerUserId}
              partnerNickname={partnerNickname}
              socket={socket}
              chatMode={chatMode}
              inArena={true}
            />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* RIGHT 30%: ALWAYS-VISIBLE LIVE CONVERSATION BOX                */}
      {/* ============================================================== */}
      <div className="h-[44%] lg:h-full lg:w-[30%] flex flex-col min-h-0 bg-[#0d101b]">
        <div className="px-3.5 py-2.5 border-b border-white/[0.08] bg-[#131627] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
              💬 Chat · {partnerNickname}
            </h3>
            <p className="text-[10px] truncate">
              {partnerTyping ? (
                <span className="text-emerald-400 font-bold animate-pulse">typing...</span>
              ) : (
                <span className="text-neutral-400">Talk live while playing — board stays fixed!</span>
              )}
            </p>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
        </div>

        {/* Live Chat Stream */}
        {panelNotice && (
          <div className="mx-2.5 mt-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold shrink-0">
            {panelNotice}
          </div>
        )}
        <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-2">
          {chatMessages.length === 0 ? (
            <div className="text-center py-8 px-3 text-xs text-neutral-500">
              No messages yet — say hi or trash-talk {partnerNickname} right here while playing!
            </div>
          ) : (
            chatMessages.map((m) => {
              if (m.isSystem) {
                return (
                  <div key={m.id} className="text-center py-1">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-white/[0.05] text-[10px] text-neutral-400">
                      {m.text}
                    </span>
                  </div>
                );
              }
              if (m.isIcebreaker) {
                return (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-100"
                  >
                    <span className="font-bold text-amber-300">🎲 Icebreaker: </span>
                    {m.text}
                  </div>
                );
              }
              const isMe = m.senderUserId
                ? m.senderUserId === myUserId
                : m.senderId === socket?.id;

              return (
                <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] px-3 py-1.5 rounded-2xl text-xs leading-relaxed break-words ${
                      isMe
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-tr-none'
                        : 'bg-[#171a2b] text-neutral-100 border border-white/[0.07] rounded-tl-none'
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[9px] text-neutral-500 mt-0.5 px-1">
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {isMe && (m.read ? ' · ✓✓' : ' · ✓')}
                  </span>
                </div>
              );
            })
          )}
          <div ref={feedEndRef} />
        </div>

        {/* Input Dock */}
        <div className="p-2.5 border-t border-white/[0.08] bg-[#101320] shrink-0">
          {chatMode === 'direct' && isPartnerBlocked ? (
            <div className="text-center py-2 text-[11px] text-rose-300 font-semibold">
              Conversation blocked.
            </div>
          ) : chatMode === 'direct' && isChatLockedByLimit ? (
            <div className="text-center py-2 text-[11px] text-amber-300 font-semibold flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Waiting for {partnerNickname} to reply to unlock chat</span>
            </div>
          ) : (
            <>
              {showQuickEmojis && (
                <div className="mb-2 flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl bg-[#181b2c] border border-white/10">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setInputText((prev) => prev + em)}
                      className="text-base hover:scale-125 transition-transform cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
              <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowQuickEmojis(!showQuickEmojis)}
                  className="p-2 rounded-xl bg-[#181b2c] hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 cursor-pointer shrink-0"
                  title="Quick Emojis"
                >
                  <Smile className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={inputText}
                  onChange={handleInputChange}
                  maxLength={600}
                  placeholder={`Message ${partnerNickname}...`}
                  className="min-w-0 flex-1 bg-[#181b2c] text-white placeholder-neutral-500 text-xs sm:text-sm px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-indigo-400 transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-violet-400 text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0 transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
