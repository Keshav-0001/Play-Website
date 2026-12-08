import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Dices,
  Users,
  MessageCircle,
  Sparkles,
  Play,
  Pause,
  ArrowLeft,
  Lock,
  Check
} from 'lucide-react';

const LOUNGE_REACTIONS = ['❤️', '😂', '🔥', '👀'];

export function PublicLoungeView({
  lounge,
  myUserId,
  socket,
  onStartDirectChat,
  onBack,
  CountryFlag
}) {
  const [text, setText] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [topicNotice, setTopicNotice] = useState(null);
  const [nowTs, setNowTs] = useState(Date.now());
  const voiceAudioRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!socket) return;
    let timerId = null;
    const showNotice = ({ loungeId, reason }) => {
      if (loungeId && lounge?.id && loungeId !== lounge.id) return;
      if (!reason) return;
      setTopicNotice(reason);
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => setTopicNotice(null), 4000);
    };
    socket.on('lounge_topic_notice', showNotice);
    socket.on('message_moderated', showNotice);
    return () => {
      socket.off('lounge_topic_notice', showNotice);
      socket.off('message_moderated', showNotice);
      if (timerId) clearTimeout(timerId);
    };
  }, [socket, lounge?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lounge?.messages?.length]);

  const togglePlayLoungeVoice = (id, audioData) => {
    if (!audioData) return;
    if (playingVoiceId === id && voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
      setPlayingVoiceId(null);
      return;
    }
    if (voiceAudioRef.current) voiceAudioRef.current.pause();
    const audio = new Audio(audioData);
    voiceAudioRef.current = audio;
    setPlayingVoiceId(id);
    audio.onended = () => setPlayingVoiceId(null);
    audio.onerror = () => setPlayingVoiceId(null);
    audio.play().catch(() => setPlayingVoiceId(null));
  };

  if (!lounge) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-2xl mb-3">
          🔥
        </div>
        <h3 className="text-lg font-bold text-white">Pick a Topic Lounge</h3>
        <p className="text-xs text-neutral-400 mt-1.5 max-w-xs">
          Join an active room on the left to chat with multiple strangers or click anyone to DM.
        </p>
      </div>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('send_lounge_message', { loungeId: lounge.id, text: text.trim() });
    setText('');
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-[#0a0b12]">
      {/* Lounge Header */}
      <div className="h-14 sm:h-16 px-3 sm:px-5 border-b border-neutral-800/80 bg-[#10121a] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              title="Back to Lounges"
              className="lg:hidden p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-white/[0.08] shrink-0 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-lg sm:text-xl shrink-0">
            {lounge.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-white text-sm sm:text-base truncate">
                {lounge.name}
              </h2>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-bold text-indigo-300">
                {lounge.tag}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 truncate">{lounge.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMembers(!showMembers)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold shrink-0 cursor-pointer transition-all"
        >
          <Users className="w-3.5 h-3.5" />
          <span>{lounge.members?.length || 1} here</span>
        </button>
      </div>

      {/* Collapsible Active Lounge Members Bar (Click anyone to DM) */}
      {showMembers && (
        <div className="px-4 py-2.5 bg-[#121523] border-b border-white/[0.06] flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 shrink-0 mr-1">
            Tap to DM:
          </span>
          {(lounge.members || []).map((m) => {
            const isMe = m.userId === myUserId;
            return (
              <button
                key={m.userId}
                type="button"
                disabled={isMe}
                onClick={() => !isMe && onStartDirectChat(m.userId)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold shrink-0 transition-all ${
                  isMe
                    ? 'bg-white/[0.06] border-white/10 text-neutral-400 cursor-default'
                    : 'bg-[#191d30] hover:bg-indigo-600/30 border-white/10 hover:border-indigo-400 text-white cursor-pointer'
                }`}
              >
                <span className={m.gender === 'female' ? 'text-rose-400' : 'text-cyan-400'}>
                  {m.gender === 'female' ? '♀' : '♂'}
                </span>
                <span>{isMe ? `${m.nickname} (You)` : m.nickname}</span>
                {CountryFlag && (
                  <CountryFlag country={m.country} countryCode={m.countryCode} size="xs" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Pinned Room Topic Banner (Hybrid Vote + Cooldown + Auto-Rotate) */}
      {(() => {
        const cooldownLeftSec = lounge.topicCooldownUntil && lounge.topicCooldownUntil > nowTs
          ? Math.ceil((lounge.topicCooldownUntil - nowTs) / 1000)
          : 0;
        const autoRotateLeftMin = lounge.topicAutoRotateAt && lounge.topicAutoRotateAt > nowTs
          ? Math.max(1, Math.ceil((lounge.topicAutoRotateAt - nowTs) / 60000))
          : 0;
        const topicVotes = Array.isArray(lounge.topicVotes) ? lounge.topicVotes : [];
        const voteCount = typeof lounge.topicVoteCount === 'number' ? lounge.topicVoteCount : topicVotes.length;
        const voteThreshold = lounge.topicVoteThreshold || 1;
        const iVoted = !!myUserId && topicVotes.includes(myUserId);

        return (
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-[#131627] via-[#15172b] to-[#1a1529] border-b border-indigo-500/20 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mb-1">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Room Topic</span>
                  </span>
                  {cooldownLeftSec > 0 ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-neutral-300 font-bold normal-case">
                      🔒 Locked {cooldownLeftSec}s
                    </span>
                  ) : voteCount > 0 ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-200 font-bold normal-case">
                      🗳️ {voteCount}/{voteThreshold} votes to change
                    </span>
                  ) : autoRotateLeftMin > 0 ? (
                    <span className="text-neutral-400 font-semibold normal-case">
                      ⏳ Auto-next in ~{autoRotateLeftMin}m · {voteThreshold} {voteThreshold === 1 ? 'vote' : 'votes'} to skip
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {lounge.pinnedPrompt}
                </p>
              </div>
              <button
                type="button"
                disabled={cooldownLeftSec > 0}
                onClick={() => socket?.emit('roll_lounge_prompt', { loungeId: lounge.id })}
                title={
                  cooldownLeftSec > 0
                    ? `Topic locked for ${cooldownLeftSec}s so everyone can chat`
                    : iVoted
                    ? 'Click to remove your vote'
                    : 'Vote for a new room topic'
                }
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  cooldownLeftSec > 0
                    ? 'bg-white/[0.04] border-white/10 text-neutral-500 cursor-not-allowed'
                    : iVoted
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200 cursor-pointer active:scale-95'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-amber-300 cursor-pointer active:scale-95'
                }`}
              >
                {cooldownLeftSec > 0 ? (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>{cooldownLeftSec}s</span>
                  </>
                ) : iVoted ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Voted ({voteCount}/{voteThreshold})</span>
                  </>
                ) : (
                  <>
                    <Dices className="w-3.5 h-3.5" />
                    <span>
                      <span className="hidden sm:inline">Vote Topic </span>({voteCount}/{voteThreshold})
                    </span>
                  </>
                )}
              </button>
            </div>
            {topicNotice && (
              <div className="mt-2 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-semibold">
                {topicNotice}
              </div>
            )}
          </div>
        );
      })()}

      {/* Lounge Messages Stream */}
      <div className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-4 space-y-3">
        {(lounge.messages || []).map((m) => {
          if (m.isSystem) {
            return (
              <div key={m.id} className="text-center my-1">
                <span className="inline-block text-[11px] font-medium text-neutral-300 bg-neutral-900/90 border border-white/[0.08] px-3.5 py-1 rounded-full">
                  {m.text}
                </span>
              </div>
            );
          }

          const isMe = m.senderUserId === myUserId;
          const isFemale = m.senderGender === 'female';

          return (
            <div key={m.id} className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-1.5 mb-1 px-1">
                <button
                  type="button"
                  disabled={isMe}
                  onClick={() => !isMe && onStartDirectChat(m.senderUserId)}
                  title={isMe ? 'You' : `Click to chat privately with ${m.senderNickname}`}
                  className={`flex items-center gap-1.5 text-[11px] font-bold ${
                    isMe ? 'text-indigo-300 cursor-default' : 'text-neutral-200 hover:text-indigo-300 cursor-pointer'
                  }`}
                >
                  <span>{isMe ? 'You' : m.senderNickname}</span>
                  {CountryFlag && (
                    <CountryFlag country={m.senderCountry} countryCode={m.senderCountryCode} size="xs" />
                  )}
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full border ${
                      isFemale
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                    }`}
                  >
                    {isFemale ? '♀' : '♂'} {m.senderAge}
                  </span>
                  {!isMe && (
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5 text-[10px] text-indigo-400 font-semibold ml-1">
                      <MessageCircle className="w-3 h-3" /> DM
                    </span>
                  )}
                </button>
              </div>

              <div
                className={`max-w-[88%] sm:max-w-[72%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${
                  isMe
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-tr-none'
                    : 'bg-[#171926] text-neutral-100 border border-white/[0.07] rounded-tl-none'
                }`}
              >
                {m.isVoiceNote ? (
                  <div className="flex items-center gap-2.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => togglePlayLoungeVoice(m.id, m.audioData)}
                      className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    >
                      {playingVoiceId === m.id ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </button>
                    <div>
                      <div className="text-xs font-bold">🎙️ Voice Drop</div>
                      <div className="text-[10px] opacity-75">{m.duration || 3}s</div>
                    </div>
                  </div>
                ) : (
                  <div className="break-words">{m.text}</div>
                )}
                <div className="flex items-center justify-between gap-2 mt-1">
                  <div className="flex items-center gap-1 flex-wrap">
                    {Object.entries(m.reactions || {}).map(([emoji, users]) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          socket?.emit('react_lounge_message', {
                            loungeId: lounge.id,
                            messageId: m.id,
                            emoji
                          })
                        }
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                          users.includes(myUserId)
                            ? 'bg-indigo-500/30 border-indigo-400 text-white'
                            : 'bg-white/[0.06] border-white/10 text-neutral-300'
                        }`}
                      >
                        {emoji} {users.length}
                      </button>
                    ))}
                  </div>
                  <span className={`text-[10px] ${isMe ? 'text-white/75' : 'text-neutral-500'}`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Hover Quick Reactions */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mt-1 px-1">
                {LOUNGE_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      socket?.emit('react_lounge_message', {
                        loungeId: lounge.id,
                        messageId: m.id,
                        emoji
                      })
                    }
                    className="w-6 h-6 rounded-full bg-[#181b2a] hover:bg-white/15 border border-white/10 text-xs flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Lounge Input Dock */}
      <div className="p-2.5 sm:p-4 bg-[#0d0f17] border-t border-neutral-800/80 shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-1.5 sm:gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={600}
            placeholder={`Message ${lounge.name}...`}
            className="min-w-0 flex-1 bg-[#181a26] text-white placeholder-neutral-500 text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-neutral-700/80 focus:outline-none focus:border-indigo-500 transition-all"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 hover:from-indigo-500 hover:to-violet-400 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4 fill-current ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
