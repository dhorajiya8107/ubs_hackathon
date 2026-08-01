'use client';

/**
 * Super Titians mark.
 *
 * Three rising pillars carried on a beam: the pillars are the implementation
 * getting further at each stage, the beam is the support holding it up. A Titan
 * is the thing that holds the weight — which is the team's job on both halves of
 * the topic.
 *
 * Deliberately not a letter monogram. The wordmark beside it says the name, so
 * the icon is free to say what the team does. Solid shapes only, so it survives
 * being drawn at 16px in a browser tab.
 */
export function LogoMark({ size = 34, className = '' }) {
  // Gradient ids must be unique per instance or the first one on the page wins
  const gid = `st-g-${size}`;
  const sid = `st-s-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Super Titians"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a84ff" />
          <stop offset="0.55" stopColor="#007aff" />
          <stop offset="1" stopColor="#9a5bff" />
        </linearGradient>
        {/* a soft top-left sheen so the tile is not a flat slab */}
        <linearGradient id={sid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill={`url(#${gid})`} />
      <rect width="64" height="34" rx="16" fill={`url(#${sid})`} />

      <g fill="#ffffff">
        {/* the climb — each stage further than the last */}
        <rect x="15" y="33" width="8" height="10" rx="2.5" opacity="0.62" />
        <rect x="27" y="26" width="8" height="17" rx="2.5" opacity="0.82" />
        <rect x="39" y="17" width="8" height="26" rx="2.5" />
        {/* the beam that carries them */}
        <rect x="13" y="46" width="38" height="5.5" rx="2.75" />
        {/* two feet, so the beam reads as supported rather than floating */}
        <rect x="17" y="52" width="5" height="3" rx="1.5" opacity="0.55" />
        <rect x="42" y="52" width="5" height="3" rx="1.5" opacity="0.55" />
      </g>
    </svg>
  );
}

/** Mark + wordmark + the hackathon topic, as one lockup. */
export function Logo({ size = 34 }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <div className="flex flex-col items-start gap-1">
        <span className="font-extrabold text-sw-title text-[16px] leading-none tracking-[-0.015em]">
          Super Titians
        </span>
        <span
          className="text-[8px] leading-[10px] font-extrabold uppercase tracking-[0.12em] px-1.5 py-[2px] rounded-[3px]
                     text-sw-blue bg-[rgba(0,122,255,.08)] border border-[rgba(0,122,255,.22)]"
        >
          Impl. &amp; Support
        </span>
      </div>
    </div>
  );
}
