import React, { useEffect, useRef } from 'react';

function WalkingGirlSVG() {
  return (
    <svg
      width="56"
      height="78"
      viewBox="0 0 64 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-walk-bob drop-shadow-[0_6px_12px_rgba(236,72,153,0.35)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="girlDressGrad" x1="22" y1="34" x2="44" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="girlHairGrad" x1="16" y1="8" x2="46" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#311b3f" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>
      </defs>

      {/* Soft floor shadow */}
      <ellipse cx="32" cy="84" rx="14" ry="3.2" fill="rgba(15,23,42,0.28)" />

      {/* Back hair flowing */}
      <path
        d="M23 16 C16 20, 14 34, 17 44 C21 43, 25 36, 26 24 Z"
        fill="url(#girlHairGrad)"
        className="animate-walk-hair"
      />

      {/* Back arm */}
      <g className="animate-walk-limb-b">
        <path
          d="M28 36 L20 51"
          stroke="#fbbf9b"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </g>

      {/* Back leg */}
      <g className="animate-walk-limb-a">
        <path
          d="M29 58 L25 79"
          stroke="#f7b28b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx="26.5" cy="80.5" rx="4.5" ry="2.6" fill="#be185d" />
      </g>

      {/* Front leg */}
      <g className="animate-walk-limb-b">
        <path
          d="M35 58 L39 79"
          stroke="#fbbf9b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx="41" cy="80.5" rx="4.6" ry="2.6" fill="#ec4899" />
      </g>

      {/* Flowing dress/skirt */}
      <path
        d="M26 34 C26 32, 38 32, 38 34 L45 59 C38 62, 26 62, 19 59 Z"
        fill="url(#girlDressGrad)"
      />
      {/* Waist belt highlight */}
      <path d="M25.5 43 Q32 45 38.5 43" stroke="#fbcfe8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Head */}
      <circle cx="33" cy="20" r="10.2" fill="#fbbf9b" />
      {/* Front bangs & hair */}
      <path
        d="M22.8 19 C23 11, 42 9, 43.2 19.5 C40 15.5, 34 15, 29 17.5 C26.5 18.6, 24.2 19, 22.8 19 Z"
        fill="url(#girlHairGrad)"
      />
      {/* Cute hair clip */}
      <circle cx="25.5" cy="16.5" r="2.1" fill="#f472b6" />
      {/* Eye & smile (facing right as she walks across) */}
      <circle cx="37.2" cy="19.5" r="1.3" fill="#1e1b4b" />
      <circle cx="37.6" cy="22.4" r="1.7" fill="#fb7185" opacity="0.55" />
      <path d="M35.2 24.4 Q37.5 25.8 39.2 24.1" stroke="#9d174d" strokeWidth="1.3" strokeLinecap="round" fill="none" />

      {/* Front arm swinging / tiny wave */}
      <g className="animate-walk-limb-a">
        <path
          d="M34 36 L43 49"
          stroke="#fbbf9b"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="43.5" cy="49.5" r="2.2" fill="#fbbf9b" />
      </g>
    </svg>
  );
}

function WalkingBoySVG() {
  return (
    <svg
      width="56"
      height="78"
      viewBox="0 0 64 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-walk-bob drop-shadow-[0_6px_12px_rgba(56,189,248,0.35)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="boyHoodieGrad" x1="23" y1="32" x2="43" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>

      {/* Soft floor shadow */}
      <ellipse cx="32" cy="84" rx="14" ry="3.2" fill="rgba(15,23,42,0.28)" />

      {/* Back arm */}
      <g className="animate-walk-limb-b">
        <path
          d="M28 36 L20 51"
          stroke="#4f46e5"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <circle cx="19.5" cy="51.5" r="2.2" fill="#f7b28b" />
      </g>

      {/* Back leg */}
      <g className="animate-walk-limb-a">
        <path
          d="M29 55 L25 79"
          stroke="#1e293b"
          strokeWidth="5.8"
          strokeLinecap="round"
        />
        <rect x="22" y="77.5" width="9" height="4.6" rx="2.3" fill="#e2e8f0" />
      </g>

      {/* Front leg */}
      <g className="animate-walk-limb-b">
        <path
          d="M35 55 L39 79"
          stroke="#334155"
          strokeWidth="5.8"
          strokeLinecap="round"
        />
        <rect x="37" y="77.5" width="9.5" height="4.6" rx="2.3" fill="#38bdf8" />
      </g>

      {/* Hoodie torso */}
      <rect x="24.5" y="32" width="15" height="25" rx="6.5" fill="url(#boyHoodieGrad)" />
      {/* Hoodie pocket accent */}
      <path d="M28 48 L36 48" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />

      {/* Head */}
      <circle cx="33" cy="20" r="10.2" fill="#fbbf9b" />
      {/* Styled hair */}
      <path
        d="M22.2 19 C22 10, 39 8.2, 43.4 16 C40 13.8, 35 14, 30 15.6 C27 16.5, 24.5 18.2, 22.2 19 Z"
        fill="#1e293b"
      />
      <path
        d="M32 10.5 C36 8.5, 42 10.5, 43.8 14.5 C40 13, 35.5 13, 32 10.5 Z"
        fill="#334155"
      />
      {/* Eye & cool smile */}
      <circle cx="37.4" cy="19.5" r="1.35" fill="#0f172a" />
      <path d="M35.2 24.2 Q37.8 25.8 39.5 23.9" stroke="#9a3412" strokeWidth="1.35" strokeLinecap="round" fill="none" />

      {/* Front arm swinging */}
      <g className="animate-walk-limb-a">
        <path
          d="M34 36 L42.5 50"
          stroke="#38bdf8"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <circle cx="43" cy="50.5" r="2.2" fill="#fbbf9b" />
      </g>
    </svg>
  );
}

/**
 * Animated walking character overlay rendered across the bottom of the chat stream
 * when two users connect / exchange mutual messages. Automatically hides when done
 * or when ChatRoom dismisses it as soon as chatting begins.
 */
export function ConnectionWalker({ partner, onDone }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => {
      onDoneRef.current?.();
    }, 14000);
    return () => clearTimeout(timer);
  }, [partner?.partnerId]);

  if (!partner) return null;

  const isGirl = partner.walkGender === 'female';
  const partnerName = partner.partnerName || 'Stranger';

  return (
    <div
      className="pointer-events-none absolute bottom-[82px] sm:bottom-[92px] left-0 right-0 z-20 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div className="animate-walk-across inline-flex flex-col items-center">
        <div
          className={`mb-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-lg border backdrop-blur-md whitespace-nowrap ${
            isGirl
              ? 'bg-pink-950/90 text-pink-100 border-pink-400/50 html-light-pill-girl'
              : 'bg-indigo-950/90 text-cyan-100 border-cyan-400/50 html-light-pill-boy'
          }`}
        >
          {isGirl ? `✨ ${partnerName} joined the vibe!` : `⚡ ${partnerName} joined the vibe!`}
        </div>
        {isGirl ? <WalkingGirlSVG /> : <WalkingBoySVG />}
      </div>
    </div>
  );
}
