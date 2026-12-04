"use client";

import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { SearchModal } from "./SearchModal";

export function SearchButton() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <button
        onClick={() => setIsSearchOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-muted border border-border text-xs text-foreground/60 transition-colors cursor-pointer"
        aria-label="Open search"
      >
        <Search className="w-3.5 h-3.5 text-primary" />
        <span className="hidden sm:inline">Search</span>
      </button>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
