import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter9() {
  return (
    <>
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
      ) :
    </>
  );
}
