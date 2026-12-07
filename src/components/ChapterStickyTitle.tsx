"use client";

import { useState, useEffect } from "react";

interface ChapterStickyTitleProps {
  title: string;
}

export function ChapterStickyTitle({ title }: ChapterStickyTitleProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const mainTitle = document.getElementById("main-chapter-title");
      if (mainTitle) {
        const rect = mainTitle.getBoundingClientRect();
        setIsScrolled(rect.bottom < 0);
      } else {
        setIsScrolled(window.scrollY > 120);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={`transition-all duration-300 ease-out ${
        isScrolled
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-2 pointer-events-none"
      }`}
    >
      <button
        onClick={scrollToTop}
        className="hover:opacity-80 transition-opacity text-left bg-transparent border-0 p-0 cursor-pointer"
        aria-label="Scroll to top"
      >
        <span className="text-xs font-cursive font-medium text-primary tracking-tight leading-snug block">
          {title}
        </span>
      </button>
    </div>
  );
}
