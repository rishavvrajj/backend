import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter18() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 18 / Resilience</span>
        <h2 id="scaling-and-performance-part-1" className="text-3xl font-serif font-bold text-foreground">
          Scaling & Performance (Part 1): Load Balancing, Connection Pools & Latency Percentiles
        </h2>
      </div>

      <p>
        Performance optimization without empirical measurement is pure guesswork. When a backend system slows under load, engineers often blame hardware or language speed while overlooking architectural bottlenecks: unindexed database queries, bloated connection pools, tail latency spikes, or poorly distributed load balancers.
      </p>

      <p>
        This chapter establishes first-principles rigor around backend performance. We examine why arithmetic mean latency is misleading, how load balancers distribute traffic, how to size database connection pools using Little&apos;s Law, and how to eliminate the infamous N+1 query antipattern.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">LATENCY PERCENTILE DISTRIBUTION</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>p50 (Median):</strong> What the typical user experiences under normal conditions.</div>
          <div><strong>p95 / p99 (Tail Latency):</strong> What concurrent heavy users or edge requests experience.</div>
          <div><strong>Little&apos;s Law:</strong> L = lambda * W (Concurrency = Arrival Rate * Average Latency).</div>
          <div><strong>Connection Pools:</strong> Bounded concurrency preventing DB socket starvation.</div>
        </div>
      </div>

      <h3 id="why-averages-lie-latency-percentiles" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Why Averages Lie: Latency Percentiles (p50, p99, p99.9)
      </h3>
      <p>
        If your server handles 10,000 requests, 9,999 of which take 5ms, but 1 request takes 10 seconds due to a garbage collection pause or database lock wait, the arithmetic mean latency is misleading. To management, averages look pristine. But to the user whose request hit that tail latency, the app is completely broken.
      </p>

      <h3 id="database-connection-pool-tuning" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Database Connection Pool Tuning & Little&apos;s Law
      </h3>
      <p>
        Opening a fresh TCP connection and performing a TLS handshake plus database authentication for every HTTP request adds 10–50ms of latency and exhausts database file descriptors. Connection pools maintain a set of open, reusable sockets.
      </p>

      <CodeBlock
        language="go"
        filename="db_pool_config.go"
        code={`package main

import (
	"database/sql"
	"time"
)

func ConfigureConnectionPool(db *sql.DB) {
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(30 * time.Minute)
	db.SetConnMaxIdleTime(5 * time.Minute)
}`}
      />

      <Callout type="tip" title="Performance Tuning Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Monitor database pool saturation metrics.</li>
          <li>Set up Prometheus alerts when p99 request latency exceeds 500ms.</li>
        </ul>
      </Callout>
    </>
  );
}
