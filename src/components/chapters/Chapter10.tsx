import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter10() {
  return (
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
        Failed tasks retry with exponential backoff and jitter to prevent thundering herds, landing in a <strong>Dead Letter Queue (DLQ)</strong> after max attempts. Because retries happen, all background tasks <strong>must be idempotent</strong>. Key patterns include Redis idempotency keys (`SET NX`), database upserts, full transaction rollbacks, and SQS FIFO deduplication IDs.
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
        Throttle workers against external API rate limits using Redis-backed <strong>Token Bucket</strong> algorithms executed via atomic Lua scripts. Monitor queues in production with Prometheus (`/metrics` endpoints) and Grafana. For complex multi-step workflows with conditional branching and compensation logic (Sagas), reach for <strong>Temporal</strong>.
      </p>

      <Callout type="tip" title="Task Queues Summary">
        Background tasks decouple your API's reliability from slow external services. Use message brokers (Redis/SQS) with decoupled producer and worker processes, enforce exponential backoff and idempotency, monitor metrics with Prometheus, and use Temporal for complex multi-step workflows.
      </Callout>
    </>
  );
}
