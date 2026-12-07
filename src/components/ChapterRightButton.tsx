"use client";

import { useState, useEffect } from "react";

export function ChapterRightButton() {
  const [isDark, setIsDark] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const playClickSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Pleasant two-tone chime effect (C5 to E5)
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // Ignore audio context restrictions or errors
    }
  };

  const toggleTheme = () => {
    playClickSound();
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);

    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="group inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer bg-transparent border-0 p-0"
    >
      <span
        className={`relative flex transition-transform duration-200 ease-out group-hover:rotate-15 ${
          isAnimating ? "animate-spin-scale" : ""
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          className="h-8 w-8"
          aria-hidden="true"
        >
          <circle fill="#f47421" cy="50" cx="50" r="45" />
          <circle
            fill="none"
            stroke="#ffffff"
            strokeWidth="8.55"
            cx="50"
            cy="50"
            r="21.825"
          />
          <g id="ubuntu-friend">
            <circle fill="#f47421" cx="19.4" cy="50" r="8.4376" />
            <path stroke="#f47421" strokeWidth="3.2378" d="M67,50H77" />
            <circle fill="#ffffff" cx="19.4" cy="50" r="6.00745" />
          </g>
          <use href="#ubuntu-friend" transform="rotate(120,50,50)" />
          <use href="#ubuntu-friend" transform="rotate(240,50,50)" />
        </svg>
      </span>
    </button>
  );
}
