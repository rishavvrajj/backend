import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter15() {
  return (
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

      <Callout type="tip" title="Observability Summary">
        A system is observable when logs, metrics, and traces are correlated and unified. Emit structured JSON logs with request IDs, expose Prometheus metrics for system health, implement OpenTelemetry distributed tracing across service boundaries, and alert on user-impacting golden signals.
      </Callout>
    </>
  );
}
