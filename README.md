# Backend from First Principles

A rigorous, illustration-rich 27-chapter reference website exploring the machinery beneath modern backend engineering—built with Next.js App Router, TypeScript, and Tailwind CSS.

## Curriculum Modules

- **Module I: Core Protocols & Interfaces** (Chapters 01–07)
  - 01: HTTP & CORS
  - 02: Routing in Backend
  - 03: Serialization & Deserialization
  - 04: Authentication & Authorization
  - 05: Validations & Transformations
  - 06: Controllers, Services & Middlewares
  - 07: API Design (REST)

- **Module II: Storage, Caching & Retrieval** (Chapters 08–11)
  - 08: Databases (B-Trees, LSM-trees, ACID, MVCC)
  - 09: Caching (Redis, eviction policies, stampede prevention)
  - 10: Task Queues & Background Jobs (Retries, backoff, DLQs)
  - 11: Full-Text Search (Elasticsearch, inverted indices, BM25)

- **Module III: Reliability, Scaling & Distributed Systems** (Chapters 12–20)
  - 12: Error Handling & Fault Tolerance
  - 13: gRPC & Inter-Service Communication
  - 14: Configuration Management
  - 15: Logging & Observability (OpenTelemetry, Prometheus)
  - 16: Graceful Shutdown & Zero-Downtime Deploys
  - 17: Backend Security (OWASP Top 10, SSRF, Rate Limiting)
  - 18: Scaling & Performance (Part 1 - Load balancing & pooling)
  - 19: Scaling & Performance (Part 2 - Sharding & replicas)
  - 20: Concurrency & Parallelism

- **Module IV: Production Engineering & Architecture** (Chapters 21–27)
  - 21: Docker, K8s & CI/CD
  - 22: Automated Testing & Testcontainers
  - 23: Message Brokers & Kafka (Partitions, consumer groups)
  - 24: WebSockets & Real-Time
  - 25: OpenAPI & Specification-Driven Docs
  - 26: AI Agents & Loop Engineering (ReAct, tool use)
  - 27: URL Shortener System Design (Capstone)

## Key Features

- **Editorial Warm Design**: Custom typography, generous whitespace, and a polished field-manual reading experience.
- **Original Mascot ("Pkt")**: An interactive backend packet robot guiding readers through complex machinery.
- **Custom Technical Diagrams**: Hand-crafted SVG diagrams explaining request lifecycles, middleware pipelines, database internals, and caching.
- **Lightning-Fast Search**: Cmd+K search modal with instant chapter indexing and fuzzy matching.
- **Light & Dark Mode**: Seamless theme switching with system preference detection and persistence.
- **Runnable Code Examples**: Multi-language snippets (Go, Python, TypeScript) with syntax highlighting and copy buttons.

## Getting Started

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment on Vercel

The easiest way to deploy this reference manual is via the [Vercel Platform](https://vercel.com/new).

```bash
npm run build
```
