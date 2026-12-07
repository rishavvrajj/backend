import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter12() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 12 / Resilience</span>
        <h2 id="error-handling-and-fault-tolerance" className="text-3xl font-serif font-bold text-foreground">
          Error Handling & Fault-Tolerant Systems: Designing for Inevitable Failures
        </h2>
      </div>

      <p>
        A first-principles walkthrough of how to build fault-tolerant backends. Covering the five classes of backend errors, logic errors as silent killers, database error categories and deadlocks, external service backoff with jitter, failing fast at startup, deep readiness checks, structured logging, and a global error handling middleware that acts as the final safety net.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">THE FIVE CLASSES OF BACKEND ERRORS</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
          <div><strong>1. Logic Errors:</strong> wrong results without crashing (silent killers)</div>
          <div><strong>2. Database Errors:</strong> connection drops, deadlocks, constraint violations</div>
          <div><strong>3. External Service:</strong> timeouts, 429 rate limits, third-party outages</div>
          <div><strong>4. Validation Errors:</strong> malformed client input (caught at front door)</div>
          <div><strong>5. Configuration:</strong> missing env vars or secrets (fail fast at boot)</div>
        </div>
      </div>

      <h3 id="the-fault-tolerant-mindset" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. The Fault-Tolerant Mindset & Classes of Errors
      </h3>
      <p>
        Errors are inevitable. A fault-tolerant system is not one that never breaks, but one that breaks predictably, recovers gracefully, and reports clearly. <strong>Logic errors</strong> are the most dangerous because the application keeps running while producing incorrect business results or draining money.
      </p>

      <h3 id="database-and-external-service-errors" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Database & External Service Resilience
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Database Errors:</strong> Handle connection pool exhaustion, constraint violations (return 409 Conflict), and deadlocks (automatic retry on error 40P01).</li>
        <li><strong>External APIs:</strong> Set explicit timeouts and use <strong>Exponential Backoff with Jitter</strong> (random offset) to prevent thundering herds when recovering from HTTP 429 rate limits or outages.</li>
      </ul>

      <CodeBlock
        language="python"
        filename="global_error_handler.py"
        code={`from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import logging

app = FastAPI()
logger = logging.getLogger("app")

class AppError(Exception):
    def __init__(self, status: int, message: str, details=None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.details = details or []

@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(
        status_code=exc.status,
        content={"code": exc.status, "message": exc.message, "details": exc.details}
    )

@app.exception_handler(Exception)
async def unhandled_error_handler(request: Request, exc: Exception):
    logger.error("unhandled_exception", exc_info=exc, extra={"path": request.url.path})
    return JSONResponse(
        status_code=500,
        content={"code": 500, "message": "something went wrong"}
    )`}
      />

      <Callout type="tip" title="Error Handling Summary">
        Errors are inevitable in distributed systems. Design for failure by validating config at boot, monitoring deep health checks, retrying transient failures with exponential backoff and jitter, catching unhandled exceptions in a global error handler, and never leaking internal database schemas or PII to clients.
      </Callout>
    </>
  );
}
