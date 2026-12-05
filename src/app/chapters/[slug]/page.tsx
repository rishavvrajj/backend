import { notFound } from "next/navigation";
import Link from "next/link";
import { TableOfContents } from "@/components/TableOfContents";
import { ChapterBackButton } from "@/components/ChapterBackButton";
import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";
import { HttpRequestDiagram } from "@/components/diagrams/HttpRequestDiagram";
import { CHAPTERS, getChapterBySlug, getAdjacentChapters } from "@/lib/chapters";
import { ChapterBody } from "@/components/chapters/ChapterBody";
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
                    <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 02</span>
                    <h2 id="what-routing-is" className="text-3xl font-serif font-bold text-foreground">
                      Routing in Backend: The Where of Every Request
                    </h2>
                  </div>
                  <p>
                    HTTP methods describe the <strong>what</strong> of a request—your intent. Routing describes the <strong>where</strong>: which resource on the server your intent is aimed at. Routing is mapping URL paths (plus the HTTP method) to server-side logic: a handler that performs business logic, database operations, and returns a response.
                  </p>

                  <h3 id="method--path---handler" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Method + Path → Handler (The Unique Key)
                  </h3>
                  <p>
                    The server takes the method and route and treats them together as a unique key that maps to one handler. For example, <code>GET /api/books</code> fetches books while <code>POST /api/books</code> creates one. Same path + different method = different destination.
                  </p>

                  <h3 id="static-vs-dynamic-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Static Routes & Dynamic Path Parameters
                  </h3>
                  <p>
                    A <strong>static route</strong> is a fixed path string with no variable parameters (e.g., <code>/api/books</code>). A <strong>dynamic route</strong> uses the colon convention (<code>:id</code>) to capture variable segments, binding them to parameters the handler reads (e.g., <code>/api/users/:id</code>).
                  </p>

                  <h3 id="query-parameters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Query Parameters & Pagination
                  </h3>
                  <p>
                    Query parameters (attached after a <code>?</code> and joined by <code>&</code>) provide metadata for filtering, sorting, and pagination (e.g., <code>/api/books?page=2&limit=20</code>). Since <code>GET</code> requests carry no body by convention, query parameters are how they send extra configuration instructions.
                  </p>

                  <div className="my-4 p-4 rounded-xl bg-card border border-border shadow-sm text-sm space-y-2">
                    <div className="font-semibold text-primary">Path vs Query Parameters Rule of Thumb</div>
                    <ul className="list-disc pl-5 space-y-1 text-foreground/80">
                      <li><strong>Path Parameter:</strong> Identifies <em>which</em> resource (part of the route, semantic). E.g., user ID <code>123</code>.</li>
                      <li><strong>Query Parameter:</strong> Shapes <em>how</em> it is returned (metadata, after query mark). E.g., sorting, filtering, or pagination.</li>
                    </ul>
                  </div>

                  <h3 id="nested-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Nested Routes & Semantic Hierarchy
                  </h3>
                  <p>
                    REST-style APIs nest resources to express ownership and relationships: <code>/api/users/123/posts/456</code> moves from the users collection, to user 123, to their posts collection, to post 456.
                  </p>

                  <h3 id="versioning-deprecation-and-catch-alls" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Versioning, Deprecation & Catch-All Routes
                  </h3>
                  <p>
                    API evolution is handled via route versioning (<code>/api/v1/products</code> vs <code>/api/v2/products</code>) alongside deprecation migration windows. A catch-all route (<code>/*</code>) registered at the very end catches unmatched paths to return a clean <code>404 Not Found</code> response.
                  </p>

                  <h3 id="building-a-router-worked-implementation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Building a Router (Worked Python Implementation)
                  </h3>
                  <p>
                    Below is a clean object-oriented router implementing handler contracts, request/response objects, method + path dispatch tables, and parameter extraction:
                  </p>

                  <CodeBlock
                    language="python"
                    filename="router.py"
                    code={`from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from urllib.parse import urlsplit, parse_qs

class Handler(ABC):
    @abstractmethod
    def handle(self, req: "Request") -> "Response": ...

@dataclass
class Request:
    method: str
    path: str
    params: dict = field(default_factory=dict)
    query: dict = field(default_factory=dict)

@dataclass
class Response:
    status: int
    body: str

class BaseHandler(Handler):
    def __init__(self, name): self._name = name
    def _log(self, req): print(f"[{self._name}] {req.method} {req.path}")

class GetUser(BaseHandler):
    def handle(self, req):
        self._log(req)
        return Response(200, f"user id = {req.params['id']}")

class ListBooks(BaseHandler):
    def handle(self, req):
        self._log(req)
        page = req.query.get("page", ["1"])[0]
        return Response(200, f"books page {page}")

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

                  <Callout type="tip" title="Routing Summary">
                    A request bundles method (what) and route (where). The server joins them into a unique key, matches static routes first, dynamic next, catch-all last, extracts path and query params, and dispatches to the handler.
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
