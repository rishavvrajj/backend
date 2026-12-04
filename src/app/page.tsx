import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Mascot } from "@/components/Mascot";
import { CHAPTERS, MODULES } from "@/lib/chapters";
import { ArrowRight, Terminal, BookOpen, Shield, Database, Layers, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-20 border-b border-border bg-gradient-to-b from-surface-muted/40 to-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1 space-y-6 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-bold tracking-wider uppercase">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>27-Chapter Reference Manual</span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-serif tracking-tight leading-[1.08] text-foreground">
                  Backend from <span className="text-primary italic">First Principles</span>.
                </h1>

                <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-xl">
                  Explore the invisible machinery beneath modern backend engineering. From raw TCP streams and radix router trees to distributed Kafka logs and AI agent loops.
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                  <Link
                    href="/chapters/01-http-and-cors"
                    className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all hover:scale-[1.02] cursor-pointer"
                  >
                    <span>Start with Chapter 01</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-surface hover:bg-surface-muted border border-border font-medium text-sm text-foreground transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>View Curriculum</span>
                  </a>
                </div>
              </div>

              {/* Mascot Welcome Card */}
              <div className="flex flex-col items-center p-8 rounded-2xl bg-surface border border-border shadow-lg relative max-w-xs w-full">
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold">
                  v1.0 Live
                </div>
                <Mascot expression="happy" size="lg" message="Hi! I'm Pkt, your backend packet guide. Ready to dive into sockets and shards?" />
                <div className="mt-6 w-full pt-4 border-t border-border grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <span className="block font-bold text-primary font-mono text-base">27</span>
                    <span className="text-foreground/60 text-[10px]">Chapters</span>
                  </div>
                  <div>
                    <span className="block font-bold text-primary font-mono text-base">4</span>
                    <span className="text-foreground/60 text-[10px]">Modules</span>
                  </div>
                  <div>
                    <span className="block font-bold text-primary font-mono text-base">10+</span>
                    <span className="text-foreground/60 text-[10px]">Diagrams</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Curriculum Sections & Chapters */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {MODULES.map((module) => {
            const moduleChapters = CHAPTERS.filter((c) => c.module === module.id);
            return (
              <div key={module.id} className="space-y-8">
                <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary block mb-1">
                      Module {module.range}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-serif text-foreground">
                      {module.name.split(": ")[1]}
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-foreground/50">
                    {moduleChapters.length} Chapters
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {moduleChapters.map((chapter) => (
                    <Link
                      key={chapter.slug}
                      href={`/chapters/${chapter.slug}`}
                      className="group flex flex-col justify-between p-6 rounded-2xl bg-surface border border-border hover:border-primary/50 shadow-xs hover:shadow-md transition-all duration-300"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-primary px-2.5 py-1 bg-primary/10 rounded-lg">
                            Chapter {chapter.number < 10 ? `0${chapter.number}` : chapter.number}
                          </span>
                          <span className="text-xs text-foreground/50 font-medium">{chapter.readingTime}</span>
                        </div>

                        <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                          {chapter.title}
                        </h3>

                        <p className="text-xs text-foreground/70 line-clamp-2 leading-relaxed">
                          {chapter.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between text-xs font-medium text-primary">
                        <span>Read chapter</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
