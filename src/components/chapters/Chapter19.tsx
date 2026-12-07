import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter19() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 19 / Resilience</span>
        <h2 id="scaling-and-performance-part-2" className="text-3xl font-serif font-bold text-foreground">
          Scaling & Performance (Part 2): Sharding, Read Replicas & CDN Offloading
        </h2>
      </div>

      <p>
        When a single database server hits hardware ceilings—running out of CPU cores, memory bandwidth, or disk IOPS despite vertical scaling (scale-up)—the architecture must transition to horizontal scaling (scale-out). Distributing data and read traffic across multiple machines introduces profound distributed systems challenges: replication lag, distributed transactions, sharding key skew, and eventual consistency.
      </p>

      <p>
        This chapter examines how production systems scale their data tiers beyond single instances: master-replica replication topologies, hash-based vs range-based database sharding, consistent hashing rings, and edge CDN offloading.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">DATA TIER SCALING TOPOLOGIES</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Read Replicas:</strong> Offloading heavy SELECT queries, accepting asynchronous replication lag.</div>
          <div><strong>Sharding:</strong> Partitioning rows across independent database nodes by a shard key.</div>
          <div><strong>Consistent Hashing:</strong> Distributing keys across nodes with minimal reshuffling on topology changes.</div>
          <div><strong>CDNs:</strong> Caching static assets at edge POPs globally to protect origin servers.</div>
        </div>
      </div>

      <h3 id="consistent-hashing-rings" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Consistent Hashing Rings & Virtual Nodes
      </h3>
      <p>
        When adding or removing nodes in a sharded cache or database cluster using simple modulo hashing (`key % N`), almost every key maps to a new server, causing a complete cache stampede or mass migration.
      </p>
      <p>
        <strong>Consistent Hashing</strong> maps both servers and data keys onto an imaginary circular ring (0 to 2^32 - 1). A key is stored on the first server encountered when moving clockwise around the ring. To prevent uneven distribution, physical servers are represented as multiple <em>virtual nodes</em> distributed across the ring. When a server joins or leaves, only a fraction of keys (1/N) must be migrated.
      </p>

      <CodeBlock
        language="python"
        filename="sharding_router.py"
        code={`import hashlib

class DatabaseRouter:
    def __init__(self, shard_connections: list[str]):
        self.shards = shard_connections
        self.total_shards = len(shard_connections)

    def get_shard_connection(self, tenant_id: str) -> str:
        hash_digest = hashlib.md5(tenant_id.encode('utf-8')).hexdigest()
        hash_int = int(hash_digest, 16)
        shard_index = hash_int % self.total_shards
        return self.shards[shard_index]`}
      />

      <Callout type="tip" title="Data Tier Scaling Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Choose a robust sharding key with high cardinality to prevent hotspotting.</li>
          <li>Offload static assets to cloud object storage behind a global CDN.</li>
        </ul>
      </Callout>
    </>
  );
}
