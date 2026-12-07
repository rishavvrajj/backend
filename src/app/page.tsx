"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CHAPTERS, MODULES } from "@/lib/chapters";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main>
        {/* Editorial Hero Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-8">
              <h1 className="text-4xl sm:text-6xl font-serif tracking-tight leading-[1.08] text-foreground">
                Backend from <span className="text-primary italic">First Principles</span>.
              </h1>

              <p className="text-lg sm:text-xl text-foreground/80 leading-relaxed max-w-2xl font-light">
                A rigorous, 27-chapter masterclass handbook exploring the invisible machinery beneath backend frameworks from raw sockets and radix routing to distributed Kafka logs and AI agent loops.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="relative inline-flex">
                  <img
                    src={isDark ? "/click-me-dark.png" : "/click-me-light.png"}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute select-none top-5 -left-32 w-28 object-contain max-[360px]:hidden z-10"
                  />
                  <Link
                    href="/chapters/01-http-and-cors"
                    className="group/button relative isolate inline-flex shrink-0 items-center justify-center rounded-lg bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none bg-primary text-white hover:bg-primary-hover h-10 px-5 gap-2 cursor-pointer shadow-xs"
                  >
                    <span className="grid place-items-center gap-2">
                      <span className="inline-flex items-center justify-center gap-2">
                        <span>Start with Chapter 01: HTTP & CORS</span>
                      </span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Curriculum Index - Structured Handbook Style */}
        <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {MODULES.map((module) => {
            const moduleChapters = CHAPTERS.filter((c) => c.module === module.id);
            return (
              <div key={module.id} className="space-y-6">
                <div className="border-b border-border pb-3 flex items-baseline justify-between">
                  <h2 className="text-xl sm:text-2xl font-serif text-foreground">
                    {module.name}
                  </h2>
                  <span className="text-xs font-mono text-foreground/50">
                    Chapters {module.range}
                  </span>
                </div>

                <div className="divide-y divide-border border-b border-border">
                  {moduleChapters.map((chapter) => (
                    <Link
                      key={chapter.slug}
                      href={`/chapters/${chapter.slug}`}
                      className="flex items-start justify-between py-4 sm:py-5 group transition-colors"
                    >
                      <div className="space-y-1.5 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-medium text-primary">
                            {chapter.number < 10 ? `0${chapter.number}` : chapter.number}.
                          </span>
                          <h3 className="font-medium text-base text-foreground group-hover:text-primary transition-colors">
                            {chapter.title}
                          </h3>
                        </div>
                        <p className="text-xs text-foreground/60 pl-6 leading-relaxed">
                          {chapter.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 pt-1">
                        <ArrowRight className="w-4 h-4 text-foreground/30 group-hover:text-primary transition-colors" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
