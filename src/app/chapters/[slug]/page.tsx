import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableOfContents } from "@/components/TableOfContents";
import { Mascot } from "@/components/Mascot";
import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";
import { HttpRequestDiagram } from "@/components/diagrams/HttpRequestDiagram";
import { CHAPTERS, getChapterBySlug, getAdjacentChapters } from "@/lib/chapters";
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Clock, GitBranch, Terminal } from "lucide-react";

interface ChapterPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CHAPTERS.map((c) => ({
    slug: c.slug,
  }));
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { slug } = await params;
  const chapter = getChapterBySlug(slug);

  if (!chapter) {
    notFound();
  }

  const { prev, next } = getAdjacentChapters(slug);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-foreground/60 mb-8 font-medium">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Module {chapter.module.toUpperCase()}</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-semibold">Ch. {chapter.number}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Chapter Sidebar (Desktop) */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-6">
            <div className="p-4 rounded-2xl bg-surface border border-border space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
                Curriculum Navigator
              </span>
              <h4 className="font-semibold text-sm text-foreground">All 27 Chapters</h4>
              <div className="max-h-[65vh] overflow-y-auto space-y-1 pr-1 text-xs">
                {CHAPTERS.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/chapters/${c.slug}`}
                    className={`block px-3 py-2 rounded-xl transition-colors ${
                      c.slug === slug
                        ? "bg-primary text-white font-semibold"
                        : "text-foreground/70 hover:bg-surface-muted hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] opacity-80">
                        {c.number < 10 ? `0${c.number}` : c.number}
                      </span>
                      <span className="truncate">{c.title}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          {/* Central Article Column */}
          <main className="lg:col-span-6 space-y-8">
            {/* Chapter Header */}
            <div className="space-y-4 pb-8 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-primary px-3 py-1 bg-primary/10 rounded-full">
                  Chapter {chapter.number < 10 ? `0${chapter.number}` : chapter.number}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-foreground/60 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{chapter.readingTime}</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif tracking-tight text-foreground">
                {chapter.title}
              </h1>

              <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
                {chapter.subtitle}
              </p>
            </div>

            {/* Chapter Content Body */}
            <article className="prose prose-editorial max-w-none text-foreground/90 space-y-6 text-base sm:text-lg leading-relaxed">
              {chapter.number === 1 ? (
                <>
                  <h2 id="introduction" className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">
                    1. Introduction: The Socket Connection & Protocol Layers
                  </h2>
                  <p>
                    Every backend service begins with a socket—a Berkeley socket abstraction mapping file descriptors to network streams. When a client connects across the public internet, it negotiates a TCP 3-way handshake (SYN, SYN-ACK, ACK) before any HTTP bytes flow.
                  </p>

                  <HttpRequestDiagram />

                  <h2 id="http-framing-and-parsing" className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">
                    2. HTTP Framing: HTTP/1.1 vs HTTP/2
                  </h2>
                  <p>
                    HTTP/1.1 transmits plaintext requests separated by CRLF (`\r\n`). While human-readable via `nc` or `curl`, it suffers from Head-of-Line (HoL) blocking where a single slow response stalls pipeline socket reuse. HTTP/2 introduced binary framing, multiplexing multiple concurrent streams over a single TCP connection, and HPACK header compression.
                  </p>

                  <CodeBlock
                    language="go"
                    filename="server.go"
                    code={`package main

import (
	"fmt"
	"net/http"
)

func handler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprintf(w, "{\\"status\\": \\"success\\", \\"protocol\\": \\"%s\\"}", r.Proto)
}

func main() {
	http.HandleFunc("/api/v1/health", handler)
	fmt.Println("Backend server listening on :8080...")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		panic(err)
	}
}`}
                  />

                  <Callout type="security" title="CORS Preflight Mechanics">
                    Cross-Origin Resource Sharing (CORS) is not a server security feature; it is a browser-enforced sandbox boundary protecting user sessions from malicious cross-origin scripts. When a browser sends a non-simple request (e.g., custom headers or `application/json`), it first issues an HTTP <code>OPTIONS</code> preflight.
                  </Callout>

                  <h2 id="cors-preflight-deep-dive" className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">
                    3. CORS Preflight & Security Headers
                  </h2>
                  <p>
                    Backend engineers must correctly configure `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers`. Incorrect wildcard configurations combined with `Access-Control-Allow-Credentials: true` will be rejected by modern browsers or expose sensitive endpoints to CSRF and data exfiltration.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="cors_middleware.py"
                    code={`from fastapi import FastAPI, Request
from starlette.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.backendfirstprinciples.dev"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/api/v1/ping")
def ping(request: Request):
    return {"ping": "pong", "client": request.client.host}`}
                  />

                  <Callout type="performance" title="TCP Keep-Alive and Connection Pooling">
                    Establishing a new TLS handshake for every API request incurs 2-3 round trips of latency. Production backends rely heavily on HTTP keep-alive and connection pooling to reuse established sockets across successive requests.
                  </Callout>
                </>
              ) : (
                <>
                  <h2 id="overview" className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">
                    1. Chapter Overview: {chapter.title}
                  </h2>
                  <p>
                    {chapter.description}
                  </p>

                  <Callout type="note" title="Core Principle">
                    Understanding the underlying primitives of {chapter.title.toLowerCase()} enables you to debug production bottlenecks, design high-throughput systems, and avoid framework-induced abstractions.
                  </Callout>

                  <h2 id="mechanics" className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">
                    2. Underlying Mechanics & Architecture
                  </h2>
                  <p>
                    In production environments, {chapter.title.toLowerCase()} operates under strict latency, concurrency, and reliability constraints. We examine the exact memory structures, concurrency models, and network boundaries involved.
                  </p>

                  <CodeBlock
                    language="go"
                    filename="example.go"
                    code={`// Example implementation demonstrating first-principles mechanics for ${chapter.title}
package main

import "fmt"

func main() {
    fmt.Println("Exploring ${chapter.title} from first principles...")
}`}
                  />

                  <Callout type="security" title="Production Checklist">
                    Always enforce timeouts, proper error propagation, structured audit logs, and rate limits when deploying {chapter.title.toLowerCase()} services to production.
                  </Callout>
                </>
              )}
            </article>

            {/* Mascot Teaching Moment */}
            <div className="p-6 rounded-2xl bg-surface border border-border flex items-center gap-4 my-8 shadow-xs">
              <Mascot expression="success" size="md" />
              <div>
                <h4 className="font-semibold text-sm text-foreground">Pkt's Key Takeaway</h4>
                <p className="text-xs text-foreground/70 mt-1">
                  Mastering {chapter.title} gives you complete visibility into how data flows across the wire and through memory. No more guessing why a request failed!
                </p>
              </div>
            </div>

            {/* Chapter Navigation Footer */}
            <div className="pt-8 border-t border-border flex items-center justify-between gap-4">
              {prev ? (
                <Link
                  href={`/chapters/${prev.slug}`}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-surface hover:bg-surface-muted border border-border text-xs font-medium text-foreground transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-primary" />
                  <div className="text-left hidden sm:block">
                    <span className="block text-[10px] text-foreground/50">Previous</span>
                    <span className="font-semibold truncate max-w-[140px] block">{prev.title}</span>
                  </div>
                </Link>
              ) : (
                <div></div>
              )}

              {next ? (
                <Link
                  href={`/chapters/${next.slug}`}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <div className="text-right hidden sm:block">
                    <span className="block text-[10px] text-white/80">Next Chapter</span>
                    <span className="font-semibold truncate max-w-[140px] block">{next.title}</span>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div></div>
              )}
            </div>
          </main>

          {/* Right Sticky Table of Contents Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-6">
            <div className="p-4 rounded-2xl bg-surface border border-border space-y-4">
              <TableOfContents />
            </div>

            <div className="p-4 rounded-2xl bg-surface border border-border space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
                Open Source
              </span>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Found a typo or want to improve this chapter? Edit it directly on GitHub.
              </p>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>Edit this chapter</span>
              </a>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
