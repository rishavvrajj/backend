import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TableOfContents } from "@/components/TableOfContents";
import { ChapterBackButton } from "@/components/ChapterBackButton";
import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";
import { HttpRequestDiagram } from "@/components/diagrams/HttpRequestDiagram";
import { CHAPTERS, getChapterBySlug, getAdjacentChapters } from "@/lib/chapters";
import { ChapterBody } from "@/components/chapters/ChapterBody";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";

interface ChapterPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CHAPTERS.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: ChapterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getChapterBySlug(slug);

  if (!chapter) {
    return {};
  }

  const title = `Chapter ${String(chapter.number).padStart(2, "0")}: ${chapter.title}`;
  const description = chapter.description;
  const images = [{ url: "/OG.png", width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    openGraph: { type: "article", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Top-left back button */}
          <div className="lg:col-start-1 lg:col-span-3 lg:sticky lg:top-8">
            <ChapterBackButton />
          </div>

          {/* Central Article Column - Structured & Readable */}
          <main className="lg:col-start-4 lg:col-span-6 space-y-8">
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
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part I / Foundations</span>
                    <h2 id="core-principles-of-http" className="text-3xl font-serif font-bold text-foreground">
                      Core Principles of HTTP
                    </h2>
                  </div>
                  <p>
                    HTTP (HyperText Transfer Protocol) is an application-layer protocol: Layer 7 of the OSI model, for transmitting hypermedia and, just as importantly for us, for programmatic access to APIs and machine-to-machine communication. “Application layer” means it’s the topmost layer, the one that defines the meaning of a message (this is a <code>GET</code> for <code>/users/5</code>) rather than how bytes physically move across wires. As backend engineers we live almost entirely here; the layers below (TCP segments, IP packets, Ethernet frames) are abstracted away as “a reliable pipe.” Two ideas sit at HTTP’s heart.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">YOU WORK HERE</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Application, HTTP:</strong> methods / headers / status codes / the meaning of a message (L7)</div>
                      <div><strong>TLS (optional):</strong> encryption + authentication, turns HTTP into HTTPS / sec 20</div>
                      <div><strong>Transport, TCP:</strong> the one requirement HTTP makes: reliable, ordered delivery (L4)</div>
                      <div><strong>Network / Link:</strong> IP / packets / Ethernet / the actual wire (L3-L1)</div>
                    </div>
                  </div>

                  <h3 id="1-statelessness" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Statelessness
                  </h3>
                  <p>
                    The server keeps no session memory between two requests. Every request is fully self-contained: it must carry everything the server needs to process it—auth tokens, cookies, the target resource, the method, any preferences. The moment the server finishes responding, it discards all knowledge of that request. A second request from the same client a millisecond later is treated as a brand-new, completely unrelated event. The protocol has amnesia by design.
                  </p>
                  <p className="text-sm italic text-foreground/70 border-l-2 border-primary/40 pl-4 my-3">
                    Each request is like a letter that has to re-introduce who you are, every single time; the postal service never remembers your last envelope, so every letter must restate the sender, recipient, and return address.
                  </p>

                  <h4 className="text-lg font-serif font-bold text-foreground pt-2 mb-1">Why statelessness is a deliberate feature, not a limitation</h4>
                  <p>
                    It would seem simpler for a server to “remember” you. Statelessness is chosen precisely because forgetting buys three properties that matter enormously at scale:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Simplicity:</strong> the server doesn’t allocate, track, expire, or garbage-collect per-user session state in memory. Each request is handled in isolation, so the handler logic is a pure function of its inputs. Fewer moving parts means fewer bugs.</li>
                    <li><strong>Horizontal scalability:</strong> because no server “owns” a conversation, any request can be routed to any server in a fleet. A load balancer can spray ten requests from one user across ten different machines and each handles its request correctly, because each request carries its own context. Without statelessness you’d need “sticky sessions” pinning each user to one box, which wastes capacity and breaks when that box dies.</li>
                    <li><strong>Crash resilience:</strong> if a node dies mid-flight, there is no in-memory session to reconstruct. The client simply retries, the load balancer sends it elsewhere, and nothing is lost. Stateful servers, by contrast, lose every active session when they crash.</li>
                  </ul>

                  <h3 id="2-the-client-server-model" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. The Client-Server Model
                  </h3>
                  <p>
                    Communication is always initiated by the client: a browser, a mobile app, or another backend service. The client decides what it wants, assembles a complete request (URL, method, headers, body), and sends it. The server is fundamentally passive: it hosts resources, listens, and only ever speaks in response to a request. It cannot, in classic HTTP, spontaneously push data to a client that hasn’t asked.
                  </p>

                  <h4 className="text-lg font-serif font-bold text-foreground pt-2 mb-1">The transport beneath: why TCP</h4>
                  <p>
                    HTTP doesn’t move bytes itself; it delegates that to a transport protocol. It has exactly one hard requirement of that transport: reliability. Messages must arrive intact and in order, or the transport must signal an error. TCP performs a 3-way handshake (<code>SYN</code> → <code>SYN-ACK</code> → <code>ACK</code>) before HTTP flows.
                  </p>

                  <HttpRequestDiagram />

                  <h3 id="three-properties-that-classify-every-method" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Three properties that classify every method
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Safe:</strong> the request is read-only; issuing it does not change server state (e.g., <code>GET</code>, <code>HEAD</code>).</li>
                    <li><strong>Idempotent:</strong> issuing the request once or N times leaves the server in the same final state (e.g., <code>GET</code>, <code>PUT</code>, <code>DELETE</code>).</li>
                    <li><strong>Cacheable:</strong> the response may be stored and reused to satisfy a later equivalent request (e.g., <code>GET</code>, <code>HEAD</code>).</li>
                  </ul>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Evolution</span>
                    <h2 id="the-evolution-of-http" className="text-3xl font-serif font-bold text-foreground">
                      The Evolution of HTTP
                    </h2>
                  </div>
                  <p>
                    Every HTTP version kept the same request/response semantics but reworked how the underlying connection is used, each chasing lower latency.
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>HTTP/0.9 (1991):</strong> A one-line protocol: <code>GET /page</code> and raw HTML response. No headers or status codes.</li>
                    <li><strong>HTTP/1.0 (1996):</strong> Added headers, status codes, <code>POST</code>, and content types. Opened a fresh TCP connection per request.</li>
                    <li><strong>HTTP/1.1 (1997):</strong> Persistent connections (keep-alive) by default, chunked transfer encoding, mandatory <code>Host</code> header. Dominant for 20 years.</li>
                    <li><strong>HTTP/2 (2015):</strong> Multiplexing, binary framing, header compression (HPACK), and server push.</li>
                    <li><strong>HTTP/3 (2022):</strong> Abandons TCP for QUIC over UDP, eliminating head-of-line blocking at the transport layer.</li>
                  </ul>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Messages & Anatomy</span>
                    <h2 id="anatomy-of-messages--mime-types" className="text-3xl font-serif font-bold text-foreground">
                      Anatomy of Messages & MIME Types
                    </h2>
                  </div>
                  <p>
                    All HTTP communication is two structured text messages (request and response) sharing one skeleton: a start line, headers, a single blank line, and an optional body. That blank line is the hard boundary where headers end and the body begins.
                  </p>

                  <h3 id="mime-types" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    MIME Types & Content-Type Vocabulary
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border font-mono">MIME Type</th>
                          <th className="p-2.5 border border-border">Used For</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">application/json</td>
                          <td className="p-2.5 border border-border">The default for modern APIs.</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">application/x-www-form-urlencoded</td>
                          <td className="p-2.5 border border-border">Classic HTML form posts.</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">multipart/form-data</td>
                          <td className="p-2.5 border border-border">File uploads and mixed binary fields.</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">text/html, text/plain</td>
                          <td className="p-2.5 border border-border">Web pages and plain text.</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">text/event-stream</td>
                          <td className="p-2.5 border border-border">Server-Sent Events streaming.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="note" title="Universal Ordering Rule">
                    Headers go on the wire before the status line and body. Once you write the status code or start streaming the body, any further header set is silently dropped. The invariant is: <code>set headers → write status → write body</code>.
                  </Callout>

                  <CodeBlock
                    language="python"
                    filename="main.py"
                    code={`from fastapi import FastAPI, Response, status
from pydantic import BaseModel

app = FastAPI()

class Note(BaseModel):
    title: str
    done: bool = False

@app.post("/api/v1/notes", status_code=status.HTTP_201_CREATED)
def create_note(note: Note, response: Response):
    # FastAPI parses + validates the JSON body; malformed body -> 422 automatically.
    response.headers["Content-Type"] = "application/json"
    return {"id": 42, **note.model_dump()}`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Headers & Security</span>
                    <h2 id="why-headers-exist" className="text-3xl font-serif font-bold text-foreground">
                      Why Headers Exist & Security Countermeasures
                    </h2>
                  </div>
                  <p>
                    Headers act like shipping labels on a parcel: metadata that intermediaries (proxies, CDNs, gateways) can read and act on without tearing open the payload. They provide <strong>extensibility</strong> and <strong>remote control</strong>.
                  </p>

                  <h3 id="security-headers" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Security Headers & The Attacks They Stop
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border font-mono">Header</th>
                          <th className="p-2.5 border border-border">Attack Blocked</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">Strict-Transport-Security (HSTS)</td>
                          <td className="p-2.5 border border-border">Protocol downgrade attacks (forces HTTPS).</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">Content-Security-Policy (CSP)</td>
                          <td className="p-2.5 border border-border">Cross-Site Scripting (XSS / script injection).</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">X-Frame-Options: DENY</td>
                          <td className="p-2.5 border border-border">Clickjacking (iframe embedding).</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 border border-border font-mono text-xs">X-Content-Type-Options: nosniff</td>
                          <td className="p-2.5 border border-border">MIME sniffing exploits.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <CodeBlock
                    language="python"
                    filename="security_middleware.py"
                    code={`from starlette.middleware.base import BaseHTTPMiddleware

class SecurityHeaders(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        resp = await call_next(request)
        resp.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        resp.headers["Content-Security-Policy"] = "default-src 'self'"
        resp.headers["X-Frame-Options"] = "DENY"
        resp.headers["X-Content-Type-Options"] = "nosniff"
        return resp

app.add_middleware(SecurityHeaders)`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / Methods & Semantics</span>
                    <h2 id="http-methods-the-deep-dive" className="text-3xl font-serif font-bold text-foreground">
                      HTTP Methods & Idempotency in Practice
                    </h2>
                  </div>
                  <p>
                    Methods express semantic intent. RFC 9110 defines standard verbs categorized by <strong>Safe</strong>, <strong>Idempotent</strong>, and <strong>Cacheable</strong> properties.
                  </p>

                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border font-mono">Method</th>
                          <th className="p-2.5 border border-border">Safe</th>
                          <th className="p-2.5 border border-border">Idempotent</th>
                          <th className="p-2.5 border border-border">Cacheable</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-mono">GET</td><td className="p-2.5 border border-border">Yes</td><td className="p-2.5 border border-border">Yes</td><td className="p-2.5 border border-border">Yes</td></tr>
                        <tr><td className="p-2.5 border border-border font-mono">POST</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">No</td></tr>
                        <tr><td className="p-2.5 border border-border font-mono">PUT</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">Yes</td><td className="p-2.5 border border-border">No</td></tr>
                        <tr><td className="p-2.5 border border-border font-mono">DELETE</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">Yes</td><td className="p-2.5 border border-border">No</td></tr>
                        <tr><td className="p-2.5 border border-border font-mono">PATCH</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">No</td><td className="p-2.5 border border-border">No</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <h3 id="idempotency-keys" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Idempotency Keys for POST Operations
                  </h3>
                  <p>
                    Because <code>POST</code> is non-idempotent, retrying a timed-out request risks duplicate charges or records. An <code>Idempotency-Key</code> header guarantees at-most-once execution.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="idempotency.py"
                    code={`from fastapi import Header, HTTPException

seen: dict[str, dict] = {} # Use Redis with TTL in production

@app.post("/payments", status_code=201)
def create_payment(payload: dict, idempotency_key: str = Header(...)):
    if idempotency_key in seen:
        return seen[idempotency_key] # Replay stored result
    result = charge_card(payload)
    seen[idempotency_key] = result # Persist before responding
    return result`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part III / State, Identity & CORS</span>
                    <h2 id="cookies-sessions-and-authentication" className="text-3xl font-serif font-bold text-foreground">
                      Cookies, Sessions, JWTs & CORS
                    </h2>
                  </div>
                  <p>
                    To bridge stateless HTTP, we use stateful session cookies (guarded by <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>) or stateless cryptographic JSON Web Tokens (JWTs).
                  </p>

                  <h3 id="cors-preflight" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    CORS & Preflight Mechanics
                  </h3>
                  <p>
                    Cross-Origin Resource Sharing is enforced by the browser to protect user sessions. Non-simple requests trigger an automatic <code>OPTIONS</code> preflight.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="cors.py"
                    code={`from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.example.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=86400,
)`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part IV / Responses, Caching & Concurrency</span>
                    <h2 id="status-codes-caching-and-optimistic-locking" className="text-3xl font-serif font-bold text-foreground">
                      Status Codes, Caching & Optimistic Locking
                    </h2>
                  </div>
                  <p>
                    Status codes provide standardized verdicts (2xx success, 3xx redirect, 4xx client error, 5xx server error). Caching operates via freshness (`Cache-Control: max-age`) and validation (`ETag` / `If-None-Match` → <code>304 Not Modified</code>). Optimistic locking prevents lost updates using <code>If-Match</code> headers (returning <code>412 Precondition Failed</code> on conflict).
                  </p>

                  <CodeBlock
                    language="python"
                    filename="cache_and_locks.py"
                    code={`import hashlib
from fastapi import Request, Response, Header, HTTPException

@app.get("/resource")
def get_resource(request: Request):
    body = b"hello world"
    etag = '"' + hashlib.sha256(body).hexdigest()[:16] + '"'
    if request.headers.get("if-none-match") == etag:
        return Response(status_code=304)
    return Response(content=body, status_code=200, headers={"ETag": etag, "Cache-Control": "max-age=10"})

@app.put("/doc/{id}")
def update_doc(id: int, if_match: str = Header(default="")):
    doc = db.get(id)
    if not if_match or if_match != doc.etag:
        raise HTTPException(412, "version conflict")
    doc.save()
    return Response(status_code=200, headers={"ETag": doc.etag})`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part V & VI / Data Transfer, Security & Operations</span>
                    <h2 id="streaming-websockets-tls-and-cheat-sheet" className="text-3xl font-serif font-bold text-foreground">
                      Streaming, WebSockets, TLS & Debugging Cheat-Sheet
                    </h2>
                  </div>
                  <p>
                    High-performance transfers utilize range requests (<code>206 Partial Content</code>), chunked transfers, Server-Sent Events (SSE), and WebSockets (via <code>101 Switching Protocols</code>). TLS encrypts traffic and defeats Man-in-the-Middle attacks.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="streaming.py"
                    code={`import asyncio
from fastapi.responses import StreamingResponse

@app.get("/stream")
async def stream():
    async def gen():
        for i in range(5):
            yield f"data: chunk {i}\\n\\n"
            await asyncio.sleep(1)
    return StreamingResponse(gen(), media_type="text/event-stream")`}
                  />

                  <h3 id="debugging-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Debugging Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Symptom</th>
                          <th className="p-2.5 border border-border">Check</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">CORS Error (200 in logs)</td><td className="p-2.5 border border-border">Check Origin vs Allow-Origin, OPTIONS preflight, Allow-Credentials.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Stale Data</td><td className="p-2.5 border border-border">Verify Cache-Control, ETag / If-None-Match, Vary headers.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Lost Updates</td><td className="p-2.5 border border-border">Enforce optimistic locking with If-Match and ETag.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Duplicate Records</td><td className="p-2.5 border border-border">Require Idempotency-Key on POST requests.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">502 / 503 / 504</td><td className="p-2.5 border border-border">Infrastructure/proxy issue (upstream unreachable or slow).</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Production Summary">
                    Internalize the HTTP loop: establish a persistent, TLS-encrypted connection through a reverse proxy, send a self-contained request with semantic methods and headers, and return a robust status-coded response.
                  </Callout>
                </>
              ) : chapter.number === 2 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 02 / Foundations</span>
                    <h2 id="what-routing-is" className="text-3xl font-serif font-bold text-foreground">
                      Routing: The Where of Every Request
                    </h2>
                  </div>
                  <p>
                    HTTP methods describe the <strong>what</strong> of a request—your intent. Routing describes the <strong>where</strong>: which resource on the server your intent is aimed at. This manual covers routing end to end: static and dynamic routes, path and query parameters, nesting, versioning, catch-alls, and a worked object-oriented router implementation.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">CORE ROUTING DEFINITIONS</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Intent / Action:</strong> what the request wants to do (HTTP method: GET, POST, etc.)</div>
                      <div><strong>Resource:</strong> the "thing" acted on (noun like <code>books</code> or <code>users</code>)</div>
                      <div><strong>Route Path:</strong> the address saying where on the server (e.g. <code>/api/books</code>)</div>
                      <div><strong>Handler:</strong> the set of instructions run when a route matches</div>
                    </div>
                  </div>

                  <h3 id="method-path-handler" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Method + Path → Handler (The Unique Key)
                  </h3>
                  <p>
                    The server takes the method and route and treats them together as a unique key that maps to one handler. For example, <code>GET /api/books</code> fetches books while <code>POST /api/books</code> creates one. Same path + different method = different destination.
                  </p>

                  <h3 id="static-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Static Routes
                  </h3>
                  <p>
                    A <strong>static route</strong> is a fixed path string with no variable parameters (e.g., <code>/api/books</code>). Matching a static route is a direct literal string comparison.
                  </p>

                  <h3 id="dynamic-routes-path-parameters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Dynamic Routes & Path Parameters
                  </h3>
                  <p>
                    A <strong>dynamic route</strong> uses the colon convention (<code>:id</code>) to capture variable segments within the path (e.g., <code>/api/users/:id</code>). Everything in a path arrives as a string, which the handler casts as needed.
                  </p>

                  <h3 id="query-parameters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Query Parameters & Pagination
                  </h3>
                  <p>
                    Query parameters (attached after <code>?</code> and joined by <code>&</code>) provide metadata for filtering, sorting, and pagination (e.g., <code>/api/books?page=2&limit=20</code>). Since <code>GET</code> requests carry no body by convention, query parameters are how they ship extra configuration instructions.
                  </p>

                  <div className="my-4 p-4 rounded-xl bg-card border border-border shadow-sm text-sm space-y-2">
                    <div className="font-semibold text-primary">Path vs Query Parameters Rule of Thumb</div>
                    <ul className="list-disc pl-5 space-y-1 text-foreground/80">
                      <li><strong>Path Parameter:</strong> Identifies <em>which</em> resource (part of the route, semantic). E.g., user ID <code>123</code>.</li>
                      <li><strong>Query Parameter:</strong> Shapes <em>how</em> it is returned (metadata, after query mark). E.g., sorting, filtering, pagination.</li>
                    </ul>
                  </div>

                  <h3 id="nested-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. Nested Routes & Semantic Hierarchy
                  </h3>
                  <p>
                    REST-style APIs nest resources to express ownership and relationships: <code>/api/users/123/posts/456</code> moves from the users collection, to user 123, to their posts collection, to post 456. Each level narrows the meaning and maps to its own handler.
                  </p>

                  <h3 id="routing-lifecycle" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    6. The Routing Lifecycle
                  </h3>
                  <p>
                    A request travels through six beats: <strong>Arrive</strong> → <strong>Read</strong> (split path/query) → <strong>Match</strong> (method + route key) → <strong>Extract</strong> (parameters) → <strong>Handler</strong> (business logic / DB) → <strong>Respond</strong>.
                  </p>

                  <h3 id="versioning-deprecation-and-catch-alls" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    7. Versioning, Deprecation & Catch-All Routes
                  </h3>
                  <p>
                    API evolution is handled via route versioning (<code>/api/v1/products</code> vs <code>/api/v2/products</code>) alongside deprecation migration windows. A catch-all route (<code>/*</code>) registered at the very end catches unmatched paths to return a clean <code>404 Not Found</code> response instead of a null response.
                  </p>

                  <h3 id="building-a-router" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    8. Building a Router (Worked Python Implementation)
                  </h3>
                  <p>
                    Below is a clean object-oriented router demonstrating abstraction, inheritance, polymorphism, and encapsulation across request dispatching and parameter extraction:
                  </p>

                  <CodeBlock
                    language="python"
                    filename="router.py"
                    code={`from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from urllib.parse import urlsplit, parse_qs

# ABSTRACTION: Handler is an Abstract Base Class. @abstractmethod
# forces every subclass to define handle(). You cannot create a
# Handler directly, it is a pure contract.
class Handler(ABC):
    @abstractmethod
    def handle(self, req: "Request") -> "Response": ...

@dataclass
class Request:
    method: str
    path: str
    params: dict = field(default_factory=dict)  # path params (:id)
    query: dict = field(default_factory=dict)   # query params (?page=2)

@dataclass
class Response:
    status: int
    body: str

# INHERITANCE: BaseHandler is a concrete parent holding shared
# behaviour (logging). Subclasses inherit and reuse _log().
class BaseHandler(Handler):
    def __init__(self, name): self._name = name
    def _log(self, req): print(f"[{self._name}] {req.method} {req.path}")

# POLYMORPHISM: each subclass OVERRIDES handle() differently, yet
# the router calls them all identically, handler.handle(req).
class GetUser(BaseHandler):
    def handle(self, req):
        self._log(req)
        return Response(200, f"user id = {req.params['id']}")

class ListBooks(BaseHandler):
    def handle(self, req):
        self._log(req)
        page = req.query.get("page", ["1"])[0]
        return Response(200, f"books page {page}")

# ENCAPSULATION: self.__routes is name-mangled to _Router__routes,
# so it is effectively private. The public surface is register()
# and dispatch(); the table stays hidden.
class Router:
    def __init__(self):
        self.__routes: dict[tuple[str, str], Handler] = {}

    def register(self, method, pattern, handler):
        self.__routes[(method, pattern)] = handler

    def dispatch(self, method, url):
        parts = urlsplit(url)
        query = parse_qs(parts.query)
        for (m, pattern), handler in self.__routes.items():
            params = self.__match(pattern, parts.path)
            if m == method and params is not None:
                return handler.handle(Request(method, parts.path, params, query))
        return Response(404, "route not found")

    @staticmethod
    def __match(pattern, path):
        p = pattern.strip("/").split("/")
        q = path.strip("/").split("/")
        if len(p) != len(q): return None
        params = {}
        for seg, val in zip(p, q):
            if seg.startswith(":"):
                params[seg[1:]] = val
            elif seg != val:
                return None
        return params

if __name__ == "__main__":
    r = Router()
    r.register("GET", "/api/users/:id", GetUser("users"))
    r.register("GET", "/api/books", ListBooks("books"))
    print(r.dispatch("GET", "/api/users/123").body)   # user id = 123
    print(r.dispatch("GET", "/api/books?page=2").body) # books page 2`}
                  />

                  <h3 id="routing-glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Routing Glossary
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Term</th>
                          <th className="p-2.5 border border-border">Meaning</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Routing</td><td className="p-2.5 border border-border">Mapping a URL path (+ HTTP method) to a server-side handler / logic.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Intent / Action</td><td className="p-2.5 border border-border">What the request wants to do, fetch, add, update, delete (the HTTP method).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Route Path</td><td className="p-2.5 border border-border">The address part saying where on the server, e.g. <code>/api/books</code>.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Handler</td><td className="p-2.5 border border-border">The instructions that run when a route matches; runs the business logic.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Static Route</td><td className="p-2.5 border border-border">Fixed, constant path with no variable parameters.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Dynamic Route</td><td className="p-2.5 border border-border">Route with a variable parameter in the path (e.g. <code>:id</code>).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Query Parameter</td><td className="p-2.5 border border-border">A key=value pair after <code>?</code>; metadata for filter/sort/paginate/search.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Nested Route</td><td className="p-2.5 border border-border">Hierarchy of segments expressing ownership (e.g. <code>/users/123/posts/456</code>).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Versioning</td><td className="p-2.5 border border-border">Putting <code>/v1/</code>, <code>/v2/</code> in the route to evolve an API safely.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Catch-all Route</td><td className="p-2.5 border border-border">Last-resort <code>/*</code> route returning a friendly "route not found".</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Routing Summary">
                    A request bundles a method (the what) and a route (the where). The server joins them into a unique key, matches static routes first, dynamic next, catch-all last, extracts path and query params, and dispatches to the matched handler.
                  </Callout>
                </>
              ) : chapter.number === 3 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 03 / Foundations</span>
                    <h2 id="serialization-the-shared-language-of-machines" className="text-3xl font-serif font-bold text-foreground">
                      Serialization: The Shared Language of Machines
                    </h2>
                  </div>
                  <p>
                    A JavaScript client and a Rust/Go server have nothing in common at the level of data types. Serialization is how they talk anyway: both convert their native data to and from one agreed format for the trip across the network. This manual covers the language barrier, the common standard, text vs binary formats, JSON in depth, the OSI mental model, the end-to-end workflow, and an object-oriented Python implementation.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">CORE SERIALIZATION DEFINITIONS</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Serialization:</strong> converting native data (object/struct) into a common standard format</div>
                      <div><strong>Deserialization:</strong> parsing the common format back into native data types</div>
                      <div><strong>Language-Agnostic:</strong> works regardless of which programming language each side uses</div>
                      <div><strong>Domain-Agnostic:</strong> works regardless of the environment / technology stack</div>
                    </div>
                  </div>

                  <h3 id="the-language-barrier" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. The Language Barrier
                  </h3>
                  <p>
                    A JavaScript frontend (loose, dynamic types) communicating with a Rust or Go backend (strict, compiled types) cannot natively understand each other's in-memory data structures. They need a universal language for the trip across the network.
                  </p>

                  <h3 id="serialize--deserialize" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Serialize & Deserialize
                  </h3>
                  <p>
                    <strong>Serialization</strong> converts native objects or structs into a common format (like JSON text) before transmission. <strong>Deserialization</strong> takes that format on the receiving end and parses it back into the target machine's native data structures.
                  </p>

                  <h3 id="agreeing-on-a-common-standard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Agreeing on a Common Standard
                  </h3>
                  <p>
                    A format/standard is simply an agreed set of rules describing how data must be written. With both sides promising to send and receive data shaped like the agreed standard, cross-language communication becomes seamless.
                  </p>

                  <h3 id="text-based-vs-binary-formats" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Text-Based vs Binary Formats
                  </h3>
                  <p>
                    Serialization standards fall into two primary families:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Text-Based Formats:</strong> Human-readable (JSON, YAML, XML). You can open the payload and read it directly.</li>
                    <li><strong>Binary Formats:</strong> Compiled into raw binary for compact, highly efficient transmission (Protocol Buffers, Avro). Not meant to be read by eye.</li>
                  </ul>

                  <h3 id="json-the-industry-standard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. JSON: The Industry Standard
                  </h3>
                  <p>
                    For traditional HTTP REST APIs, <strong>JSON</strong> (JavaScript Object Notation) is the default choice (~80% of communication). It is human-readable and maps cleanly onto fundamental data types across all programming languages.
                  </p>

                  <h3 id="json-syntax-rules" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    6. JSON Syntax Rules
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li>Starts with <code>{`{`}</code> and ends with <code>{`}`}</code>.</li>
                    <li>Keys must be strings wrapped in <strong>double quotes</strong> (e.g. <code>"name":</code>).</li>
                    <li>Values are limited to fundamental types: string, number, boolean, array, or another nested object.</li>
                    <li>Nested objects follow the exact same rules recursively.</li>
                  </ul>

                  <h3 id="the-osi-mental-model" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    7. The OSI Mental Model
                  </h3>
                  <p>
                    As a backend engineer, you live almost entirely at the <strong>application layer</strong> (handling JSON). Below your code, the network stack transforms JSON into data frames, IP packets, and finally physical bits (0s and 1s) sent as electrical or optical signals across the wire, before reassembling it back into identical JSON on the receiving end.
                  </p>

                  <h3 id="the-end-to-end-workflow" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    8. The End-to-End Workflow
                  </h3>
                  <p>
                    The complete round-trip involves four conversions per request/response cycle: Client gathers input → serializes to JSON → transmits over network → Server deserializes JSON to native struct → executes business logic → serializes response to JSON → transmits back → Client deserializes JSON to update UI.
                  </p>

                  <h3 id="serialization-in-code" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    9. Serialization in Code (Worked Python Implementation)
                  </h3>
                  <p>
                    Below is a clean object-oriented Python implementation demonstrating Abstraction (Abstract Base Class contract), Inheritance, Polymorphism, and Encapsulation (keeping secrets like passwords off the wire):
                  </p>

                  <CodeBlock
                    language="python"
                    filename="serialize.py"
                    code={`import json
from abc import ABC, abstractmethod
from dataclasses import dataclass, asdict, field

# ABSTRACTION: Serializer is an Abstract Base Class. The
# @abstractmethod forces subclasses to implement both directions.
class Serializer(ABC):
    @abstractmethod
    def serialize(self, obj) -> str: ...
    @abstractmethod
    def deserialize(self, data: str): ...

# INHERITANCE + POLYMORPHISM: JSONSerializer IS-A Serializer and
# overrides both methods.
class JSONSerializer(Serializer):
    def serialize(self, obj) -> str:
        return json.dumps(obj)
    def deserialize(self, data: str):
        return json.loads(data)

@dataclass
class BaseModel:
    id: int = 0

@dataclass
class Address:
    country: str
    phone: int

# ENCAPSULATION: __password is private, and to_dict() keeps
# the secret out of the serialized output.
@dataclass
class User(BaseModel):
    name: str = ""
    active: bool = True
    address: Address | None = None
    __password: str = ""

    def to_dict(self) -> dict:
        d = asdict(self)
        d.pop("_User__password", None)
        return d

if __name__ == "__main__":
    codec: Serializer = JSONSerializer()
    user = User(id=1, name="Ada", address=Address("India", 123456))

    payload = codec.serialize(user.to_dict())
    print(payload)
    # {"id": 1, "name": "Ada", "active": true, "address": {"country": "India", "phone": 123456}}

    incoming = '{"name": "Lin", "address": {"country": "IN", "phone": 42}}'
    data = codec.deserialize(incoming)
    print(data["name"], data["address"]["country"])  # Lin IN`}
                  />

                  <h3 id="serialization-glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Serialization Glossary
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Term</th>
                          <th className="p-2.5 border border-border">Meaning</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Serialization</td><td className="p-2.5 border border-border">Converting native data (object/struct) into a common standard format to send or store.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Deserialization</td><td className="p-2.5 border border-border">The reverse, parsing the common format back into native data types.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Language-Agnostic</td><td className="p-2.5 border border-border">Works regardless of which programming language each side uses.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Domain-Agnostic</td><td className="p-2.5 border border-border">Works regardless of the environment / technology stack on each side.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Text-Based Format</td><td className="p-2.5 border border-border">Human-readable serialization (JSON, YAML, XML).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Binary Format</td><td className="p-2.5 border border-border">Compact, efficient, non-readable serialization (Protobuf, Avro).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">JSON</td><td className="p-2.5 border border-border">JavaScript Object Notation; the ~80% choice for HTTP REST.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Application Layer</td><td className="p-2.5 border border-border">The top OSI layer where backend engineers work with JSON.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Serialization Summary">
                    Two machines with incompatible native data types agree on a common format (JSON). Each serializes its data into that format before sending and deserializes it back after receiving, making communication language- and domain-agnostic.
                  </Callout>
                </>
              ) : chapter.number === 4 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 04 / Foundations & Security</span>
                    <h2 id="authentication-and-authorization" className="text-3xl font-serif font-bold text-foreground">
                      Authentication & Authorization: Who Are You & What Can You Do?
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of the two ideas every backend touches every single day: authentication (who are you?) and authorization (what can you do?). From wax seals and shared secrets to sessions, JWTs, cookies, OAuth 2.0, OpenID Connect, and RBAC.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">CORE AUTH DEFINITIONS</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Authentication (AuthN):</strong> assigns an identity to a subject; answers "who are you?"</div>
                      <div><strong>Authorization (AuthZ):</strong> checks permissions and capabilities; answers "what can you do?"</div>
                    </div>
                  </div>

                  <h3 id="two-sentence-summary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. The Two-Sentence Summary
                  </h3>
                  <p>
                    Authentication establishes identity first (login, signup, credentials verification); authorization decides what that established identity is allowed to do second (roles, scopes, permissions). Identity precedes permission.
                  </p>

                  <h3 id="history-of-authentication" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. A History of Authentication
                  </h3>
                  <p>
                    Authentication evolved across eras:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Pre-industrial:</strong> Intrinsic trust and personal recognition (village elders, handshakes).</li>
                    <li><strong>Medieval Period:</strong> Wax seals ("something you have") as early authentication tokens.</li>
                    <li><strong>Industrial Revolution:</strong> Telegraph passphrases and shared secrets ("something you know").</li>
                    <li><strong>Mainframes (1961):</strong> CTSS multi-user passwords stored in plaintext, triggering the genesis of password hashing.</li>
                    <li><strong>1970s:</strong> Asymmetric cryptography (Diffie-Hellman) and PKI.</li>
                    <li><strong>1990s:</strong> Multi-Factor Authentication (knowledge, possession, inherence) and biometrics.</li>
                    <li><strong>21st Century:</strong> Cloud architectures, OAuth, JWTs, and passwordless WebAuthn.</li>
                  </ul>

                  <h3 id="three-core-components" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. The Three Core Components
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Session:</strong> Temporary server-side context giving stateful memory to HTTP.</li>
                    <li><strong>JWT (JSON Web Token):</strong> Self-contained, signed token carrying claims without stored state.</li>
                    <li><strong>Cookie:</strong> Server-set browser-side storage automatically attached to subsequent requests.</li>
                  </ul>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / Building Blocks</span>
                    <h2 id="sessions-jwts-and-cookies" className="text-3xl font-serif font-bold text-foreground">
                      Sessions, JWTs, Cookies & Secure Password Storage
                    </h2>
                  </div>
                  <p>
                    HTTP is stateless by design. To maintain continuity, we use stateful server sessions (backed by Redis or DBs) or stateless cryptographically signed JSON Web Tokens. Passwords must never be stored in plaintext; instead, use memory-hard password-hashing functions like <strong>Argon2id</strong> with per-password salts and site-wide peppers.
                  </p>

                  <h3 id="json-web-tokens" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    JSON Web Tokens (JWT) Anatomy
                  </h3>
                  <p>
                    A JWT consists of three Base64URL-encoded parts joined by dots: <code>header.payload.signature</code>. The signature guarantees tamper-resistance, while claims in the payload carry user identity and roles.
                  </p>

                  <h3 id="cookies-and-csrf" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Cookies & CSRF Defense
                  </h3>
                  <p>
                    Cookies provide automatic request attachment. To prevent Cross-Site Request Forgery (CSRF) and token theft, cookies must be configured with <code>HttpOnly</code>, <code>Secure</code>, and strict <code>SameSite</code> attributes.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="auth_session.py"
                    code={`import json, secrets
import bcrypt
import redis
from flask import Flask, request, make_response

app = Flask(__name__)
rdb = redis.Redis(host="localhost", port=6379)
TTL = 15 * 60  # 15 minutes

def hash_password(pw: str) -> bytes:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt())

def check_password(hash_: bytes, pw: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hash_)

@app.post("/login")
def login():
    body = request.get_json()
    user = {"id": "u_42", "role": "admin"}
    sid = secrets.token_hex(32)

    rdb.setex(f"sess:{sid}", TTL, json.dumps(user))
    resp = make_response({"ok": True})
    resp.set_cookie(
        "sid", sid,
        httponly=True,
        secure=True,
        samesite="Lax",
        max_age=TTL,
        path="/",
    )
    return resp`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part III & IV / OAuth, OIDC & API Keys</span>
                    <h2 id="oauth-oidc-and-api-keys" className="text-3xl font-serif font-bold text-foreground">
                      OAuth 2.0, OpenID Connect & Machine-to-Machine API Keys
                    </h2>
                  </div>
                  <p>
                    API keys provide secure machine-to-machine authentication without UI login forms. For delegated third-party access, <strong>OAuth 2.0</strong> uses scoped bearer tokens (with PKCE for public clients), while <strong>OpenID Connect (OIDC)</strong> adds standardized identity tokens (JWTs) on top of OAuth to power "Sign in with..." flows.
                  </p>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part V / Authorization & Hardening</span>
                    <h2 id="rbac-abac-and-hardening" className="text-3xl font-serif font-bold text-foreground">
                      RBAC, ABAC, Error Hygiene & Timing Attack Defenses
                    </h2>
                  </div>
                  <p>
                    Authorization ensures authenticated identities only access permitted resources using models like Role-Based Access Control (RBAC) or Attribute-Based Access Control (ABAC). Security hardening requires generic authentication error messages (preventing user enumeration) and constant-time comparison with equalized response delays to defeat timing attacks.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="rbac_middleware.py"
                    code={`from functools import wraps
from flask import g, jsonify

def require_role(*roles):
    allowed = set(roles)
    def deco(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            if g.user.get("role") not in allowed:
                return jsonify(error="forbidden"), 403
            return view(*args, **kwargs)
        return wrapper
    return deco

@app.get("/admin/deadzone")
@require_role("admin")
def dead_zone():
    return jsonify(notes=[])`}
                  />

                  <h3 id="auth-debug-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Authentication & Authorization Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Authentication</td><td className="p-2.5 border border-border">Answers "who are you?"; assigns identity in a context.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Authorization</td><td className="p-2.5 border border-border">Answers "what can you do?"; checks permissions.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Password Hashing</td><td className="p-2.5 border border-border">Use slow, memory-hard KDFs (Argon2id, bcrypt) with salts & peppers.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Stateful vs Stateless</td><td className="p-2.5 border border-border">Sessions need a backend store; JWTs are self-contained and signed.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">OAuth 2.0 / OIDC</td><td className="p-2.5 border border-border">Delegated scoped authorization + ID tokens for federated login.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">RBAC</td><td className="p-2.5 border border-border">Roles map to permissions over resources; returns 403 on failure.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Timing Attack Defense</td><td className="p-2.5 border border-border">Constant-time hash comparison + equalized response latency.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Auth Summary">
                    Authenticate identity first, authorize capabilities second. Store password hashes with Argon2id, secure cookies with HttpOnly and SameSite, and protect endpoints with RBAC and generic error messaging.
                  </Callout>
                </>
              ) : chapter.number === 5 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 05 / Foundations</span>
                    <h2 id="validations-and-transformations" className="text-3xl font-serif font-bold text-foreground">
                      Validations & Transformations: The Front Door of Every API
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of the gate every piece of client data passes through before any business logic runs. Why validation exists, where it lives in the three-layer stack, how the 500 vs 400 error story plays out, the four flavors of validation, transformations (casting and normalization), and why frontend validation can never replace backend security.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">CORE VALIDATION GOALS</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Data Integrity:</strong> incoming data matches expected types, ranges, and formats</div>
                      <div><strong>Security:</strong> untrusted input never drives the system into unhandled states</div>
                    </div>
                  </div>

                  <h3 id="what-they-are-why-they-exist" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What They Are & Why They Exist
                  </h3>
                  <p>
                    Validation answers <em>"is this data in the exact format my API expects?"</em> Transformation answers <em>"how do I reshape this data into the format my service layer wants?"</em> They run together at the front door before anything important happens.
                  </p>

                  <h3 id="where-it-lives-three-layers" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Where It Lives: The Three Layers
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Repository Layer:</strong> Deals exclusively with database queries, inserts, and persistence.</li>
                    <li><strong>Service Layer:</strong> Owns the core business logic, orchestrating calls and side effects.</li>
                    <li><strong>Controller Layer:</strong> The HTTP entry point. Owns status codes, response shapes, and crucially, <strong>validations and transformations</strong>.</li>
                  </ul>

                  <h3 id="the-500-vs-400-story" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Why It Is Critical: The 500 vs 400 Story
                  </h3>
                  <p>
                    Without validation, sending invalid input (e.g. sending a number where text is expected) sails down to the database, causing a DB type mismatch that results in an unhelpful <strong>500 Internal Server Error</strong>. With validation at the gate, the server catches the error instantly and returns an actionable <strong>400 Bad Request</strong> before ever waking the database.
                  </p>

                  <h3 id="inside-the-pipeline-step-by-step" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Inside the Pipeline: Step by Step
                  </h3>
                  <p>
                    A robust validation pipeline processes fields in strict layers:
                  </p>
                  <ol className="list-decimal pl-6 space-y-2 text-foreground/85">
                    <li><strong>Existence check:</strong> Does the field exist? If not → <em>"field is required"</em> (400).</li>
                    <li><strong>Type check:</strong> Is it the correct primitive type (string, number, boolean, array)? If not → <em>"expected string"</em> (400).</li>
                    <li><strong>Constraint check:</strong> Does it satisfy numerical ranges or string lengths? If not → <em>"length must be 5-100"</em> (400).</li>
                  </ol>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / The Four Flavors</span>
                    <h2 id="the-four-types-of-validation" className="text-3xl font-serif font-bold text-foreground">
                      The Four Flavors of Validation
                    </h2>
                  </div>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Type Validation:</strong> Ensures primitive types and recursive container elements match (e.g., list of strings).</li>
                    <li><strong>Syntactic Validation:</strong> Ensures correct structural patterns (e.g., email format, phone regex, ISO date <code>YYYY-MM-DD</code>).</li>
                    <li><strong>Semantic Validation:</strong> Enforces real-world domain logic (e.g., date of birth cannot be in the future, age $\le 120$).</li>
                    <li><strong>Complex / Dependent Validation:</strong> Cross-field rules where one field's validity depends on another (e.g., password confirmation matches password, <code>partner</code> required when <code>married=true</code>).</li>
                  </ul>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part III / Transformation & Pipelines</span>
                    <h2 id="transformation-casting-and-normalization" className="text-3xl font-serif font-bold text-foreground">
                      Transformation as Casting & Normalization
                    </h2>
                  </div>
                  <p>
                    Query parameters always arrive as strings by default (e.g., <code>?page=2</code> arrives as <code>"page": "2"</code>). <strong>Transformation as casting</strong> forces strings into real integers before numeric validation runs. <strong>Transformation as normalization</strong> cleans up data after validation (e.g., lowercasing emails, stripping whitespace, adding country code prefixes to phone numbers).
                  </p>

                  <CodeBlock
                    language="python"
                    filename="validation_pipeline.py"
                    code={`from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator, ValidationError

app = FastAPI()

class CreateBook(BaseModel):
    name: str = Field(min_length=5, max_length=100)

    @field_validator("name")
    @classmethod
    def trim_and_normalize(cls, v: str) -> str:
        return v.strip().title()

@app.post("/api/books", status_code=201)
def create_book_endpoint(body: CreateBook):
    # Pydantic validates + normalizes automatically at the gate
    return {"status": "success", "book": body.name}`}
                  />

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part IV / The Golden Rule</span>
                    <h2 id="frontend-vs-backend-validation" className="text-3xl font-serif font-bold text-foreground">
                      Frontend UX vs. Backend Security
                    </h2>
                  </div>
                  <p>
                    Frontend validation is for <strong>user experience</strong> (instant feedback as the user types). Backend validation is for <strong>security and data integrity</strong>. Because APIs can be called directly via Postman, curl, or mobile apps without any frontend, backend validation is mandatory and can never be skippable.
                  </p>

                  <h3 id="validation-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Validation & Transformation Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Controller Layer</td><td className="p-2.5 border border-border">Front door where HTTP handling and validation live.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">500 vs 400</td><td className="p-2.5 border border-border">Validation catches bad input early, returning actionable 400 instead of DB 500.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Type Validation</td><td className="p-2.5 border border-border">Ensures correct primitives and collection element types.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Syntactic Validation</td><td className="p-2.5 border border-border">Enforces structural formatting (emails, phone regex, ISO dates).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Semantic Validation</td><td className="p-2.5 border border-border">Enforces real-world domain logic (DOB $\le$ today, age $\le 120$).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Complex Validation</td><td className="p-2.5 border border-border">Cross-field rules (password matching, conditional requirements).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Casting & Normalization</td><td className="p-2.5 border border-border">Transforms string query params into numbers and normalizes text casing.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Golden Rule</td><td className="p-2.5 border border-border">Frontend for UX; backend for security. Always implement both.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Validation Summary">
                    Validations and transformations sit at the controller entry point. They reject malformed data with clean 400 responses, enforce type, syntactic, semantic, and complex rules, cast and normalize payloads, and guarantee backend security regardless of client behavior.
                  </Callout>
                </>
              ) : chapter.number === 6 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 06 / Architecture</span>
                    <h2 id="handlers-services-and-repositories" className="text-3xl font-serif font-bold text-foreground">
                      Handlers, Services & Repositories: The Internal Server Lifecycle
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of how a single HTTP request travels inside your server—through routing, the three architectural layers, the middleware onion chain, and the request context that ties it all together.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE THREE ARCHITECTURAL LAYERS</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>Controller:</strong> HTTP entry point, status codes, request extraction & validation</div>
                      <div><strong>Service:</strong> Pure business logic, orchestration, no HTTP awareness</div>
                      <div><strong>Repository:</strong> Database queries, persistence, single responsibility data access</div>
                    </div>
                  </div>

                  <h3 id="client-and-server" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Client & Server
                  </h3>
                  <p>
                    Everything begins with a client sending an HTTP request and a server returning a response. While network transport was covered in Chapter 01, this chapter traces the precise sequence of events <em>inside</em> the server between arrival and response.
                  </p>

                  <h3 id="entry-point-and-routing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Entry Point & Routing
                  </h3>
                  <p>
                    The operating system forwards incoming packets to the port your server listens on (e.g. <code>:3000</code>). The routing algorithm inspects the method and path, mapping it to a predefined <strong>handler</strong> (or controller) function.
                  </p>

                  <h3 id="why-three-layers" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Why Three Layers?
                  </h3>
                  <p>
                    Separating concerns into handlers, services, and repositories prevents HTTP handling logic from bleeding into SQL queries and business rules, ensuring scalability, maintainability, and testability as the codebase grows.
                  </p>

                  <h3 id="controller-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. The Controller / Handler Layer
                  </h3>
                  <p>
                    The handler receives request and response objects from the runtime, executing a precise workflow: <strong>Data Extraction</strong> → <strong>Binding (Deserialization)</strong> → <strong>Validation</strong> → <strong>Transformation</strong> → <strong>Delegation</strong> (calling the service layer) → <strong>Sending the Response</strong>.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="controller.py"
                    code={`from dataclasses import dataclass
from flask import request, jsonify

@dataclass
class CreateBookRequest:
    title: str
    author: str

def create_book_handler():
    # Extract body and deserialize into native structure
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "invalid request body"}), 400
    req = CreateBookRequest(**payload)
    return jsonify({"status": "received", "title": req.title}), 201`}
                  />

                  <h3 id="service-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. The Service Layer
                  </h3>
                  <p>
                    <strong>The Golden Rule of Services:</strong> The service layer should know absolutely nothing about HTTP (no request/response objects, no status codes, no validation concerns). It executes pure business logic and orchestrates repository calls.
                  </p>

                  <h3 id="repository-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    6. The Repository Layer
                  </h3>
                  <p>
                    The repository layer has a single responsibility: talking to the database. It receives data from the service, constructs SQL queries, executes them, and returns raw results back up.
                  </p>

                  <hr className="my-8 border-border" />

                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / Middlewares & Context</span>
                    <h2 id="middlewares-and-request-context" className="text-3xl font-serif font-bold text-foreground">
                      Middlewares, the Next() Function & Request Context
                    </h2>
                  </div>
                  <p>
                    Middlewares occupy the boundaries between execution contexts, executing common operations like CORS, authentication, logging, and rate-limiting before the request reaches the handler.
                  </p>

                  <h3 id="the-next-function" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    The next() Function & Short-Circuiting
                  </h3>
                  <p>
                    Calling <code>next()</code> passes execution to the next middleware or handler in the chain. Omitting <code>next()</code> and returning a response immediately <strong>short-circuits</strong> the request (e.g., stopping unauthorized requests at the auth middleware).
                  </p>

                  <h3 id="request-context" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Request Context
                  </h3>
                  <p>
                    A per-request key-value store scoped to a single HTTP transaction. It allows upstream middlewares (like authentication) to securely stash verified data—such as <code>user_id</code> and <code>role</code>—so downstream handlers and services can read trusted identity without relying on client-supplied payloads.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="middleware.py"
                    code={`import uuid

def request_id_middleware(next_handler):
    def wrapper(request):
        rid = str(uuid.uuid4())
        request.context["request_id"] = rid
        print(f"[{rid}] {request.method} {request.path}")
        resp = next_handler(request)
        resp.headers["X-Request-ID"] = rid
        return resp
    return wrapper`}
                  />

                  <h3 id="architecture-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Architecture Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Controller / Handler</td><td className="p-2.5 border border-border">Handles HTTP transport, status codes, deserialization, and validation.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Service Layer</td><td className="p-2.5 border border-border">Pure business logic & orchestration; completely HTTP-agnostic.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Repository Layer</td><td className="p-2.5 border border-border">Database queries and data persistence; single responsibility.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Middleware Chain</td><td className="p-2.5 border border-border">Sequential execution boundaries (CORS, Auth, Logging, Error handling).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Request Context</td><td className="p-2.5 border border-border">Per-request state storing verified identity, trace IDs, and deadlines.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Architecture Summary">
                    Clean backend architecture separates HTTP transport (Controllers), business rules (Services), and database queries (Repositories). Middlewares compose cross-cutting concerns into a sequential onion chain, while per-request contexts securely propagate identity and trace IDs.
                  </Callout>
                </>
              ) : chapter.number === 7 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 07 / API Design</span>
                    <h2 id="api-design-rest" className="text-3xl font-serif font-bold text-foreground">
                      API Design (REST): Resources, Methods, Versioning & Error Contracts
                    </h2>
                  </div>
                  <p>
                    REST isn't a technology you install; it's a set of agreements that let millions of clients and servers interoperate without coordination. This chapter takes REST apart, rebuilds it from Roy Fielding's architectural constraints, and turns every fuzzy design question into a concrete rule.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">REPRESENTATIONAL STATE TRANSFER</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>Representational:</strong> resources can be formatted as JSON, HTML, or XML</div>
                      <div><strong>State:</strong> the current condition/attributes of a resource on the server</div>
                      <div><strong>Transfer:</strong> moving representations back and forth over HTTP methods</div>
                    </div>
                  </div>

                  <h3 id="what-rest-actually-is" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What REST Actually Is
                  </h3>
                  <p>
                    Coined by Roy Fielding in his 2000 PhD dissertation, REST defines constraints to keep web architectures scalable. The two most vital constraints in practice are <strong>Statelessness</strong> (each request carries all necessary context; servers hold no session memory) and <strong>Layered System</strong> (enabling CDNs, load balancers, and reverse proxies).
                  </p>

                  <h3 id="anatomy-of-a-route" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Anatomy of a Route & Resource Naming
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Always plural nouns:</strong> Resources are collections (e.g. <code>/books</code>, <code>/books/123</code>), never singular and never verbs.</li>
                    <li><strong>No spaces or underscores:</strong> Use lowercase URL slugs with hyphens (e.g. <code>/books/harry-potter</code>).</li>
                    <li><strong>Slashes mean hierarchy:</strong> Express ownership relationships (e.g. <code>/organizations/123/projects</code>).</li>
                  </ul>

                  <h3 id="methods-and-idempotency" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Methods & Idempotency
                  </h3>
                  <p>
                    Methods express intent and define retry safety. An operation is <strong>idempotent</strong> if executing it multiple times leaves the server in the same final state.
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>GET:</strong> Safe, idempotent, cacheable read.</li>
                    <li><strong>POST:</strong> Non-idempotent create or custom action (requires idempotency keys for safe retries).</li>
                    <li><strong>PUT:</strong> Idempotent full replacement (warning: missing fields are wiped).</li>
                    <li><strong>PATCH:</strong> Partial update (preferred for SPAs; guards against lost updates with <code>If-Match</code> and <code>ETag</code>).</li>
                    <li><strong>DELETE:</strong> Idempotent removal (returns <code>204 No Content</code>).</li>
                  </ul>

                  <CodeBlock
                    language="python"
                    filename="rest_router.py"
                    code={`from fastapi import FastAPI, HTTPException, Header, Response
import json

app = FastAPI()

@app.patch("/v1/organizations/{id}")
def update_organization(id: str, body: dict, if_match: str | None = Header(None)):
    org = store.get(id)
    if org is None:
        raise HTTPException(404, "organization not found")
    # Optimistic concurrency guard against lost updates
    if if_match is not None and if_match != org["etag"]:
        raise HTTPException(412, "resource changed; re-fetch and retry")
    updated = store.patch(id, body)
    return Response(
        content=json.dumps(updated),
        media_type="application/json",
        headers={"ETag": updated["etag"]},
    )`}
                  />

                  <h3 id="list-apis-page-sort-filter" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. List APIs: Page, Sort & Filter
                  </h3>
                  <p>
                    Never dump an entire table. List endpoints must be robust with <strong>pagination</strong> (returning <code>{"{data, pagination}"}</code> with `page`, `limit`, `totalItems`, `totalPages`), <strong>sorting</strong> (with sane defaults like `createdAt` descending), and <strong>filtering</strong> via query parameters.
                  </p>

                  <h3 id="versioning-and-error-contracts" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. Versioning & Consistent Error Envelopes
                  </h3>
                  <p>
                    Evolve APIs safely without breaking consumers by versioning via URL path (<code>/v1/</code> vs <code>/v2/</code>) on breaking changes. Wrap all failures in a consistent JSON error envelope carrying a machine-readable code, human message, field-level details, and a <code>requestId</code> for log tracing.
                  </p>

                  <h3 id="rest-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    REST API Design Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Resource Nouns</td><td className="p-2.5 border border-border">Always plural nouns (e.g. <code>/books</code>), never verbs.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">GET</td><td className="p-2.5 border border-border">Safe, idempotent read; cacheable.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">POST</td><td className="p-2.5 border border-border">Non-idempotent create (201 Created) or custom action (200 OK).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">PUT vs PATCH</td><td className="p-2.5 border border-border">PUT replaces entirely; PATCH applies partial updates safely.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">404 Rule</td><td className="p-2.5 border border-border">Return 404 only for a missing single ID; empty lists return 200 with `[]`.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Versioning</td><td className="p-2.5 border border-border">Namespace under <code>/v1/</code>; bump only on breaking changes.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="REST Summary">
                    Model APIs around plural resource nouns and semantic HTTP methods. Enforce statelessness, paginate and sort list endpoints with sane defaults, version on breaking changes, and return consistent structured error envelopes with request IDs.
                  </Callout>
                </>
              ) : chapter.number === 8 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 08 / Persistence</span>
                    <h2 id="databases-postgresql" className="text-3xl font-serif font-bold text-foreground">
                      Databases & PostgreSQL: Disk Persistence, Modeling, Indexing & Transactions
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of the persistence layer every backend relies on. Why databases live on disk, relational schema modeling, constraints and referential integrity, joins and parameterization, B-tree indexes, ACID transactions, and production essentials like connection pooling and avoiding N+1 queries.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">RAM VS DISK TRADEOFF</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>RAM (Primary):</strong> extremely fast, expensive, volatile (used for Caching / Redis)</div>
                      <div><strong>Disk (Secondary):</strong> slower, cheap, persistent (used for Databases / Postgres)</div>
                    </div>
                  </div>

                  <h3 id="why-databases-exist" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Why Databases Exist & Why Not Text Files
                  </h3>
                  <p>
                    Databases persist information across sessions. Plain text files fail at scale due to slow parsing, lack of structure, and zero concurrency control (leading to lost-update race conditions). A DBMS provides structured organization, access methods, integrity, and concurrency safety.
                  </p>

                  <h3 id="relational-vs-non-relational" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Relational (SQL) vs. Non-Relational (NoSQL) & Why Postgres
                  </h3>
                  <p>
                    Relational databases enforce strict schemas and data integrity via SQL. Postgres is the sensible default due to its open-source nature, SQL standard compliance, extensibility, and first-class `jsonb` support which handles schemaless document storage without needing a separate NoSQL store.
                  </p>

                  <h3 id="data-types-and-modeling" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Data Types & Modeling Relationships
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Money & Text:</strong> Always use `decimal(10,2)` (or `numeric`) for currency to prevent floating-point rounding errors. Prefer `text` over `varchar(n)` in Postgres. Use `jsonb` over plain `json`.</li>
                    <li><strong>Relationships:</strong> One-to-one (user profiles), one-to-many (projects to tasks via foreign keys), and many-to-many (users and projects via a linking table with composite primary keys).</li>
                    <li><strong>Constraints:</strong> Primary keys, NOT NULL, UNIQUE, FOREIGN KEY with cascading rules (`ON DELETE CASCADE`, `RESTRICT`, `SET NULL`), and CHECK constraints.</li>
                  </ul>

                  <CodeBlock
                    language="sql"
                    filename="schema.sql"
                    code={`CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');

CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  status      task_status NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
                  />

                  <h3 id="querying-joins-and-indexes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Querying, Joins & B-Tree Indexes
                  </h3>
                  <p>
                    Always build queries starting from the <code>FROM</code> clause. Use <code>LEFT JOIN</code> to preserve parent rows even without matches, and <strong>always parameterize queries</strong> to prevent SQL injection. <strong>Indexes</strong> (backed internally by B-trees) replace slow sequential scans with direct disk jumps on columns used in <code>WHERE</code>, <code>JOIN</code>, and <code>ORDER BY</code> clauses.
                  </p>

                  <h3 id="transactions-acid-and-production" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. Transactions (ACID) & Production Essentials
                  </h3>
                  <p>
                    Transactions guarantee <strong>ACID</strong> (Atomicity, Consistency, Isolation, Durability) for multi-step operations like money transfers. In production, prevent the **N+1 query problem** by collapsing loops into single JOINs, use connection pools, verify index usage with <code>EXPLAIN ANALYZE</code>, and implement soft deletes (`deleted_at TIMESTAMPTZ`) where historical auditing is required.
                  </p>

                  <h3 id="database-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Databases Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Money & Decimals</td><td className="p-2.5 border border-border">Always use `decimal(10,2)` for currency; never floats.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Text & JSON</td><td className="p-2.5 border border-border">Prefer `text` over `varchar` and `jsonb` over plain `json`.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Foreign Keys</td><td className="p-2.5 border border-border">Define explicit referential integrity (`ON DELETE CASCADE` / `RESTRICT`).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Parameterization</td><td className="p-2.5 border border-border">Never concatenate strings into SQL; always use parameterized placeholders.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Indexes</td><td className="p-2.5 border border-border">Index columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">ACID Transactions</td><td className="p-2.5 border border-border">Wrap multi-step writes in transactions to ensure atomicity and consistency.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">N+1 Queries</td><td className="p-2.5 border border-border">Replace loops of queries with single JOINs or aggregated JSON.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Database Summary">
                    Databases persist data on disk with ACID guarantees. Default to PostgreSQL, model relationships with proper foreign keys and constraints, query safely via parameterization and JOINs, accelerate reads with B-tree indexes, and protect performance with connection pools and batching.
                  </Callout>
                </>
              ) : chapter.number === 9 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 09 / Performance</span>
                    <h2 id="caching-and-redis" className="text-3xl font-serif font-bold text-foreground">
                      Caching & Redis: Decreasing Time and Effort at Scale
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of caching—the core mechanism that makes high-performance backend systems fast. From Google Search cache hits and Netflix global CDN edge nodes to hardware memory hierarchies, Redis in-memory key-value storage, caching strategies, and eviction policies.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE CACHING DEFINITION</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Plain English:</strong> decreasing the amount of time and effort to perform work</div>
                      <div><strong>Technical:</strong> keeping a carefully chosen <em>subset</em> of data in a faster-access location</div>
                    </div>
                  </div>

                  <h3 id="what-is-caching" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What is Caching? & Real-World Examples
                  </h3>
                  <p>
                    Caching keeps a subset of primary data in faster storage (RAM or edge nodes) to avoid heavy computation or redundant data transfer. Real-world systems rely on this completely:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Google Search:</strong> Caches search query results globally to avoid re-running expensive ranking pipelines on popular searches (Cache Hit vs. Cache Miss).</li>
                    <li><strong>Netflix CDN:</strong> Places edge servers (PoPs) globally to stream heavy video payloads close to users, minimizing origin load and latency.</li>
                    <li><strong>Twitter / X:</strong> Caches expensive ML-based trend detection computations in Redis.</li>
                  </ul>

                  <h3 id="levels-of-caching" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Levels of Caching: Network, Hardware & Software
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Network Level:</strong> Content Delivery Networks (CDNs) at edge locations and recursive DNS caches.</li>
                    <li><strong>Hardware Level:</strong> CPU cache hierarchy (L1, L2, L3) and RAM vs. Disk physics (~100,000x speed difference due to electrical RAM access vs. mechanical HDD disk seeks).</li>
                    <li><strong>Software Level:</strong> In-memory key-value NoSQL databases like Redis and Memcached.</li>
                  </ul>

                  <h3 id="caching-strategies-and-eviction" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Caching Strategies & Eviction Policies
                  </h3>
                  <p>
                    When designing a cache, choose between **Lazy Caching (Cache-Aside)** (populate on miss) and **Write-Through Caching** (update DB and cache simultaneously). When RAM fills up, eviction policies decide what gets dropped:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>LRU (Least Recently Used):</strong> Evicts the key that hasn't been accessed for the longest time.</li>
                    <li><strong>LFU (Least Frequently Used):</strong> Evicts the key with the lowest total access count.</li>
                    <li><strong>Volatile-TTL:</strong> Evicts keys with the soonest expiration time.</li>
                  </ul>

                  <CodeBlock
                    language="python"
                    filename="cache_aside.py"
                    code={`import json, redis
from dataclasses import dataclass, asdict

r = redis.Redis(host="localhost", port=6379, decode_responses=True)
TTL_SECONDS = 3600

@dataclass
class Product:
    id: str
    name: str
    price: float

def get_product(product_id: str) -> Product:
    cache_key = f"product:{product_id}"

    # 1. Try cache first (Cache Hit)
    cached = r.get(cache_key)
    if cached:
        return Product(**json.loads(cached))

    # 2. Cache Miss: fetch from DB
    product = fetch_from_database(product_id)

    # 3. Store in Redis with TTL
    r.setex(cache_key, TTL_SECONDS, json.dumps(asdict(product)))
    return product`}
                  />

                  <h3 id="redis-use-cases" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Redis Use Cases in Backend Development
                  </h3>
                  <p>
                    Redis shines across four major backend patterns: **Database query caching** (read-heavy static data like product catalogs), **Session token storage** (O(1) RAM lookup instead of relational queries), **External API response caching** (respecting rate limits), and **Rate limiting middleware** using atomic `INCR` commands with automatic TTL windows.
                  </p>

                  <h3 id="caching-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Caching Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Subset Principle</td><td className="p-2.5 border border-border">Cache only frequently accessed data; RAM is scarce compared to disk.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Cache Hit / Miss</td><td className="p-2.5 border border-border">Hit serves instantly from RAM; miss fetches from primary source and caches.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Cache-Aside (Lazy)</td><td className="p-2.5 border border-border">Populate cache on demand when a miss occurs.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Write-Through</td><td className="p-2.5 border border-border">Simultaneously write to DB and cache; guarantees freshness.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">LRU vs LFU</td><td className="p-2.5 border border-border">LRU evicts least recently used; LFU evicts least frequently accessed.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Atomic Rate Limiting</td><td className="p-2.5 border border-border">Use Redis `INCR` with TTL windows for high-speed IP rate limiting.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Caching Summary">
                    Caching bridges the speed gap between CPU and disk by keeping frequently accessed subsets of data in RAM or edge nodes. Use Redis for lightning-fast key-value lookups, session stores, and rate limiting, applying Cache-Aside or Write-Through strategies with proper LRU/LFU eviction policies.
                  </Callout>
                </>
              ) : chapter.number === 10 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 10 / Resilience & Scale</span>
                    <h2 id="task-queues-and-background-jobs" className="text-3xl font-serif font-bold text-foreground">
                      Task Queues & Background Jobs: Decoupling Slow Work from the Request Lifecycle
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of why slow work belongs outside the HTTP request-response cycle, and how a task queue moves it there. Covering message brokers, producers and consumers, exponential backoff, visibility timeouts, idempotency patterns, worker rate limiting, monitoring, and advanced workflow orchestration with Temporal.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE ASYNCHRONOUS PIPELINE</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>Producer:</strong> API handler that serializes and enqueues tasks instantly</div>
                      <div><strong>Broker:</strong> Durable queue (Redis/SQS) storing tasks until workers pick them up</div>
                      <div><strong>Consumer (Worker):</strong> Separate process polling, executing, and ACKing tasks</div>
                    </div>
                  </div>

                  <h3 id="what-is-a-background-task" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What is a Background Task & Why We Need Them
                  </h3>
                  <p>
                    A background task runs outside the synchronous request-response cycle. The classic motivator is user signup + email verification: synchronous email sending couples your API's reliability to third-party provider uptime, risking 500 errors or silent failures. Offloading to a queue unblocks the API instantly.
                  </p>

                  <h3 id="how-task-queues-work" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Brokers, Serialization & Visibility Timeouts
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Serialization:</strong> Tasks cross process boundaries via JSON payloads.</li>
                    <li><strong>Brokers:</strong> Redis (Lists / Streams) or Amazon SQS (Standard vs FIFO).</li>
                    <li><strong>Visibility Timeout:</strong> When a worker dequeues a task, it becomes invisible to other consumers for a timeout window. On success it sends an <strong>ACK</strong> (permanent delete); on crash/timeout it becomes visible again for automatic redelivery.</li>
                  </ul>

                  <h3 id="retries-backoff-and-idempotency" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Retries, Exponential Backoff & Idempotency
                  </h3>
                  <p>
                    Failed tasks retry with exponential backoff and jitter to prevent thundering herds, landing in a **Dead Letter Queue (DLQ)** after max attempts. Because retries happen, all background tasks <strong>must be idempotent</strong>. Key patterns include Redis idempotency keys (`SET NX`), database upserts, full transaction rollbacks, and SQS FIFO deduplication IDs.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="task_producer.py"
                    code={`from fastapi import FastAPI
from celery import Celery

app = FastAPI()
celery_app = Celery('tasks', broker='redis://localhost:6379/0')

@celery_app.task(bind=True, max_retries=5, default_retry_delay=60)
def send_verification_email(self, user_id: str, email: str, token: str):
    try:
        _do_send_email(email, token)
    except Exception as exc:
        countdown = 60 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown)

@app.post("/signup", status_code=201)
def signup(body: dict):
    # 1. Create user in DB
    user = create_user_in_db(body)
    token = generate_token(user["id"])

    # 2. Enqueue background task (returns in microseconds)
    send_verification_email.delay(user["id"], user["email"], token)

    return {"message": "Account created. Check your email."}`}
                  />

                  <h3 id="monitoring-and-temporal" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Worker Rate Limiting, Monitoring & Workflow Orchestration
                  </h3>
                  <p>
                    Throttle workers against external API rate limits using Redis-backed **Token Bucket** algorithms executed via atomic Lua scripts. Monitor queues in production with Prometheus (`/metrics` endpoints) and Grafana. For complex multi-step workflows with conditional branching and compensation logic (Sagas), reach for **Temporal**.
                  </p>

                  <h3 id="task-queues-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Task Queues Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Producer / Consumer</td><td className="p-2.5 border border-border">Producer enqueues instantly; consumer worker processes asynchronously.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Visibility Timeout</td><td className="p-2.5 border border-border">Locks dequeued tasks during processing; auto-redelivers if unacked.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Exponential Backoff</td><td className="p-2.5 border border-border">Double retry delay after each failure with random jitter.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Dead Letter Queue (DLQ)</td><td className="p-2.5 border border-border">Captures persistently failed tasks after max retries for inspection.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Idempotency</td><td className="p-2.5 border border-border">Ensure running tasks 1 or 100 times produces identical side effects.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Temporal Workflows</td><td className="p-2.5 border border-border">Durable workflow engine for multi-step saga orchestration & retries.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Task Queues Summary">
                    Background tasks decouple your API's reliability from slow external services. Use message brokers (Redis/SQS) with decoupled producer and worker processes, enforce exponential backoff and idempotency, monitor metrics with Prometheus, and use Temporal for complex multi-step workflows.
                  </Callout>
                </>
              ) : chapter.number === 11 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 11 / Search & Indexing</span>
                    <h2 id="full-text-search-elasticsearch" className="text-3xl font-serif font-bold text-foreground">
                      Full-Text Search & Elasticsearch: Inverted Indices, BM25 Scoring & Fuzzy Matching
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of why relational databases choke on text search (`ILIKE '%term%'`), how inverted indices invert document-to-word mappings, how BM25 relevance scoring works, and when to use Postgres Full-Text Search versus dedicated distributed search engines like Elasticsearch.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">NORMAL VS INVERTED INDEX</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
                      <div><strong>Normal Index:</strong> Document → Words (find words in a doc)</div>
                      <div><strong>Inverted Index:</strong> Word → Documents (find docs containing a word instantly)</div>
                    </div>
                  </div>

                  <h3 id="origin-story-why-search-got-hard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Why SQL `ILIKE '%term%'` Fails at Scale
                  </h3>
                  <p>
                    Relational databases act like a librarian performing a sequential scan over every row when given a leading wildcard query. Because a B-tree index requires a sorted prefix, leading wildcards disable index usage entirely, causing latency to balloon from 50ms to 30 seconds as tables grow from thousands to millions of rows.
                  </p>

                  <h3 id="the-inverted-index" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. The Inverted Index & Text Analysis Pipeline
                  </h3>
                  <p>
                    Instead of scanning documents, search engines build an <strong>inverted index</strong> mapping every term to the documents containing it (posting lists). Incoming text passes through an analysis pipeline:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Tokenisation:</strong> Breaking text into individual words.</li>
                    <li><strong>Normalisation:</strong> Converting to lowercase.</li>
                    <li><strong>Stemming / Lemmatisation:</strong> Reducing words to their root (e.g., "running" → "run").</li>
                  </ul>

                  <h3 id="elasticsearch-architecture-and-mapping" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Elasticsearch Architecture & Field Mappings
                  </h3>
                  <p>
                    Built on Apache Lucene, Elasticsearch stores JSON documents and provides near real-time search. The mapping distinction is critical:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><code>text</code>: Analysed, tokenised, and stemmed for full-text search.</li>
                    <li><code>keyword</code>: Stored unanalysed for exact-match filtering (e.g., status codes, tags).</li>
                  </ul>

                  <CodeBlock
                    language="python"
                    filename="search_es.py"
                    code={`from elasticsearch import Elasticsearch

es = Elasticsearch("http://localhost:9200")

def search_products(query_str: str):
    response = es.search(
        index="products",
        query={
            "multi_match": {
                "query": query_str,
                "fields": ["name^3", "description^1.5"],
                "fuzziness": "AUTO"
            }
        }
    )
    return [hit["_source"] for hit in response["hits"]["hits"]]`}
                  />

                  <h3 id="bm25-relevance-scoring" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. BM25 Relevance Scoring & Fuzzy Matching
                  </h3>
                  <p>
                    <strong>BM25 (Best Match 25)</strong> ranks documents using Term Frequency (TF), Inverse Document Frequency (IDF), document length normalisation, and field boosting. For typo tolerance, **Fuzzy Search** uses Levenshtein edit distance (`fuzziness: "AUTO"`) to match misspelled terms in milliseconds.
                  </p>

                  <h3 id="postgres-fts-vs-elasticsearch" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    5. Postgres Full-Text Search vs. Elasticsearch
                  </h3>
                  <p>
                    Postgres provides native full-text search (`tsvector`, `tsquery`, and GIN indexes) which is perfectly adequate for moderate workloads on existing Postgres data. Reach for **Elasticsearch** when search is your product's core feature, data exceeds millions of documents, or advanced aggregations and typo tolerance are required.
                  </p>

                  <h3 id="search-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Full-Text Search Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">ILIKE '%term%'</td><td className="p-2.5 border border-border">Causes full table scans; never use on large text columns.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Inverted Index</td><td className="p-2.5 border border-border">Maps every term to posting lists (document IDs + positions).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Text vs Keyword</td><td className="p-2.5 border border-border">Text is tokenised/stemmed for search; keyword is exact-match.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">BM25 Scoring</td><td className="p-2.5 border border-border">Relevance ranking combining term frequency, IDF, and field weights.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Fuzzy Search</td><td className="p-2.5 border border-border">Levenshtein edit distance for typo-tolerant matching.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Postgres GIN Index</td><td className="p-2.5 border border-border">Native full-text search index for moderate datasets.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Search Summary">
                    Relational `ILIKE` queries fail at scale because leading wildcards prevent index usage. Full-text search engines use inverted indices and BM25 scoring to deliver sub-millisecond relevance-ranked search. Use Postgres FTS for moderate needs and Elasticsearch for search-first products at scale.
                  </Callout>
                </>
              ) : chapter.number === 12 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 12 / Resilience</span>
                    <h2 id="error-handling-and-fault-tolerance" className="text-3xl font-serif font-bold text-foreground">
                      Error Handling & Fault-Tolerant Systems: Designing for Inevitable Failures
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of how to build fault-tolerant backends. Covering the five classes of backend errors, logic errors as silent killers, database error categories and deadlocks, external service backoff with jitter, failing fast at startup, deep readiness checks, structured logging, and a global error handling middleware that acts as the final safety net.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE FIVE CLASSES OF BACKEND ERRORS</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>1. Logic Errors:</strong> wrong results without crashing (silent killers)</div>
                      <div><strong>2. Database Errors:</strong> connection drops, deadlocks, constraint violations</div>
                      <div><strong>3. External Service:</strong> timeouts, 429 rate limits, third-party outages</div>
                      <div><strong>4. Validation Errors:</strong> malformed client input (caught at front door)</div>
                      <div><strong>5. Configuration:</strong> missing env vars or secrets (fail fast at boot)</div>
                    </div>
                  </div>

                  <h3 id="the-fault-tolerant-mindset" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. The Fault-Tolerant Mindset & Classes of Errors
                  </h3>
                  <p>
                    Errors are inevitable. A fault-tolerant system is not one that never breaks, but one that breaks predictably, recovers gracefully, and reports clearly. <strong>Logic errors</strong> are the most dangerous because the application keeps running while producing incorrect business results or draining money.
                  </p>

                  <h3 id="database-and-external-service-errors" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Database & External Service Resilience
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Database Errors:</strong> Handle connection pool exhaustion, constraint violations (return 409 Conflict), and deadlocks (automatic retry on error 40P01).</li>
                    <li><strong>External APIs:</strong> Set explicit timeouts and use **Exponential Backoff with Jitter** (random offset) to prevent thundering herds when recovering from HTTP 429 rate limits or outages.</li>
                  </ul>

                  <h3 id="failing-fast-and-health-checks" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Failing Fast at Startup & Deep Health Checks
                  </h3>
                  <p>
                    Validate required environment variables before binding the server port. If a required secret or database URL is missing, crash immediately with a clear FATAL log rather than failing at runtime. Implement deep **Readiness Checks** (`/ready`) that ping the database and Redis cache, returning HTTP 503 if any subsystem is degraded.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="global_error_handler.py"
                    code={`from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import logging

app = FastAPI()
logger = logging.getLogger("app")

class AppError(Exception):
    def __init__(self, status: int, message: str, details=None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.details = details or []

@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(
        status_code=exc.status,
        content={"code": exc.status, "message": exc.message, "details": exc.details}
    )

@app.exception_handler(Exception)
async def unhandled_error_handler(request: Request, exc: Exception):
    logger.error("unhandled_exception", exc_info=exc, extra={"path": request.url.path})
    return JSONResponse(
        status_code=500,
        content={"code": 500, "message": "something went wrong"}
    )`}
                  />

                  <h3 id="global-error-handler-and-security" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Global Error Handlers & Security Hygiene
                  </h3>
                  <p>
                    The global error handler acts as the final safety net, converting any unhandled exception into a clean JSON response. For security, **never leak internal details** (table names, stack traces, SQL syntax errors) to clients. Use **vague authentication errors** ("invalid email or password") to prevent email enumeration attacks, and practice safe structured logging by redacting PII and secrets.
                  </p>

                  <h3 id="error-handling-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Error Handling Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Fail Fast at Boot</td><td className="p-2.5 border border-border">Validate all required environment variables before binding the server port.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Readiness Check</td><td className="p-2.5 border border-border">`/ready` endpoint pings database and Redis; returns 503 if degraded.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Backoff with Jitter</td><td className="p-2.5 border border-border">Double retry delay after each failure and add random noise.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Global Error Handler</td><td className="p-2.5 border border-border">Outer middleware converting unhandled exceptions into safe JSON responses.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Vague Auth Errors</td><td className="p-2.5 border border-border">Always return "invalid email or password" to prevent user enumeration.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Structured Logging</td><td className="p-2.5 border border-border">Log JSON objects with request IDs and user IDs; redact passwords and PII.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Error Handling Summary">
                    Errors are inevitable in distributed systems. Design for failure by validating config at boot, monitoring deep health checks, retrying transient failures with exponential backoff and jitter, catching unhandled exceptions in a global error handler, and never leaking internal database schemas or PII to clients.
                  </Callout>
                </>
              ) : chapter.number === 13 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 13 / Inter-Service Communication</span>
                    <h2 id="grpc-and-inter-service-communication" className="text-3xl font-serif font-bold text-foreground">
                      gRPC & Inter-Service Communication: Protobuf Contracts, HTTP/2 & Streaming
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of the RPC framework powering internal microservice fleets at Google, Netflix, and Uber. Covering Protocol Buffers binary serialization, the HTTP/2 multiplexed transport, the four streaming call types, deadlines and metadata propagation, gRPC interceptors, and production resilience.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE THREE PILLARS OF gRPC</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>1. Contract-First:</strong> API described in `.proto` files with code generation</div>
                      <div><strong>2. Protobuf Binary:</strong> Compact wire format using field numbers instead of names</div>
                      <div><strong>3. HTTP/2 Transport:</strong> Multiplexed streams supporting full bidirectional streaming</div>
                    </div>
                  </div>

                  <h3 id="what-grpc-actually-is" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What gRPC Actually Is & Why It Exists
                  </h3>
                  <p>
                    gRPC is a framework for calling a function on another machine as if it were local. While REST models resources as nouns, gRPC models operations as verbs (remote procedure calls). It replaces bulky text JSON with compact binary Protocol Buffers and replaces HTTP/1.1 with multiplexed HTTP/2.
                  </p>

                  <h3 id="protocol-buffers-and-wire-format" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Protocol Buffers: Contracts & Wire Format
                  </h3>
                  <p>
                    The <code>.proto</code> file is the single source of truth. Field numbers (e.g., <code>string id = 1;</code>) are the true identity on the wire, not field names. Protobuf encodes data using tiny tags and variable-length integers (varints) without quotes, commas, or field names, resulting in payloads 3-10x smaller than JSON.
                  </p>

                  <h3 id="the-four-call-types" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. The Four Streaming Call Types
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Unary:</strong> 1 request, 1 response (normal function call; ~90% of RPCs).</li>
                    <li><strong>Server Streaming:</strong> 1 request, stream of responses (great for feeds or large result sets).</li>
                    <li><strong>Client Streaming:</strong> Stream of requests, 1 response (great for batch uploads).</li>
                    <li><strong>Bidirectional Streaming:</strong> Stream of requests and responses simultaneously over HTTP/2 full-duplex framing.</li>
                  </ul>

                  <CodeBlock
                    language="python"
                    filename="grpc_server.py"
                    code={`from concurrent import futures
import grpc
import user_pb2 as pb
import user_pb2_grpc as pb_grpc

class UserService(pb_grpc.UserServiceServicer):
    def GetUser(self, request, context):
        if not request.id:
            context.abort(grpc.StatusCode.INVALID_ARGUMENT, "id is required")
        user = pb.User(id=request.id, email="ada@example.com", full_name="Ada")
        return pb.GetUserResponse(user=user)

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    pb_grpc.add_UserServiceServicer_to_server(UserService(), server)
    server.add_insecure_port("[::]:50051")
    server.start()
    server.wait_for_termination()`}
                  />

                  <h3 id="deadlines-metadata-and-interceptors" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Deadlines, Metadata, Interceptors & Security
                  </h3>
                  <p>
                    Because networks fail, every call should have an absolute **Deadline** that propagates across service hops. Metadata acts as a key-value side-channel for auth tokens and trace IDs. **Interceptors** centralize cross-cutting concerns like logging and authentication (gRPC middleware), while TLS/mTLS and per-call credentials secure the transport.
                  </p>

                  <h3 id="grpc-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    gRPC Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Contract-First</td><td className="p-2.5 border border-border">Define schemas in `.proto` files; generate typed stubs.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Field Numbers</td><td className="p-2.5 border border-border">Never change or reuse field numbers; add new fields safely.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">HTTP/2 Multiplexing</td><td className="p-2.5 border border-border">Many concurrent RPC streams over a single long-lived TCP connection.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Deadlines</td><td className="p-2.5 border border-border">Absolute time bounds that propagate across service hops.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Status Codes</td><td className="p-2.5 border border-border">gRPC's own status enum (`OK`, `NOT_FOUND`, `UNAVAILABLE`, etc.).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Interceptors</td><td className="p-2.5 border border-border">Unary and stream middleware for auth, logging, and tracing.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">gRPC vs REST</td><td className="p-2.5 border border-border">gRPC for internal microservices; REST for public browser front doors.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="gRPC Summary">
                    gRPC enables high-performance, typed inter-service communication using Protocol Buffers and multiplexed HTTP/2. Use it for internal microservice architectures with strict contracts, and rely on unary/streaming calls, propagated deadlines, and interceptors for robust distributed systems.
                  </Callout>
                </>
              ) : chapter.number === 14 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 14 / Architecture & Ops</span>
                    <h2 id="configuration-management" className="text-3xl font-serif font-bold text-foreground">
                      Configuration Management: The DNA of Your Application
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of how the same application code behaves differently across environments without ever touching the codebase. Covering the full scope of configuration (beyond just secrets), storage sources (env vars, YAML, cloud secrets managers), environment-specific priorities, and why failing fast with strict validation at boot is non-negotiable.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE FULL SCOPE OF CONFIG</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>App Settings:</strong> ports, log levels, connection pool sizes, timeouts</div>
                      <div><strong>External Services:</strong> DB connection strings, Stripe and Clerk API keys</div>
                      <div><strong>Feature Flags:</strong> dynamic rollbacks, regional A/B testing rollouts</div>
                    </div>
                  </div>

                  <h3 id="what-is-config-management" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. What is Configuration Management? (The DNA Analogy)
                  </h3>
                  <p>
                    Configuration is the DNA of your application. It decides how your code runs in different environments. A common misconception is that config management is only about secrets and database URLs. In reality, it covers bootstrap sequences, external service integrations, log destinations, metrics endpoints, and feature flags.
                  </p>

                  <h3 id="types-and-sources-of-config" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Types & Sources of Configuration (Storage)
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Config Types:</strong> Application settings (log levels, timeouts), Database config, External service keys, and Feature flags.</li>
                    <li><strong>Storage Sources:</strong> Operating system Environment Variables (loaded via `.env` or container runtimes), Structured Files (YAML/TOML which support comments, unlike JSON), and Cloud Secret Managers (HashiCorp Vault, AWS Parameter Store, Azure Key Vault).</li>
                  </ul>

                  <h3 id="environment-differences-and-security" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Per-Environment Differences & Security Best Practices
                  </h3>
                  <p>
                    Environments have distinct priorities: Development (productivity & debugging), Test (automated QA), Staging (mirroring production affordably), and Production (reliability & security). Security rules require never hardcoding secrets, leveraging cloud secret managers with encryption at rest and in transit, enforcing the principle of least privilege, and regular rotation.
                  </p>

                  <CodeBlock
                    language="python"
                    filename="config_validator.py"
                    code={`from enum import Enum
from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Environment(str, Enum):
    DEVELOPMENT = "development"
    PRODUCTION = "production"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)

    port: int = Field(default=8080, ge=1, le=65535)
    app_env: Environment = Environment.DEVELOPMENT

    # Mandatory secrets / DB config (fails at startup if missing)
    db_host: str
    db_password: str
    stripe_api_key: str

    @computed_field
    @property
    def database_url(self) -> str:
        return f"postgresql://postgres:{self.db_password}@{self.db_host}:5432/app"

@lru_cache
def get_settings() -> Settings:
    # Construction triggers validation: fails loudly at boot!
    return Settings()`}
                  />

                  <h3 id="validation-at-boot" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. Validation at Boot: Failing Fast
                  </h3>
                  <p>
                    The single most important rule in config management: <strong>always validate your configs at startup</strong> before binding any network ports. Using validation libraries like Pydantic, Zod, or go-playground/validator turns silent, mysterious runtime production crashes into loud, immediate, obvious boot errors.
                  </p>

                  <h3 id="config-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Configuration Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Full Scope</td><td className="p-2.5 border border-border">Covers app settings, DB params, external keys, and feature flags.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">YAML over JSON</td><td className="p-2.5 border border-border">Use YAML or TOML for config files to support team-sharing comments.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Cloud Secret Managers</td><td className="p-2.5 border border-border">Use HashiCorp Vault or AWS Parameter Store for encrypted storage.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Fail Fast at Boot</td><td className="p-2.5 border border-border">Validate all required config variables immediately upon application start.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Least Privilege</td><td className="p-2.5 border border-border">Restrict developer access to production secrets based on role.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Configuration Summary">
                    Configuration management controls application behavior across environments without changing code. Store secrets securely in cloud secret managers, structure non-secret settings in YAML, and always validate your configuration schema loudly at boot to prevent silent production failures.
                  </Callout>
                </>
              ) : chapter.number === 15 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 15 / Observability</span>
                    <h2 id="logging-and-observability" className="text-3xl font-serif font-bold text-foreground">
                      Logging & Observability: The Three Pillars of Production Systems
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of how to transform a black-box backend into a fully observable system. Covering the three pillars (Logs, Metrics, Traces), monitoring versus observability, structured JSON logging, Prometheus metric types, OpenTelemetry distributed tracing, the Grafana open-source stack, and designing actionable alerts around the Four Golden Signals.
                  </p>

                  <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
                    <div className="text-primary font-bold">THE THREE PILLARS OF OBSERVABILITY</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
                      <div><strong>Logs:</strong> What happened? (timestamped discrete events)</div>
                      <div><strong>Metrics:</strong> What are the patterns? (aggregated numerical measurements)</div>
                      <div><strong>Traces:</strong> Where did it go? (request journey across components/services)</div>
                    </div>
                  </div>

                  <h3 id="why-observability-matters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    1. Why Observability Matters & Monitoring vs. Observability
                  </h3>
                  <p>
                    Monitoring tells you <em>that</em> something is wrong (e.g., CPU at 95%). Observability tells you <em>what</em> is wrong and <em>why</em> (e.g., CPU is 95% because function X is running an N+1 DB query). True observability correlates logs, metrics, and traces via shared request/trace IDs.
                  </p>

                  <h3 id="logging-deep-dive" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    2. Logging Deep Dive: Structured JSON & Log Levels
                  </h3>
                  <p>
                    Use **structured JSON logging** in production so log aggregation tools (Loki, ELK) can parse fields natively without fragile regex. Maintain strict log level discipline: <code>DEBUG</code> (dev only), <code>INFO</code> (normal operations), <code>WARN</code> (unexpected but recoverable), <code>ERROR</code> (failures needing attention), and <code>FATAL</code> (unrecoverable boot errors triggering process termination).
                  </p>

                  <h3 id="metrics-and-distributed-tracing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    3. Metrics (Prometheus) & Distributed Tracing (OpenTelemetry)
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-foreground/85">
                    <li><strong>Metrics:</strong> Prometheus core types—Counters (only go up), Gauges (up/down), and Histograms (latency percentiles like p99).</li>
                    <li><strong>Distributed Tracing:</strong> Traces made of spans linked by parent-child relationships and propagated via W3C <code>traceparent</code> headers.</li>
                  </ul>

                  <CodeBlock
                    language="python"
                    filename="structured_logger.py"
                    code={`import logging, os
import structlog

def configure_logging():
    env = os.getenv("APP_ENV", "development")
    renderer = structlog.processors.JSONRenderer() if env == "production" else structlog.dev.ConsoleRenderer(colors=True)

    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.stdlib.add_log_level,
            renderer,
        ],
        logger_factory=structlog.stdlib.LoggerFactory(),
    )
    logging.basicConfig(level=logging.INFO)

log = structlog.get_logger().bind(service="todo-api")
log.error("payment_failed", user_id="u_9a3f", error_code="card_declined")`}
                  />

                  <h3 id="grafana-stack-and-alert-design" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    4. The Grafana Open-Source Stack & Alert Design
                  </h3>
                  <p>
                    The production open-source observability stack pairs Prometheus (metrics), Grafana (dashboards), Loki (cheap label-indexed logs), and Tempo (traces). Design alerts around Google SRE's **Four Golden Signals**: Latency, Traffic, Errors, and Saturation, distinguishing critical pages from low-priority warnings.
                  </p>

                  <h3 id="observability-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Observability Cheat-Sheet
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Concept</th>
                          <th className="p-2.5 border border-border">Rule / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Three Pillars</td><td className="p-2.5 border border-border">Logs (what happened), Metrics (trends), Traces (request journey).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Structured JSON Logs</td><td className="p-2.5 border border-border">Always use JSON logs in production for O(1) parsing by log aggregators.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Request IDs</td><td className="p-2.5 border border-border">Inject a unique request ID in middleware and propagate across all logs/spans.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Prometheus Metrics</td><td className="p-2.5 border border-border">Expose counters, gauges, and latency histograms at `/metrics`.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">OpenTelemetry (OTel)</td><td className="p-2.5 border border-border">Vendor-neutral standard for distributed tracing and instrumentation.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Four Golden Signals</td><td className="p-2.5 border border-border">Alert on Latency, Traffic, Errors, and Saturation.</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Observability Summary">
                    A system is observable when logs, metrics, and traces are correlated and unified. Emit structured JSON logs with request IDs, expose Prometheus metrics for system health, implement OpenTelemetry distributed tracing across service boundaries, and alert on user-impacting golden signals.
                  </Callout>
                </>
              ) : chapter.number === 16 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 16 / Resilience</span>
                    <h2 id="graceful-shutdown" className="text-3xl font-serif font-bold text-foreground">
                      Graceful Shutdown: Teaching Your Backend Good Manners
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of how to finish ongoing requests, clean up resources, and close connections properly before process termination instead of slamming the door shut.
                  </p>
                  <Callout type="tip" title="Graceful Shutdown Summary">
                    Handle SIGTERM and SIGINT signals, drain in-flight HTTP requests within a 30s timeout window, and release resources in reverse order of acquisition (LIFO).
                  </Callout>
                </>
              ) : chapter.number === 17 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 17 / Security</span>
                    <h2 id="backend-security" className="text-3xl font-serif font-bold text-foreground">
                      Backend Security: Defending Against Injection, Auth Flaws & XSS
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of the security mindset. Covering SQL injection and parameterised queries, command injection, Argon2id password hashing, secure HttpOnly cookies, BOLA/BFLA authorization, XSS sanitisation, and security headers (CSP, HSTS).
                  </p>
                  <Callout type="tip" title="Security Summary">
                    Never trust user input. Use parameterised queries, Argon2id for passwords, secure HttpOnly/Secure/SameSite cookies, enforce object-level authorization (BOLA checks), and validate all boundaries.
                  </Callout>
                </>
              ) : chapter.number === 18 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 18 / Performance</span>
                    <h2 id="mastering-scaling-and-performance" className="text-3xl font-serif font-bold text-foreground">
                      Mastering Scaling & Performance: Latency Percentiles & Caching
                    </h2>
                  </div>
                  <p>
                    A first-principles walkthrough of performance engineering: latency percentiles (P50, P90, P99), throughput and queuing curves, bottlenecks, N+1 query elimination, B-tree indexes, connection pooling, and tiered caching.
                  </p>
                  <Callout type="tip" title="Performance Summary">
                    Measure before optimizing, focus on P99 tail latencies, keep utilization between 60-80%, fix database queries (indexes, N+1) first, and cache strategically.
                  </Callout>
                </>
              ) : chapter.number === 19 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 19 / Infrastructure</span>
                    <h2 id="infrastructure-architecture-and-beyond" className="text-3xl font-serif font-bold text-foreground">
                      Infrastructure, Architecture & Beyond: Statelessness & Load Balancing
                    </h2>
                  </div>
                  <p>
                    How horizontal scaling relies on statelessness, load balancing algorithms, health checks, read replicas, sharding, CDNs, edge computing, monoliths vs. microservices, and serverless trade-offs.
                  </p>
                  <Callout type="tip" title="Infrastructure Summary">
                    Externalise all state (sessions, files) to Redis/S3 to make server instances interchangeable. Use load balancers, read replicas, and CDNs to scale read and write traffic globally.
                  </Callout>
                </>
              ) : chapter.number === 20 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 20 / Concurrency</span>
                    <h2 id="concurrency-and-parallelism" className="text-3xl font-serif font-bold text-foreground">
                      Concurrency & Parallelism: IO-Bound vs. CPU-Bound Execution Models
                    </h2>
                  </div>
                  <p>
                    Understanding OS threads, event loops and async/await state machines, Go goroutines and M:N schedulers, virtual threads, race conditions, mutexes, and channels.
                  </p>
                  <Callout type="tip" title="Concurrency Summary">
                    Most backends are IO-bound. Use event loops, async/await, or goroutines for high-concurrency IO, and OS threads/multiprocessing for parallel CPU-bound work. Protect shared state with mutexes or channels.
                  </Callout>
                </>
              ) : chapter.number === 21 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 21 / DevOps & CI/CD</span>
                    <h2 id="docker-k8s-and-cicd" className="text-3xl font-serif font-bold text-foreground">
                      Docker, K8s & CI/CD: Containers, Orchestration & Zero-Downtime Rollouts
                    </h2>
                  </div>
                  <p>
                    Linux namespaces and cgroups, Docker image layers and multi-stage builds, Kubernetes pods, deployments, services, ingress/gateway API, health probes, autoscaling, and CI/CD pipelines.
                  </p>
                  <Callout type="tip" title="DevOps Summary">
                    Package apps into reproducible container images with multi-stage builds. Declare desired state in Kubernetes, and let control loops handle self-healing, scaling, and rolling updates.
                  </Callout>
                </>
              ) : chapter.number === 22 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 22 / Testing</span>
                    <h2 id="automated-testing" className="text-3xl font-serif font-bold text-foreground">
                      Automated Testing: The Testing Pyramid, Unit Tests & Integration
                    </h2>
                  </div>
                  <p>
                    Confidence to change code via the testing pyramid (unit, integration, E2E), arrange-act-assert (AAA), test doubles, dependency injection seams, table-driven tests, Testcontainers, and test coverage.
                  </p>
                  <Callout type="tip" title="Testing Summary">
                    Test behavior rather than implementation. Maintain a robust pyramid with fast unit tests at the base, Testcontainers for real database integration tests, and a fast CI gate.
                  </Callout>
                </>
              ) : chapter.number === 23 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 23 / Event Streaming</span>
                    <h2 id="message-brokers-and-kafka" className="text-3xl font-serif font-bold text-foreground">
                      Message Brokers & Kafka: Append-Only Logs & Event Streams
                    </h2>
                  </div>
                  <p>
                    The distributed append-only commit log model, partitions, consumer groups, offsets and delivery semantics, retention, log compaction, schema registry, outbox pattern, and stream processing.
                  </p>
                  <Callout type="tip" title="Kafka Summary">
                    Kafka treats events as a durable, append-only log that multiple consumer groups read independently at their own offset. Key by partition boundaries and build idempotent consumers.
                  </Callout>
                </>
              ) : chapter.number === 24 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 24 / Real-Time</span>
                    <h2 id="websockets-and-real-time" className="text-3xl font-serif font-bold text-foreground">
                      WebSockets & Real-Time: Full-Duplex Pipes & Backplane Scaling
                    </h2>
                  </div>
                  <p>
                    HTTP push limitations, WebSocket upgrade handshakes, framing, connection lifecycles, heartbeats, hubs, rooms, backpressure, Redis pub/sub backplanes, and reconnections.
                  </p>
                  <Callout type="tip" title="WebSockets Summary">
                    WebSockets provide persistent full-duplex communication. Authenticate at the handshake, run ping/pong heartbeats, bound send buffers for backpressure, and use a Redis backplane to scale across instances.
                  </Callout>
                </>
              ) : chapter.number === 25 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 25 / API Contracts</span>
                    <h2 id="openapi-specification-and-documentation" className="text-3xl font-serif font-bold text-foreground">
                      OpenAPI Specification & Documentation: Contracts & Code Gen
                    </h2>
                  </div>
                  <p>
                    Machine-readable API contracts, OpenAPI 3.1 structure, security schemes, Swagger UI integration, design-first vs. code-first workflows, code generation, and CI validation.
                  </p>
                  <Callout type="tip" title="OpenAPI Summary">
                    Treat the OpenAPI spec as the single source of truth for your API. Use it to generate client SDKs, power interactive Swagger UI docs, and validate implementations in CI.
                  </Callout>
                </>
              ) : chapter.number === 26 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 26 / AI & Agents</span>
                    <h2 id="ai-agents-and-loop-engineering" className="text-3xl font-serif font-bold text-foreground">
                      AI Agents & Loop Engineering: Bounded Control Loops & Tool Use
                    </h2>
                  </div>
                  <p>
                    AI agents as backend-controlled state machines around LLMs, LangGraph execution loops (inspect, plan, act, observe, evaluate), allowlisted tool execution, structured validation, and production safeguards.
                  </p>
                  <Callout type="tip" title="AI Agents Summary">
                    Let the model propose actions, but let the backend enforce policy, authorization, idempotency, and timeouts. Expose narrow tools and run agent workflows as durable backend worker jobs.
                  </Callout>
                </>
              ) : chapter.number === 27 ? (
                <>
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 27 / System Design</span>
                    <h2 id="url-shortener-system-design-hld-and-lld" className="text-3xl font-serif font-bold text-foreground">
                      URL Shortener System Design: HLD & LLD at Scale
                    </h2>
                  </div>
                  <p>
                    High-level and low-level design of a scalable URL shortener: distributed ID generation with Base62 counters, collision handling, TTL expiration, asynchronous click tracking, hot key caching, and complete Go/Python code implementations.
                  </p>
                  <Callout type="tip" title="URL Shortener Summary">
                    Combine Base62 encoding with distributed Redis counters for compact unique IDs. Use multi-layer caching (CDN + local LRU) for read-heavy redirects, and async Redis streams for non-blocking click analytics.
                  </Callout>
                </>
              ) : (
                <ChapterBody chapter={chapter} />
              )}
            </article>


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
          <aside className="hidden lg:block lg:col-span-3 sticky top-1/2 -translate-y-1/2 space-y-4">
            <div className="space-y-4">
              <TableOfContents />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
