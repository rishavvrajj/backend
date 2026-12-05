export interface Chapter {
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  module: string;
  readingTime: string;
  description: string;
  iconName: string;
  abstract: string;
  whyItExists: string;
  keyConcepts: string[];
  languages: string[];
  codeSnippet?: {
    language: string;
    filename: string;
    code: string;
  };
}

export const MODULES = [
  { id: "foundations", name: "Module I: Core Protocols & Interfaces", range: "01-07" },
  { id: "persistence", name: "Module II: Storage, Caching & Retrieval", range: "08-11" },
  { id: "resilience", name: "Module III: Reliability, Scaling & Distributed Systems", range: "12-20" },
  { id: "production", name: "Module IV: Production Engineering & Architecture", range: "21-27" },
];

export const CHAPTERS: Chapter[] = [
  {
    number: 1,
    slug: "01-http-and-cors",
    title: "HTTP & CORS",
    subtitle: "Sockets, framing, semantics, and the browser security boundary",
    module: "foundations",
    readingTime: "18 min read",
    description: "Deep dive into raw TCP streams, HTTP/1.1 framing, HTTP/2 multiplexing, headers, status codes, and the strict mechanics of CORS preflights.",
    iconName: "Globe",
    abstract: "A first-principles walkthrough of the application-layer protocol every backend touches — not just what each piece does, but why it exists and how it works underneath.",
    whyItExists: "HTTP is the contract between client and server; understanding it from first principles — statelessness, method semantics, caching — explains how every request reaches your code and why the pieces around it (proxies, TLS, CORS) exist.",
    keyConcepts: [
      "Application-layer protocol & client-server model (client initiates; server cannot push first on plain HTTP).",
      "Statelessness and why it aids horizontal scaling.",
      "Method semantics: safe, idempotent, and cacheable operations.",
      "Caching headers (Cache-Control, ETag) and conditional requests (If-None-Match).",
      "Proxies (forward and reverse) and TLS termination.",
      "CORS: Same-Origin Policy, simple vs preflight requests, and credential rules."
    ],
    languages: ["Go", "Python", "TypeScript", "Java"],
    codeSnippet: {
      language: "go",
      filename: "server.go",
      code: `package main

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
	http.ListenAndServe(":8080", nil)
}`
    }
  },
  {
    number: 2,
    slug: "02-routing-in-backend",
    title: "Routing in Backend",
    subtitle: "Trie-based prefix matching, parameter extraction, and route prioritization",
    module: "foundations",
    readingTime: "15 min read",
    description: "How high-performance routers (Radix trees, directed acyclic graphs) match thousands of endpoints in microseconds without linear scan overhead.",
    iconName: "GitBranch",
    abstract: "HTTP methods describe the what of a request, your intent. Routing describes the where: which resource on the server your intent is aimed at.",
    whyItExists: "Once a request arrives, something must map it to the right handler on the right resource. Routing is the layer that decides where intent is aimed, end to end.",
    keyConcepts: [
      "What (HTTP method / intent) vs Where (routing / target resource).",
      "Static routes vs dynamic parameter routes (:id, *filepath).",
      "Radix trees and Directed Acyclic Graphs (DAGs) for O(log N) or O(path length) lookups.",
      "Route prioritization, conflicting wildcard precedence, and trailing slash handling.",
      "Versioning strategies (URL path vs Accept header)."
    ],
    languages: ["Go", "Python", "TypeScript"],
    codeSnippet: {
      language: "python",
      filename: "router.py",
      code: `from fastapi import FastAPI

app = FastAPI()

@app.get("/api/v1/users/{user_id}")
def get_user(user_id: int):
    return {"user_id": user_id, "status": "active"}`
    }
  },
  {
    number: 3,
    slug: "03-serialization-and-deserialization",
    title: "Serialization & Deserialization",
    subtitle: "JSON, Protocol Buffers, MessagePack, and schema evolution",
    module: "foundations",
    readingTime: "16 min read",
    description: "Comparing text-based payloads against binary wire formats, reflection vs codegen, memory allocation profiles, and backward/forward compatibility.",
    iconName: "Cpu",
    abstract: "A JavaScript client and a Rust/Go server have nothing in common at data type levels. Serialization is how they talk across network boundaries.",
    whyItExists: "Different runtimes have disparate memory representations. To communicate, both sides convert native data structures to and from one agreed wire format.",
    keyConcepts: [
      "The cross-language data type barrier and wire formats.",
      "Text-based formats (JSON, XML) vs binary formats (Protocol Buffers, MessagePack).",
      "Reflection-based parsers vs compile-time code generation.",
      "Memory allocation profiles, CPU cost, and payload size trade-offs.",
      "Backward and forward compatibility during schema evolution."
    ],
    languages: ["Go", "Python", "Java"],
    codeSnippet: {
      language: "go",
      filename: "serialize.go",
      code: `package main

import (
	"encoding/json"
	"fmt"
)

type Event struct {
	ID   string \`json:"id"\`
	Type string \`json:"type"\`
}

func main() {
	e := Event{ID: "evt_991", Type: "user.signup"}
	data, _ := json.Marshal(e)
	fmt.Println(string(data))
}`
    }
  },
  {
    number: 4,
    slug: "04-authentication-and-authorization",
    title: "Authentication & Authorization",
    subtitle: "Sessions, JWTs, OAuth2/OIDC, RBAC, and ABAC",
    module: "foundations",
    readingTime: "22 min read",
    description: "Stateful cookies vs stateless tokens, cryptographic signature verification, token revocation strategies, and fine-grained permission models.",
    iconName: "Shield",
    abstract: "A first-principles walkthrough of the two ideas every backend touches daily: who are you (authentication) and what can you do (authorization).",
    whyItExists: "Every backend must securely establish identity before granting access to resources. We dissect stateful server sessions versus stateless cryptographically signed tokens.",
    keyConcepts: [
      "Authentication (who you are) vs Authorization (what you are allowed to do).",
      "Stateful server-side sessions vs stateless JSON Web Tokens (JWT).",
      "Cookie security flags (HttpOnly, Secure, SameSite) and XSS/CSRF defenses.",
      "OAuth 2.0 grant types and OpenID Connect (OIDC) identity tokens.",
      "Role-Based Access Control (RBAC) and Attribute-Based Access Control (ABAC)."
    ],
    languages: ["Go", "Python", "TypeScript"],
    codeSnippet: {
      language: "python",
      filename: "auth.py",
      code: `import jwt
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer

security = HTTPBearer()
SECRET_KEY = "super-secret-key-change-in-prod"

def verify_token(credentials = Security(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.PyJWTError:
        raise HTTPException(status_code=403, detail="Invalid token")`
    }
  },
  {
    number: 5,
    slug: "05-validations-and-transformations",
    title: "Validations & Transformations",
    subtitle: "Defensive boundaries, schema coercion, and sanitization",
    module: "foundations",
    readingTime: "14 min read",
    description: "Parsing untrusted input at the perimeter, fail-fast validation pipelines, custom validator composability, and type safety across network borders.",
    iconName: "CheckSquare",
    abstract: "The gate every piece of client data passes through before any business logic executes.",
    whyItExists: "Untrusted client data is the entry vector for injection, corruption, and crashes. Validation and coercion ensure type safety at the perimeter.",
    keyConcepts: [
      "Defensive perimeter validation vs domain business logic.",
      "Type coercion, sanitization, and trimming untrusted inputs.",
      "Fail-fast error aggregation (returning all validation errors at once).",
      "Composing declarative validation schemas (Pydantic, Zod, validator packages)."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "validate.py",
      code: `from pydantic import BaseModel, EmailStr, Field

class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=32)
    email: EmailStr
    age: int = Field(..., ge=18, le=120)`
    }
  },
  {
    number: 6,
    slug: "06-controllers-services-and-middlewares",
    title: "Controllers, Services & Middlewares",
    subtitle: "Separation of concerns, dependency injection, and onion architecture",
    module: "foundations",
    readingTime: "17 min read",
    description: "Structuring clean backend code: keeping HTTP routing out of business logic, orchestrating transaction boundaries, and composing request middleware chains.",
    iconName: "Layers",
    abstract: "How a single HTTP request travels inside your server — through routing, the three architectural layers, the middleware chain, and request context.",
    whyItExists: "Without strict layering, HTTP handling logic bleeds into database queries and business rules. Clean separation of concerns makes testing and refactoring sustainable.",
    keyConcepts: [
      "HTTP Controllers (transport handling, status codes, query parsing).",
      "Service Layer (pure business rules, orchestration, transaction management).",
      "Repository / Data Access Layer (SQL queries, ORMs).",
      "Middleware onion pattern (request in, next() callback, response out).",
      "Request Context propagation (cancellation, deadlines, tracing IDs)."
    ],
    languages: ["Go", "Python", "Java"],
    codeSnippet: {
      language: "go",
      filename: "middleware.go",
      code: `package main

import (
	"log"
	"net/http"
	"time"
)

func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		log.Printf("Started %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
		log.Printf("Completed in %v", time.Since(start))
	})
}`
    }
  },
  {
    number: 7,
    slug: "07-api-design-rest",
    title: "API Design (REST)",
    subtitle: "Resource modeling, idempotency, pagination, and HATEOAS",
    module: "foundations",
    readingTime: "19 min read",
    description: "Designing durable RESTful contracts: correct HTTP verb semantics, pagination patterns (cursor vs offset), rate limiting headers, and versioning trade-offs.",
    iconName: "FileText",
    abstract: "REST isn't a technology you install; it's a set of agreements that let millions of clients and servers interoperate without coordination.",
    whyItExists: "Unstructured APIs lead to fragile clients. RESTful design principles provide durable guidelines for resource naming, idempotency, pagination, and error envelopes.",
    keyConcepts: [
      "REST as an agreement on resource representation, not RPC over HTTP.",
      "Resource naming conventions (plural nouns, hierarchical nesting).",
      "Idempotency in PUT, DELETE, and safe POST operations with idempotency keys.",
      "Pagination strategies: offset-limit vs high-performance cursor pagination.",
      "Standardized error envelopes and HTTP status code discipline."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "rest.py",
      code: `from fastapi import FastAPI, Query

app = FastAPI()

@app.get("/api/v1/posts")
def list_posts(limit: int = Query(20, le=100), cursor: str | None = None):
    # Cursor-based pagination logic
    return {"data": [], "next_cursor": "eyJpZCI6MTAwfQ=="}`
    }
  },
  {
    number: 8,
    slug: "08-databases",
    title: "Databases",
    subtitle: "B-Trees, LSM-trees, ACID transactions, and isolation levels",
    module: "persistence",
    readingTime: "25 min read",
    description: "Under the hood of SQL and NoSQL engines: how disk pages, buffer pools, write-ahead logs (WAL), and MVCC concurrency control operate.",
    iconName: "Database",
    abstract: "Interacting with a database is the single most frequent thing a backend engineer does. This chapter builds the whole picture from disk up.",
    whyItExists: "RAM is volatile; data must survive power loss. Understanding disk pages, B-Trees, Write-Ahead Logs (WAL), and transaction isolation levels prevents subtle data corruptions.",
    keyConcepts: [
      "Disk storage, pages (8KB typically), buffer pools, and random vs sequential I/O.",
      "B-Trees vs LSM-Trees (Log-Structured Merge-Trees) write performance trade-offs.",
      "ACID guarantees: Atomicity, Consistency, Isolation, Durability via WAL.",
      "Transaction Isolation Levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable.",
      "Multi-Version Concurrency Control (MVCC) for non-blocking reads during writes."
    ],
    languages: ["Go", "Python", "SQL"],
    codeSnippet: {
      language: "sql",
      filename: "schema.sql",
      code: `CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);`
    }
  },
  {
    number: 9,
    slug: "09-caching",
    title: "Caching",
    subtitle: "Eviction policies, Redis patterns, cache stampedes, and consistency",
    module: "persistence",
    readingTime: "18 min read",
    description: "Write-through vs cache-aside, LRU/LFU eviction internals, dogpile prevention with probabilistic early expiration, and distributed locking.",
    iconName: "Zap",
    abstract: "Understanding the mechanism that makes high-performance backend systems fast, from Google Search to Netflix to Redis.",
    whyItExists: "Database queries scale linearly with disk I/O; caching in memory drops latency from milliseconds to microseconds. Knowing cache-aside, write-through, and stampede mitigation is vital.",
    keyConcepts: [
      "Caching patterns: Cache-Aside (Lazy Loading), Write-Through, Write-Behind.",
      "Eviction algorithms: LRU (Least Recently Used), LFU (Least Frequently Used), TTL expiration.",
      "Cache Stampede (Dogpile effect) and probabilistic early expiration (XFetch).",
      "Cache invalidation challenges and distributed locking with Redis (Redlock)."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "cache.py",
      code: `import redis

r = redis.Redis(host='localhost', port=6379, db=0)

def get_user_profile(user_id: str):
    cache_key = f"profile:{user_id}"
    cached = r.get(cache_key)
    if cached:
        return cached.decode('utf-8')

    # Fetch from database
    profile = fetch_from_db(user_id)
    r.setex(cache_key, 300, profile) # TTL 5 mins
    return profile`
    }
  },
  {
    number: 10,
    slug: "10-task-queues-and-background-jobs",
    title: "Task Queues & Background Jobs",
    subtitle: "Asynchronous processing, retries, exponential backoff, and DLQs",
    module: "persistence",
    readingTime: "16 min read",
    description: "Decoupling synchronous request cycles from heavy background work using Redis/Celery/BullMQ, idempotent job design, and dead-letter queues.",
    iconName: "Clock",
    abstract: "Why slow work belongs outside the request, and how a task queue moves it there safely.",
    whyItExists: "Synchronous HTTP endpoints must respond within hundreds of milliseconds. Sending emails, generating PDF reports, or processing payments must happen asynchronously.",
    keyConcepts: [
      "Decoupling synchronous request cycles from slow background work.",
      "Message brokers, job producers, queues, and worker consumers.",
      "Retries, exponential backoff, and jitter to prevent thundering herd recovery.",
      "Visibility timeouts and locking to prevent duplicate worker execution.",
      "Idempotent job design and Dead-Letter Queues (DLQs) for poisoned payloads."
    ],
    languages: ["Go", "Python", "TypeScript"],
    codeSnippet: {
      language: "go",
      filename: "worker.go",
      code: `package main

import (
	"context"
	"fmt"
	"time"
)

func ProcessJob(ctx context.Context, payload string) error {
	// Simulate retryable task
	fmt.Printf("Processing job payload: %s\\n", payload)
	time.Sleep(1 * time.Second)
	return nil
}`
    }
  },
  {
    number: 11,
    slug: "11-full-text-search-elasticsearch",
    title: "Full-Text Search (Elasticsearch)",
    subtitle: "Inverted indices, TF-IDF/BM25 scoring, tokenization, and analysis",
    module: "persistence",
    readingTime: "20 min read",
    description: "How search engines index millions of documents instantly: posting lists, term frequency, vector space models, and distributed query execution.",
    iconName: "Search",
    abstract: "Why ILIKE '%term%' cannot use a standard database index and what to build instead.",
    whyItExists: "Relational indexes fail on partial text matching or natural language queries. Search engines build inverted indices that map terms directly to document IDs.",
    keyConcepts: [
      "Why SQL `ILIKE '%term%'` causes full table scans.",
      "The Inverted Index: terms, posting lists, and positions.",
      "Tokenization, stemming, lowercase filtering, and text analysis analyzers.",
      "BM25 relevance scoring formula (frequency, inverse document frequency, length normalization).",
      "Postgres Full-Text Search vs dedicated distributed search (Elasticsearch / OpenSearch)."
    ],
    languages: ["Python", "Java", "Go"],
    codeSnippet: {
      language: "python",
      filename: "search.py",
      code: `from elasticsearch import Elasticsearch

es = Elasticsearch("http://localhost:9200")

def search_articles(query_str: str):
    response = es.search(
        index="articles",
        query={
            "match": {
                "content": query_str
            }
        }
    )
    return [hit["_source"] for hit in response["hits"]["hits"]]`
    }
  },
  {
    number: 12,
    slug: "12-error-handling-and-fault-tolerance",
    title: "Error Handling & Fault Tolerance",
    subtitle: "Circuit breakers, bulkheads, retries, and graceful degradation",
    module: "resilience",
    readingTime: "17 min read",
    description: "Defending against cascading failures in distributed backends: bulkhead isolation, circuit breaker state machines, and structured error envelopes.",
    iconName: "AlertTriangle",
    abstract: "Every backend fails; the difference is whether it fails loudly and recoverably or silently and expensively.",
    whyItExists: "In distributed architectures, one failing dependency can take down entire systems. Circuit breakers, bulkheads, and timeouts prevent cascading failures.",
    keyConcepts: [
      "The five classes of backend errors (Client error, Transient dependency failure, Programmer bug, Resource exhaustion, Fatal).",
      "Failing fast at startup when invalid configuration or database connection fails.",
      "Circuit Breaker state machines: Closed, Open, Half-Open.",
      "Bulkhead isolation (limiting concurrency per dependency).",
      "Global edge error handlers returning safe JSON error envelopes."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "go",
      filename: "circuit_breaker.go",
      code: `package main

import (
	"errors"
	"time"
)

type CircuitBreaker struct {
	failures int
	threshold int
	state string
	lastFail time.Time
}

func (cb *CircuitBreaker) Call(fn func() error) error {
	if cb.state == "OPEN" {
		if time.Since(cb.lastFail) > 30*time.Second {
			cb.state = "HALF-OPEN"
		} else {
			return errors.New("circuit breaker is OPEN")
		}
	}
	err := fn()
	if err != nil {
		cb.failures++
		cb.lastFail = time.Now()
		if cb.failures >= cb.threshold {
			cb.state = "OPEN"
		}
		return err
	}
	cb.failures = 0
	cb.state = "CLOSED"
	return nil
}`
    }
  },
  {
    number: 13,
    slug: "13-grpc-and-inter-service-communication",
    title: "gRPC & Inter-Service Communication",
    subtitle: "HTTP/2 multiplexing, protobuf contracts, and streamingRPCs",
    module: "resilience",
    readingTime: "19 min read",
    description: "High-performance internal service mesh communication: bi-directional streaming, strict schema contracts, deadlines, and load balancing across microservices.",
    iconName: "Radio",
    abstract: "A first-principles walkthrough of the RPC framework that powers the internals of Google, Netflix, Uber and modern microservice fleets.",
    whyItExists: "REST over JSON is too chatty and untyped for high-frequency internal microservice communication. gRPC leverages HTTP/2 multiplexing and Protocol Buffers for blazing-fast RPCs.",
    keyConcepts: [
      "Protocol Buffers (.proto) as a strict, strongly-typed interface contract.",
      "HTTP/2 transport layer: binary framing, multiplexed streams, flow control.",
      "The four gRPC communication shapes: Unary, Server Streaming, Client Streaming, Bi-directional Streaming.",
      "Deadlines and propagation across downstream microservice calls.",
      "Interceptors for logging, authentication, and tracing metrics."
    ],
    languages: ["Go", "Python", "Java"],
    codeSnippet: {
      language: "go",
      filename: "grpc_client.go",
      code: `// Protobuf service definition excerpt
// service UserService {
//     rpc GetUser (UserRequest) returns (UserResponse);
// }

package main

import (
	"context"
	"log"
)

func CallUserService(client UserServiceClient, userId string) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	resp, err := client.GetUser(ctx, &UserRequest{Id: userId})
	if err != nil {
		log.Fatalf("gRPC failed: %v", err)
	}
	log.Printf("User fetched: %s", resp.Name)
}`
    }
  },
  {
    number: 14,
    slug: "14-configuration-management",
    title: "Configuration Management",
    subtitle: "Environment variables, feature flags, hot-reload, and secrets",
    module: "resilience",
    readingTime: "13 min read",
    description: "Managing configuration safely across environments: precedence hierarchies, encrypted secret vaults, dynamic feature flags, and zero-downtime reloads.",
    iconName: "Settings",
    abstract: "The DNA of your application — how the same code behaves differently across environments without ever touching the codebase.",
    whyItExists: "Hardcoded configuration violates 12-factor app principles. Managing config via environment variables, configuration files, and secret vaults keeps deployments secure and adaptable.",
    keyConcepts: [
      "The 12-factor configuration rule: store config in environment variables.",
      "Precedence hierarchy (CLI flags > Env vars > Config files > Defaults).",
      "Secret management vaults (HashiCorp Vault, AWS Secrets Manager, encrypted K8s secrets).",
      "Dynamic feature flags for zero-downtime feature rollouts."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "config.py",
      code: `import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    redis_url: str = "redis://localhost:6379"
    jwt_secret: str
    debug_mode: bool = False

    class Config:
        env_file = ".env"

settings = Settings()`
    }
  },
  {
    number: 15,
    slug: "15-logging-and-observability",
    title: "Logging & Observability",
    subtitle: "Structured logs, Prometheus metrics, distributed tracing, and OpenTelemetry",
    module: "resilience",
    readingTime: "21 min read",
    description: "The three pillars of observability: correlation IDs, span propagation across RPC boundaries, high-cardinality metrics, and log aggregation pipelines.",
    iconName: "Activity",
    abstract: "You cannot fix what you cannot see. The three pillars of observability explained from first principles.",
    whyItExists: "When systems fail at scale, printf debugging is impossible. Correlated structured logs, time-series metrics, and distributed traces give engineers X-ray vision into running systems.",
    keyConcepts: [
      "The Three Pillars: Logs (events), Metrics (aggregates), Traces (causal request paths).",
      "Structured logging (JSON format, timestamp, log levels, correlation ID).",
      "Prometheus metrics model: counters, gauges, histograms, and summary metrics.",
      "Distributed tracing & OpenTelemetry: trace IDs, span IDs, and baggage propagation across HTTP/gRPC boundaries."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "go",
      filename: "telemetry.go",
      code: `package main

import (
	"log/slog"
	"os"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	logger.Info("incoming request",
		slog.String("method", "POST"),
		slog.String("path", "/api/v1/checkout"),
		slog.String("correlation_id", "req_abc123"),
	)
}`
    }
  },
  {
    number: 16,
    slug: "16-graceful-shutdown",
    title: "Graceful Shutdown",
    subtitle: "Signal trapping, connection draining, and zero-downtime deploys",
    module: "resilience",
    readingTime: "12 min read",
    description: "Preventing dropped requests during rolling deploys: trapping SIGTERM, stopping ingress listeners, finishing in-flight transactions, and closing database pools.",
    iconName: "Power",
    abstract: "Teaching your backend good manners — how to finish ongoing work, clean up after itself, and close the door politely instead of slamming it shut.",
    whyItExists: "When Kubernetes or an orchestrator terminates a pod during rolling updates, abrupt process killing drops active TCP connections. Graceful shutdown drains requests cleanly.",
    keyConcepts: [
      "Trapping OS termination signals (`SIGTERM` vs `SIGINT`).",
      "Stopping new incoming HTTP connections while draining active in-flight requests.",
      "Closing database connection pools and background worker loops safely.",
      "Readiness and liveness probe coordination during rollout phases."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "go",
      filename: "shutdown.go",
      code: `package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	srv := &http.Server{Addr: ":8080"}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("listen: %s\n", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutdown server gracefully...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}
	log.Println("Server exiting.")
}`
    }
  },
  {
    number: 17,
    slug: "17-backend-security",
    title: "Backend Security",
    subtitle: "OWASP Top 10, SQL injection, SSRF, rate limiting, and cryptography",
    module: "resilience",
    readingTime: "24 min read",
    description: "Hardening backend systems against common attack vectors: parameterized queries, SSRF prevention proxies, HMAC signatures, and timing attack defenses.",
    iconName: "Lock",
    abstract: "Almost every attack is the same mistake: data from a user being treated as code or as trusted.",
    whyItExists: "Security cannot be bolted on afterward; it must be built into every database query, input parser, and outbound HTTP client from first principles.",
    keyConcepts: [
      "SQL Injection & Parameterized queries.",
      "Server-Side Request Forgery (SSRF) in webhook dispatchers and fetchers.",
      "Broken Object Level Authorization (BOLA / IDOR) and multi-tenant isolation.",
      "Rate limiting algorithms (Token Bucket, Leaky Bucket, Sliding Window).",
      "Cryptographic password hashing (Argon2id, bcrypt) and constant-time string comparisons."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "security.py",
      code: `import hmac
import hashlib

def verify_webhook_signature(payload_bytes: bytes, signature_header: str, secret: str) -> bool:
    computed = hmac.new(secret.encode('utf-8'), payload_bytes, hashlib.sha256).hexdigest()
    # Constant-time comparison to prevent timing attacks
    return hmac.compare_digest(f"sha256={computed}", signature_header)`
    }
  },
  {
    number: 18,
    slug: "18-scaling-and-performance-part-1",
    title: "Scaling & Performance (Part 1)",
    subtitle: "Load balancing algorithms, horizontal scaling, and connection pooling",
    module: "resilience",
    readingTime: "18 min read",
    description: "Distributed load distribution: round-robin, least connections, consistent hashing, proxy architectures (Nginx/Envoy), and database connection pool tuning.",
    iconName: "TrendingUp",
    abstract: "What 'fast' actually means and how to measure and achieve it.",
    whyItExists: "Performance optimization without profiling is guessing. Understanding latency percentiles (p50, p99, p99.9), N+1 query elimination, and connection pool sizing solves 90% of scaling bottlenecks.",
    keyConcepts: [
      "Latency percentiles (p50, p95, p99) vs arithmetic means.",
      "Load balancing algorithms (Round Robin, Least Connections, Consistent Hashing).",
      "Database connection pool sizing (Max connections = (Core count * 2) + effective disk spindles).",
      "Eliminating N+1 database query antipatterns via batching and JOINs."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "go",
      filename: "pool.go",
      code: `package main

import (
	"context"
	"database/sql"
	"time"
)

func ConfigurePool(db *sql.DB) {
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)
	db.SetConnMaxIdleTime(1 * time.Minute)
}`
    }
  },
  {
    number: 19,
    slug: "19-scaling-and-performance-part-2",
    title: "Scaling & Performance (Part 2)",
    subtitle: "Database sharding, read replicas, partitioning, and CDN caching",
    module: "resilience",
    readingTime: "20 min read",
    description: "Scaling data tiers beyond single servers: horizontal sharding strategies, range vs hash partitioning, read replica lag, and static asset CDN offloading.",
    iconName: "Server",
    abstract: "Scaling data tiers beyond a single machine.",
    whyItExists: "When a single database instance runs out of CPU or disk IOPS, horizontal scaling (read replicas, sharding, and CDN edge caching) becomes mandatory.",
    keyConcepts: [
      "Read replicas and dealing with replication lag.",
      "Database sharding: range-based vs hash-based partitioning strategies.",
      "Consistent hashing rings for distributed cache and database clusters.",
      "CDN static asset offloading and edge computing."
    ],
    languages: ["Python", "Go"],
    codeSnippet: {
      language: "python",
      filename: "sharding.py",
      code: `import hashlib

def get_shard_db_connection(user_id: str, total_shards: int = 4):
    hash_val = int(hashlib.md5(user_id.encode('utf-8')).hexdigest(), 16)
    shard_index = hash_val % total_shards
    return f"postgresql://db_shard_{shard_index}:5432/main"`
    }
  },
  {
    number: 20,
    slug: "20-concurrency-and-parallelism",
    title: "Concurrency & Parallelism",
    subtitle: "Goroutines, async/await, worker pools, mutexes, and deadlocks",
    module: "resilience",
    readingTime: "22 min read",
    description: "Mastering concurrent execution: thread pools vs green threads, CSP vs actor models, mutex contention, race conditions, and non-blocking I/O event loops.",
    iconName: "Share2",
    abstract: "Why a backend spends most of its life waiting, and the models built to stop wasting that time.",
    whyItExists: "Network I/O is slow. Concurrency models (epoll event loops, Go green threads, Python asyncio) allow handling tens of thousands of simultaneous connections on minimal hardware.",
    keyConcepts: [
      "OS threads vs green threads (Goroutines) vs Event Loops (Node.js/Python asyncio).",
      "Concurrency vs Parallelism.",
      "Race conditions, data hazards, mutex locks, and deadlocks (Coffman conditions).",
      "Worker pool patterns and bounded concurrency semaphores."
    ],
    languages: ["Go", "Python", "TypeScript"],
    codeSnippet: {
      language: "go",
      filename: "worker_pool.go",
      code: `package main

import (
	"fmt"
	"sync"
)

func worker(id int, jobs <-chan int, results chan<- int) {
	for j := range jobs {
		fmt.Printf("Worker %d started job %d\\n", id, j)
		results <- j * 2
	}
}

func main() {
	jobs := make(chan int, 100)
	results := make(chan int, 100)

	for w := 1; w <= 3; w++ {
		go worker(w, jobs, results)
	}

	for j := 1; j <= 5; j++ {
		jobs <- j
	}
	close(jobs)
}`
    }
  },
  {
    number: 21,
    slug: "21-docker-k8s-and-ci-cd",
    title: "Docker, K8s & CI/CD",
    subtitle: "Containerization, cgroups, Kubernetes pods/services, and automated pipelines",
    module: "production",
    readingTime: "23 min read",
    description: "Packaging and orchestrating microservices: Linux cgroups & namespaces, Docker multi-stage builds, Kubernetes deployments/probes, and GitOps CI/CD pipelines.",
    iconName: "Box",
    abstract: "A first-principles walkthrough of how backend code gets packaged and run in production.",
    whyItExists: "'It works on my machine' is solved by Linux namespaces and cgroups. Containerization and orchestration ensure reproducible deployments from laptop to cluster.",
    keyConcepts: [
      "Linux container primitives: namespaces (isolation) and cgroups (resource limits).",
      "Docker multi-stage builds for minimal, secure production container images.",
      "Kubernetes Architecture: Pods, Deployments, Services, Ingress, and ConfigMaps.",
      "Liveness, readiness, and startup probes for zero-downtime traffic routing.",
      "CI/CD pipelines, automated testing, and GitOps deployment workflows."
    ],
    languages: ["Dockerfile", "YAML", "Go"],
    codeSnippet: {
      language: "dockerfile",
      filename: "Dockerfile",
      code: `FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -o /bin/server ./cmd/server

FROM alpine:3.21
COPY --from=builder /bin/server /bin/server
EXPOSE 8080
CMD ["/bin/server"]`
    }
  },
  {
    number: 22,
    slug: "22-automated-testing",
    title: "Automated Testing",
    subtitle: "Unit, integration, contract testing, fuzzing, and testcontainers",
    module: "production",
    readingTime: "17 min read",
    description: "Building robust test suites: test pyramid, mocking vs real integration containers (Testcontainers), API contract testing (Pact), and property-based fuzzing.",
    iconName: "CheckCircle",
    abstract: "How backend engineers verify their systems, from a single unit test to tests in the deployment pipeline.",
    whyItExists: "Automated tests provide safety rails for refactoring. Understanding unit tests, integration tests with Testcontainers, and contract testing prevents regressions.",
    keyConcepts: [
      "The Test Pyramid: Unit tests, Integration tests, End-to-end tests.",
      "Testcontainers: spinning up real PostgreSQL and Redis instances in integration tests.",
      "API contract testing between microservices.",
      "Property-based testing and fuzzing edge-case inputs."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "python",
      filename: "test_api.py",
      code: `import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "success"`
    }
  },
  {
    number: 23,
    slug: "23-message-brokers-and-kafka",
    title: "Message Brokers & Kafka",
    subtitle: "Event-driven architecture, partitions, consumer groups, and offset management",
    module: "production",
    readingTime: "25 min read",
    description: "Deep dive into Apache Kafka: immutable commit logs, broker replication, partition assignment strategies, consumer rebalancing, and exactly-once semantics.",
    iconName: "Layers",
    abstract: "The distributed event-streaming platform that backs the nervous systems of LinkedIn, Uber, Netflix and fintech fleets.",
    whyItExists: "Synchronous HTTP calls couple services tightly. Apache Kafka provides a durable, distributed append-only commit log enabling asynchronous event-driven architectures.",
    keyConcepts: [
      "Append-only commit logs, topics, and partition distribution.",
      "Consumer groups, offset tracking, and consumer rebalancing protocols.",
      "Delivery semantics: At-least-once, At-most-once, Exactly-once processing.",
      "The Transactional Outbox pattern and Change Data Capture (CDC) with Debezium."
    ],
    languages: ["Go", "Python"],
    codeSnippet: {
      language: "go",
      filename: "kafka_producer.go",
      code: `package main

import (
	"context"
	"fmt"
	"github.com/segmentio/kafka-go"
)

func ProduceEvent(topic, message string) error {
	conn, err := kafka.LeaderOf(context.Background(), "tcp", "localhost:9092", topic, 0)
	if err != nil {
		return err
	}
	defer conn.Close()

	conn.WriteMessages(kafka.Message{Value: []byte(message)})
	fmt.Println("Event published successfully")
	return nil
}`
    }
  },
  {
    number: 24,
    slug: "24-websockets-and-real-time",
    title: "WebSockets & Real-Time",
    subtitle: "Persistent connections, heartbeat protocols, and pub/sub backplanes",
    module: "production",
    readingTime: "19 min read",
    description: "Building bidirectional real-time systems: HTTP upgrade handshakes, frame framing, connection state management, Redis pub/sub scaling across multiple server instances.",
    iconName: "Radio",
    abstract: "Why HTTP's request-response shape can't push, and how WebSockets and real-time backplanes solve it.",
    whyItExists: "HTTP cannot initiate server-to-client pushes. WebSockets establish persistent full-duplex TCP connections for chat apps, live collaboration, and financial tickers.",
    keyConcepts: [
      "HTTP Upgrade handshake (`Connection: Upgrade`, `Sec-WebSocket-Key`).",
      "WebSocket framing, masking, and ping/pong heartbeat health checks.",
      "Scaling stateful connections across multiple backend nodes using a Redis Pub/Sub backplane."
    ],
    languages: ["Go", "Python", "TypeScript"],
    codeSnippet: {
      language: "go",
      filename: "websocket.go",
      code: `package main

import (
	"log"
	"net/http"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

func handleWS(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	for {
		messageType, msg, err := conn.ReadMessage()
		if err != nil {
			break
		}
		conn.WriteMessage(messageType, msg)
	}
}`
    }
  },
  {
    number: 25,
    slug: "25-openapi-and-docs",
    title: "OpenAPI & Docs",
    subtitle: "Specification-driven development, code generation, and interactive portals",
    module: "production",
    readingTime: "14 min read",
    description: "API contracts as source of truth: OpenAPI 3.1 specification, automated SDK code generation, contract validation middleware, and interactive developer documentation.",
    iconName: "BookOpen",
    abstract: "An API without documentation is a rumor, not an interface.",
    whyItExists: "Prose documentation drifts from code. OpenAPI specs serve as the single source of truth for generating SDKs, mock servers, and interactive developer portals.",
    keyConcepts: [
      "OpenAPI 3.1 specification structure (paths, operations, components, schemas).",
      "Specification-first vs Code-first development workflows.",
      "Automated client SDK generation (TypeScript, Python, Go clients).",
      "Interactive documentation portals (Swagger UI, Redoc)."
    ],
    languages: ["YAML", "Python", "TypeScript"],
    codeSnippet: {
      language: "yaml",
      filename: "openapi.yaml",
      code: `openapi: 3.1.0
info:
  title: Backend First Principles API
  version: 1.0.0
paths:
  /api/v1/health:
    get:
      summary: Health check endpoint
      responses:
        '200':
          description: OK`
    }
  },
  {
    number: 26,
    slug: "26-ai-agents-and-loop-engineering",
    title: "AI Agents & Loop Engineering",
    subtitle: "LLM tool use, prompt chaining, ReAct loops, and agent backends",
    module: "production",
    readingTime: "21 min read",
    description: "Engineering robust backend systems for LLM applications: agentic tool-use loops, conversation state management, streaming SSE responses, rate limiting, and cost guardrails.",
    iconName: "Cpu",
    abstract: "An AI agent is not a prompt with a loop around it. It is a bounded backend workflow.",
    whyItExists: "Building production LLM agents requires treating LLMs as stochastic processors within strict backend execution loops (ReAct, tool calling, state checkpoints).",
    keyConcepts: [
      "Agent workflow loop: Observe state -> Choose action -> Execute tool -> Evaluate result.",
      "OpenAI / Anthropic tool calling and JSON schema argument validation.",
      "State checkpoints, conversation persistence, and LangGraph multi-agent orchestration.",
      "Streaming responses via Server-Sent Events (SSE) and token budgeting / rate limiting."
    ],
    languages: ["Python", "TypeScript"],
    codeSnippet: {
      language: "python",
      filename: "agent_loop.py",
      code: `import openai

client = openai.OpenAI()

def run_agent_turn(messages):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=messages,
        tools=[{
            "type": "function",
            "function": {
                "name": "query_database",
                "parameters": {"type": "object", "properties": {"sql": {"type": "string"}}}
            }
        }]
    )
    return response.choices[0].message`
    }
  },
  {
    number: 27,
    slug: "27-url-shortener-system-design",
    title: "URL Shortener System Design",
    subtitle: "End-to-end synthesis: hashing, database selection, caching, and scaling",
    module: "production",
    readingTime: "26 min read (Capstone)",
    description: "Capstone system design synthesis: capacity estimation, Base62 encoding vs cryptographic hashing, distributed counter generation, cache tiering, and high-availability architecture.",
    iconName: "Compass",
    abstract: "Building a scalable URL shortener from first principles.",
    whyItExists: "Our capstone chapter synthesizes all 26 preceding chapters into a real-world system design problem: handling millions of short-link redirects per second with low latency.",
    keyConcepts: [
      "Capacity estimation (QPS calculation, storage estimation for 5 years).",
      "Base62 encoding vs MD5/SHA256 hashing (collision resolution).",
      "Distributed unique ID generation (Snowflake IDs, Redis atomic counters).",
      "Caching hot redirect keys with Redis and fallback database tiering."
    ],
    languages: ["Go", "Python", "SQL"],
    codeSnippet: {
      language: "go",
      filename: "shortener.go",
      code: `package main

import (
	"math/rand"
)

const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

func EncodeBase62(id uint64) string {
	if id == 0 {
		return string(charset[0])
	}
	var encoded []byte
	for id > 0 {
		encoded = append([]byte{charset[id%62]}, encoded...)
		id /= 62
	}
	return string(encoded)
}`
    }
  }
];

export function getChapterBySlug(slug: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.slug === slug);
}

export function getAdjacentChapters(slug: string) {
  const index = CHAPTERS.findIndex((c) => c.slug === slug);
  if (index === -1) return { prev: undefined, next: undefined };
  return {
    prev: index > 0 ? CHAPTERS[index - 1] : undefined,
    next: index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : undefined,
  };
}
