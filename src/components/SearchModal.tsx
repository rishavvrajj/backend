"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, X, BookOpen, ArrowRight, Terminal } from "lucide-react";
import { CHAPTERS, Chapter } from "@/lib/chapters";
import Link from "next/link";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Handle keyboard shortcut Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredChapters = CHAPTERS.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase()) ||
      `chapter ${c.number}`.includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="fixed inset-0"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden z-10">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border bg-surface-muted/50">
          <Search className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search chapters, protocols, databases, or concepts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-foreground placeholder:text-foreground/40 text-base focus:outline-hidden"
          />
          <button
            onClick={onClose}
            className="p-1 text-foreground/50 hover:text-foreground transition-colors cursor-pointer rounded-lg hover:bg-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filteredChapters.length === 0 ? (
            <div className="py-12 text-center text-foreground/50">
              <Terminal className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">No chapters found matching "{query}"</p>
              <p className="text-xs text-foreground/40 mt-1">Try searching for "HTTP", "Databases", "Kafka", or "Auth"</p>
            </div>
          ) : (
            filteredChapters.map((chapter) => (
              <Link
                key={chapter.slug}
                href={`/chapters/${chapter.slug}`}
                onClick={onClose}
                className="flex items-start justify-between p-3 rounded-xl hover:bg-primary/10 hover:border-primary/30 border border-transparent transition-all group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-primary px-2 py-0.5 bg-primary/10 rounded">
                      Ch. {chapter.number < 10 ? `0${chapter.number}` : chapter.number}
                    </span>
                    <span className="text-xs text-foreground/50 font-medium">{chapter.readingTime}</span>
                  </div>
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {chapter.title}
                  </h4>
                  <p className="text-xs text-foreground/70 line-clamp-1">
                    {chapter.subtitle}
                  </p>
                </div>
                <div className="mt-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-surface-muted/30 border-t border-border text-xs text-foreground/50">
          <span>Navigate with arrow keys or click</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
