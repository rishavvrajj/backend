import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter20() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 20 / Resilience</span>
        <h2 id="concurrency-and-parallelism" className="text-3xl font-serif font-bold text-foreground">
          Concurrency & Parallelism: Green Threads, Event Loops, Mutexes & Deadlocks
        </h2>
      </div>

      <p>
        Modern backend services handle tens of thousands of simultaneous requests. Network I/O is notoriously slow; waiting for a database query or external API call to return takes millions of CPU cycles. If a server dedicated one heavyweight OS thread per connection (the classic Apache prefork model), memory would exhaust within a few thousand requests due to per-thread stack allocations (typically 1MB to 2MB each).
      </p>

      <p>
        Understanding concurrency models—operating system threads, cooperative green threads (Go goroutines), and asynchronous event loops (Node.js, Python asyncio)—along with synchronization primitives (mutexes, semaphores, channels) and deadlocks (Coffman conditions) is essential for writing high-throughput, bug-free backend code.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">CONCURRENCY MODELS COMPARED</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>OS Threads:</strong> Heavyweight (1-2MB stack), kernel-scheduled, limited scale (&lt;10k).</div>
          <div><strong>Green Threads (Go):</strong> Lightweight (~2KB stack), M:N user-space scheduler, millionsable.</div>
          <div><strong>Event Loops (Asyncio):</strong> Single-threaded non-blocking event multiplexing (epoll/kqueue).</div>
          <div><strong>Synchronization:</strong> Mutexes, read-write locks, channels, semaphores, atomic operations.</div>
        </div>
      </div>

      <h3 id="concurrency-vs-parallelism" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Concurrency vs Parallelism
      </h3>
      <p>
        While often used interchangeably, they describe distinct concepts:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Concurrency</strong> is about <em>structure</em>: dealing with lots of things at once. A single-core CPU can execute concurrent tasks by interleaving execution slices (time-slicing).</li>
        <li><strong>Parallelism</strong> is about <em>execution</em>: doing lots of things at the exact same physical instant across multiple CPU cores.</li>
      </ul>

      <h3 id="concurrency-models-threads-green-threads-and-event-loops" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Concurrency Models: Threads, Green Threads & Event Loops
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>OS Threads:</strong> Managed directly by the operating system kernel. Context switching between threads requires saving CPU registers and flushing instruction caches, introducing overhead.</li>
        <li><strong>Green Threads (Goroutines):</strong> Managed in user-space by language runtimes (e.g., Go's M:N scheduler). Starting with a tiny 2KB stack that dynamically grows/shrinks, applications can spawn millions of goroutines concurrently.</li>
        <li><strong>Event Loops (Python Asyncio / Node.js):</strong> Single-threaded execution loop powered by kernel notification facilities (`epoll` on Linux, `kqueue` on macOS). I/O operations are non-blocking; callbacks or async/await syntax resume execution when data arrives.</li>
      </ul>

      <h3 id="synchronization-and-deadlocks" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Race Conditions, Mutexes & Coffman Deadlock Conditions
      </h3>
      <p>
        When multiple concurrent threads or goroutines access shared memory without synchronization, <strong>race conditions</strong> corrupt data state. Mutexes (Mutual Exclusion locks) and channels protect critical sections. However, improper locking leads to <strong>deadlocks</strong>, which occur when four Coffman conditions are met simultaneously:
      </p>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85">
        <li><strong>Mutual Exclusion:</strong> Resources cannot be shared; only one thread holds them at a time.</li>
        <li><strong>Hold and Wait:</strong> A thread holding at least one resource is waiting to acquire additional resources held by other threads.</li>
        <li><strong>No Preemption:</strong> Resources cannot be forcibly taken from a thread holding them.</li>
        <li><strong>Circular Wait:</strong> A closed chain of threads exists, where each thread holds one resource needed by the next thread in the chain.</li>
      </ol>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Production Implementations: Worker Pools & Mutexes in Go and Python
      </h3>
      <p>
        Below is an idiomatic Go worker pool implementation using channels and a Python asyncio bounded concurrency semaphore.
      </p>

      <CodeBlock
        language="go"
        filename="worker_pool.go"
        code={`package main

import (
	"context"
	"fmt"
	"sync"
	"time"
)

func Worker(ctx context.Context, id int, jobs <-chan int, results chan<- int, wg *sync.WaitGroup) {
	defer wg.Done()
	for {
		select {
		case <-ctx.Done():
			return
		case j, ok := <-jobs:
			if !ok {
				return
			}
			fmt.Printf("Worker %d processing job %d\\n", id, j)
			time.Sleep(100 * time.Millisecond) // Simulate work
			results <- j * 2
		}
	}
}`}
      />

      <p className="mt-4">
        Python asyncio bounded semaphore:
      </p>

      <CodeBlock
        language="python"
        filename="async_worker.py"
        code={`import asyncio

semaphore = asyncio.Semaphore(10)  # Limit concurrent fetches to 10

async def fetch_url(url: str):
    async with semaphore:
        # Simulate non-blocking async network request
        await asyncio.sleep(0.5)
        return f"Data from {url}"

async def main():
    urls = [f"https://api.example.com/item/{i}" for i in range(50)]
    results = await asyncio.gather(*(fetch_url(u) for u in urls))
    print(f"Processed {len(results)} concurrent tasks.")

if __name__ == "__main__":
    asyncio.run(main())`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Resource Exhaustion via Unbounded Concurrency:</strong> Allowing clients to trigger unlimited concurrent async tasks or goroutines can lead to thread exhaustion, memory overflow, and denial of service (DoS). Always use semaphores or bounded worker pools.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Green Threads vs OS Threads:</strong> Green threads minimize memory footprint and context-switch overhead but add runtime scheduler complexity. Event loops excel at I/O-bound workloads but stall if CPU-heavy tasks block the single event loop thread.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Goroutine / Task Leaks:</strong> Spawning background goroutines that block indefinitely on unbuffered channels without cancellation contexts causes permanent memory leaks. <em>Mitigation:</em> Always use `context.Context` and ensure channels have capacity or receivers.</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Testing Strategies
      </h3>
      <p>
        Run tests with race detector flags enabled (`go test -race ./...`) in CI/CD pipelines to catch subtle concurrent memory data races deterministically.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Concurrency Best Practices">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Never share memory by communicating; instead, communicate by sharing memory (using channels/queues where appropriate).</li>
          <li>Always bound concurrent worker pools when calling downstream APIs to prevent cascading timeouts.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Green Thread</dt>
          <dd className="text-foreground/80">A lightweight user-space thread managed by a language runtime rather than the OS kernel.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Deadlock</dt>
          <dd className="text-foreground/80">A state where two or more competing tasks are waiting indefinitely for resources held by each other.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Data Race</dt>
          <dd className="text-foreground/80">Occurs when two concurrent routines access the same memory location without synchronization, and at least one access is a write.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        11. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>What are the primary differences between OS threads and green threads in terms of stack size and scheduler overhead?</li>
        <li>Name and explain the four Coffman conditions required for a deadlock to occur.</li>
        <li>How do event loops (such as Python asyncio or Node.js) handle thousands of concurrent I/O operations on a single thread?</li>
        <li>Why does running CPU-intensive operations inside an async event loop block request handling?</li>
        <li>How does the Go race detector (`-race`) identify concurrent memory hazards at runtime?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        12. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>Operating System Concepts (Silberschatz, Galvin, Gagne).</li>
        <li>The Go Programming Language (Alan A. A. Donovan and Brian W. Kernighan).</li>
        <li>Python Software Foundation: asyncio concurrency documentation (docs.python.org).</li>
      </ul>
    </>
  );
}
