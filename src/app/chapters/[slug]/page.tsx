import { notFound } from "next/navigation";
import Link from "next/link";
import { TableOfContents } from "@/components/TableOfContents";
import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";
import { HttpRequestDiagram } from "@/components/diagrams/HttpRequestDiagram";
import { CHAPTERS, getChapterBySlug, getAdjacentChapters } from "@/lib/chapters";
import { ArrowLeft, ArrowRight, ChevronRight, Clock } from "lucide-react";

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
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-foreground/60 mb-8 font-mono">
          <Link href="/" className="hover:text-primary transition-colors">Handbook</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Module {chapter.module.toUpperCase()}</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium">Chapter {chapter.number}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Chapter Navigator */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-4">
            <div className="space-y-3">
              <span className="text-[10px] font-mono font-medium uppercase tracking-wider text-primary">
                Handbook Index
              </span>
              <div className="max-h-[65vh] overflow-y-auto space-y-1 pr-1 text-xs">
                {CHAPTERS.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/chapters/${c.slug}`}
                    className={`block px-2.5 py-1.5 transition-colors ${
                      c.slug === slug
                        ? "text-primary font-medium"
                        : "text-foreground/70 hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] opacity-75">
                        {c.number < 10 ? `0${c.number}` : c.number}
                      </span>
                      <span className="truncate">{c.title}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          {/* Central Article Column - Structured & Readable */}
          <main className="lg:col-span-6 space-y-8">
            <div className="space-y-4 pb-8 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-medium text-primary">
                  Chapter {chapter.number < 10 ? `0${chapter.number}` : chapter.number}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-foreground/60 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{chapter.readingTime}</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif tracking-tight text-foreground">
                {chapter.title}
              </h1>

              <p className="text-base sm:text-lg text-foreground/80 leading-relaxed font-light">
                {chapter.subtitle}
              </p>
            </div>

            {/* Content Body */}
            <article className="prose prose-editorial max-w-none text-foreground/90 space-y-6 text-base leading-relaxed">
              {chapter.number === 1 ? (
                <>
                  <h2 id="introduction" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                    1. Introduction: Sockets & Protocol Streams
                  </h2>
                  <p>
                    Every backend service originates from a socket—a file descriptor mapping to a network stream. When a client connects across the wire, it negotiates a TCP 3-way handshake (SYN, SYN-ACK, ACK) before any HTTP application bytes can flow.
                  </p>

                  <HttpRequestDiagram />

                  <h2 id="http-framing-and-parsing" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                    2. HTTP Framing: HTTP/1.1 vs HTTP/2
                  </h2>
                  <p>
                    HTTP/1.1 transmits plaintext requests separated by CRLF (`\r\n`). While inspectable via tools like `nc` or `curl`, it suffers from Head-of-Line (HoL) blocking where a single stalled response blocks pipeline socket reuse. HTTP/2 introduces binary framing, multiplexing multiple concurrent streams over a single TCP connection.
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
                    Cross-Origin Resource Sharing (CORS) is not a server security boundary; it is a browser-enforced sandbox protecting user sessions from malicious cross-origin scripts. Non-simple requests trigger an HTTP <code>OPTIONS</code> preflight.
                  </Callout>

                  <h2 id="cors-preflight-deep-dive" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                    3. CORS Preflight & Security Headers
                  </h2>
                  <p>
                    Engineers must correctly configure `Access-Control-Allow-Origin` and credential policies. Misconfigured wildcard headers combined with credentials lead to severe security vulnerabilities.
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
                </>
              ) : (
                <>
                  <Callout type="note" title="Abstract">
                    {chapter.abstract}
                  </Callout>

                  <h2 id="why-it-exists" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                    1. Why It Exists
                  </h2>
                  <p>
                    {chapter.whyItExists}
                  </p>

                  <h2 id="key-concepts" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                    2. Key Concepts & Mechanics
                  </h2>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    {chapter.keyConcepts.map((concept, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {concept}
                      </li>
                    ))}
                  </ul>

                  {chapter.codeSnippet && (
                    <>
                      <h2 id="implementation" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
                        3. Worked Implementation ({chapter.languages.join(" · ")})
                      </h2>
                      <CodeBlock
                        language={chapter.codeSnippet.language}
                        filename={chapter.codeSnippet.filename}
                        code={chapter.codeSnippet.code}
                      />
                    </>
                  )}

                  <Callout type="tip" title="Production Guidance">
                    {chapter.description}
                  </Callout>
                </>
              )}
            </article>

            {/* Mascot Teaching Box */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-shrink-0" aria-hidden="true">
                <svg viewBox="0 0 100 100" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="20" y="25" width="60" height="60" rx="16" fill="var(--primary)" />
                  <rect x="24" y="29" width="52" height="52" rx="12" fill="var(--surface)" />
                  <line x1="50" y1="25" x2="50" y2="12" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="50" cy="9" r="6" fill="var(--accent-amber)" />
                  <path d="M 33 50 Q 38 42 43 50" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 57 50 Q 62 42 67 50" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 38 56 Q 50 68 62 56" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" fill="none" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-xs text-foreground">Pkt's Takeaway</h4>
                <p className="text-xs text-foreground/70 mt-0.5">
                  Understanding {chapter.title} gives you complete clarity over how data moves through memory and across the wire.
                </p>
              </div>
            </div>

            {/* Adjacent Chapter Navigation */}
            <div className="pt-8 border-t border-border flex items-center justify-between gap-4">
              {prev ? (
                <Link
                  href={`/chapters/${prev.slug}`}
                  className="flex items-center gap-2 text-xs font-medium text-foreground/70 hover:text-primary transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <div className="text-left hidden sm:block">
                    <span className="block text-sm text-foreground/50 font-mono">Previous</span>
                  </div>
                </Link>
              ) : (
                <div></div>
              )}

              {next ? (
                <Link
                  href={`/chapters/${next.slug}`}
                  className="flex items-center gap-2 text-primary text-xs font-medium transition-colors"
                >
                  <div className="text-right hidden sm:block">
                    <span className="block text-sm text-foreground/50 font-mono">Next</span>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div></div>
              )}
            </div>
          </main>

          {/* Right Sticky TOC */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-4">
            <div className="space-y-4">
              <TableOfContents />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
