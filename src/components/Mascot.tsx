"vibe client"
import React from "react";

interface MascotProps {
  expression?: "happy" | "thinking" | "working" | "success" | "alert";
  size?: "sm" | "md" | "lg";
  className?: string;
  message?: string;
}

export function Mascot({ expression = "happy", size = "md", className = "", message }: MascotProps) {
  const dimensions = {
    sm: { width: 40, height: 40 },
    md: { width: 64, height: 64 },
    lg: { width: 96, height: 96 },
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative group flex-shrink-0" style={{ width: dimensions.width, height: dimensions.height }}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
        >
          {/* Mascot Body: Cute rounded packet/server box */}
          <rect x="20" y="25" width="60" height="60" rx="16" fill="var(--primary)" className="transition-colors duration-300" />
          <rect x="24" y="29" width="52" height="52" rx="12" fill="var(--surface)" />

          {/* Antenna */}
          <line x1="50" y1="25" x2="50" y2="12" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="9" r="6" fill="var(--accent-amber)" className="animate-pulse" />

          {/* Face Expression */}
          {expression === "happy" && (
            <>
              {/* Eyes */}
              <circle cx="38" cy="48" r="5" fill="var(--foreground)" />
              <circle cx="62" cy="48" r="5" fill="var(--foreground)" />
              <circle cx="36" cy="46" r="1.5" fill="#FFFFFF" />
              <circle cx="60" cy="46" r="1.5" fill="#FFFFFF" />
              {/* Smile */}
              <path d="M 42 58 Q 50 66 58 58" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Cheeks */}
              <circle cx="32" cy="56" r="4" fill="#F43F5E" opacity="0.4" />
              <circle cx="68" cy="56" r="4" fill="#F43F5E" opacity="0.4" />
            </>
          )}

          {expression === "thinking" && (
            <>
              {/* Eyes looking up/side */}
              <circle cx="38" cy="46" r="5" fill="var(--foreground)" />
              <circle cx="62" cy="46" r="5" fill="var(--foreground)" />
              <circle cx="40" cy="44" r="1.5" fill="#FFFFFF" />
              <circle cx="64" cy="44" r="1.5" fill="#FFFFFF" />
              {/* Curious mouth 'o' */}
              <circle cx="50" cy="60" r="4" fill="var(--foreground)" />
              {/* Sweat drop */}
              <path d="M 72 32 Q 76 38 72 42 Q 68 38 72 32 Z" fill="var(--accent-blue)" opacity="0.8" />
            </>
          )}

          {expression === "working" && (
            <>
              {/* Focused squint eyes */}
              <path d="M 34 48 L 42 46" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" />
              <path d="M 58 46 L 66 48" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" />
              {/* Determined line mouth */}
              <line x1="42" y1="58" x2="58" y2="58" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" />
              {/* Binary bits floating */}
              <text x="75" y="30" fontSize="10" fill="var(--primary)" fontFamily="monospace" fontWeight="bold">1</text>
              <text x="15" y="35" fontSize="10" fill="var(--accent-teal)" fontFamily="monospace" fontWeight="bold">0</text>
            </>
          )}

          {expression === "success" && (
            <>
              {/* Happy closed arc eyes */}
              <path d="M 33 50 Q 38 42 43 50" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M 57 50 Q 62 42 67 50" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Big grin */}
              <path d="M 38 56 Q 50 68 62 56" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="var(--surface)" />
              {/* Star spark */}
              <path d="M 72 25 L 75 32 L 82 35 L 75 38 L 72 45 L 69 38 L 62 35 L 69 32 Z" fill="var(--accent-amber)" />
            </>
          )}

          {expression === "alert" && (
            <>
              {/* Wide alert eyes */}
              <circle cx="38" cy="48" r="6" fill="var(--foreground)" />
              <circle cx="62" cy="48" r="6" fill="var(--foreground)" />
              <circle cx="38" cy="48" r="2" fill="#FFFFFF" />
              <circle cx="62" cy="48" r="2" fill="#FFFFFF" />
              {/* Wavy warning mouth */}
              <path d="M 40 60 Q 45 56 50 60 Q 55 64 60 60" stroke="var(--foreground)" strokeWidth="3" strokeLinecap="round" fill="none" />
            </>
          )}

          {/* Packet lines on chest */}
          <line x1="32" y1="70" x2="68" y2="70" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
        </svg>
      </div>

      {message && (
        <div className="relative bg-surface-muted border border-border rounded-xl px-4 py-2.5 text-sm shadow-sm max-w-xs">
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-surface-muted border-l border-b border-border rotate-45"></div>
          <p className="font-medium text-foreground">{message}</p>
        </div>
      )}
    </div>
  );
}
