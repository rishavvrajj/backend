import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter27() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 27 / Capstone</span>
        <h2 id="url-shortener-system-design" className="text-3xl font-serif font-bold text-foreground">
          URL Shortener System Design (Capstone): Scaling to Millions of Redirects per Second
        </h2>
      </div>

      <p>
        Our capstone chapter synthesizes all 26 preceding chapters into a real-world, end-to-end system design problem: building a scalable URL shortener (like TinyURL or Bitly) capable of handling millions of short-link redirects per second with ultra-low latency.
      </p>

      <p>
        We integrate capacity estimation, Base62 encoding algorithms, distributed unique ID generation (Snowflake IDs), Redis caching tiering, database sharding, and high-availability HTTP routing into a cohesive, production-ready architecture.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">CAPSTONE ARCHITECTURE SYNTHESIS</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Traffic Estimation:</strong> 100M daily active writes, 10B daily reads (100:1 read/write ratio).</div>
          <div><strong>Redirect Tier:</strong> Global CDN + Redis in-memory cache layer (&lt;5ms latency).</div>
          <div><strong>ID Generation:</strong> Distributed Snowflake IDs or atomic counters.</div>
          <div><strong>Persistence:</strong> Sharded PostgreSQL / NoSQL key-value store with WAL backups.</div>
        </div>
      </div>

      <h3 id="capacity-estimation-and-qps" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Capacity Estimation & QPS Calculations
      </h3>
      <p>
        System design begins with rigorous back-of-the-envelope estimations:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Write QPS:</strong> 100 million new URLs created per month $\approx$ 40 writes per second.</li>
        <li><strong>Read QPS (100:1 ratio):</strong> 4,000 requests per second (peak traffic burst to 20,000 QPS).</li>
        <li><strong>Storage Estimation (5 Years):</strong> 100M URLs/month * 60 months = 6 billion URLs. At 500 bytes per record $\approx$ 3 TB of total database storage.</li>
      </ul>

      <h3 id="encoding-strategies-base62-vs-hashing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Encoding Strategies: Base62 vs Cryptographic Hashing
      </h3>
      <p>
        To convert a unique numeric ID into a compact short URL string (e.g., `https://sho.rt/3f8k2`), we use <strong>Base62 encoding</strong> (`a-z`, `A-Z`, `0-9`). Base62 avoids ambiguous characters like `0` and `O`.
      </p>

      <h3 id="production-implementations-go-base62-encoder" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Production Implementation: Go Base62 Encoder
      </h3>
      <p>
        Below is an idiomatic Go implementation of Base62 encoding and decoding.
      </p>

      <CodeBlock
        language="go"
        filename="base62.go"
        code={`package main

import (
	"errors"
	"strings"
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
}

func DecodeBase62(s string) (uint64, error) {
	var id uint64 = 0
	for _, char := range s {
		index := strings.IndexRune(charset, char)
		if index == -1 {
			return 0, errors.New("invalid character in short URL")
		}
		id = id*62 + uint64(index)
	}
	return id, nil
}`}
      />

      <h3 id="caching-and-high-availability-architecture" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Caching and High-Availability Architecture
      </h3>
      <p>
        Because redirects account for 99% of traffic, putting a Redis caching tier in front of the database is mandatory. When a user requests `/3f8k2`:
      </p>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85">
        <li>Check Redis cache. If hit, return HTTP 301 Redirect immediately (&lt;2ms).</li>
        <li>If cache miss, query sharded database, populate Redis cache, and return HTTP 301.</li>
      </ol>

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Phishing & Malware Protection:</strong> Integrate URL reputation checking APIs (Google Safe Browsing) during short-link creation to block malicious redirect destinations.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li>HTTP 301 (Permanent Redirect) allows browsers to cache redirects locally, offloading future traffic entirely from the backend. HTTP 302 (Temporary Redirect) ensures analytics counters log every click accurately.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Redis Cache Outage:</strong> If Redis fails, 20,000 QPS hits the database directly, causing connection exhaustion. <em>Mitigation:</em> Use Redis cluster replication with automatic failover and circuit breakers.</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Testing Strategies
      </h3>
      <p>
        Perform end-to-end integration tests using Testcontainers (PostgreSQL + Redis) verifying redirect flows, cache population, expiration TTLs, and collision handling.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Capstone Production Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Deploy behind global Anycast DNS and edge CDNs to minimize redirect latency worldwide.</li>
          <li>Implement rate limiting on the short-link creation endpoint to prevent spam and resource exhaustion.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Base62 Encoding</dt>
          <dd className="text-foreground/80">Encoding scheme using 62 alphanumeric characters (`a-z`, `A-Z`, `0-9`) to compress numeric IDs.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">HTTP 301 Redirect</dt>
          <dd className="text-foreground/80">Permanent redirect instructing browsers to cache the destination URL locally.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        11. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>How do capacity estimations for read-heavy systems differ from write-heavy systems in system design interviews?</li>
        <li>Why is Base62 encoding preferred over MD5 hashing for generating short URL paths?</li>
        <li>How does a Redis caching tier protect backend databases during traffic spikes in a URL shortener?</li>
        <li>What are the trade-offs between HTTP 301 (Permanent) and HTTP 302 (Temporary) redirects in click analytics?</li>
        <li>How do distributed unique ID generators (like Snowflake IDs) prevent ID collisions across clustered microservices?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        12. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>System Design Interview – An insider's guide (Alex Xu).</li>
        <li>Designing Data-Intensive Applications (Martin Kleppmann).</li>
        <li>RFC 7231: HTTP/1.1 Semantics and Content (Redirection 3xx).</li>
      </ul>
    </>
  );
}
