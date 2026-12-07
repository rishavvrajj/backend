import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter6() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 06 / Architecture</span>
          <h2 id="handlers-services-and-repositories" className="text-3xl font-serif font-bold text-foreground">
            Handlers, Services & Repositories: The Internal Server Lifecycle
          </h2>
        </div>
        <p>
          A first-principles walkthrough of how a single HTTP request travels inside your server—through routing, the three architectural layers, the middleware onion chain, and the request context that ties it all together.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">THE THREE ARCHITECTURAL LAYERS</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
            <div><strong>Controller:</strong> HTTP entry point, status codes, request extraction & validation</div>
            <div><strong>Service:</strong> Pure business logic, orchestration, no HTTP awareness</div>
            <div><strong>Repository:</strong> Database queries, persistence, single responsibility data access</div>
          </div>
        </div>

        <h3 id="client-and-server" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. Client & Server
        </h3>
        <p>
          Everything begins with a client sending an HTTP request and a server returning a response. While network transport was covered in Chapter 01, this chapter traces the precise sequence of events <em>inside</em> the server between arrival and response.
        </p>

        <h3 id="entry-point-and-routing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Entry Point & Routing
        </h3>
        <p>
          The operating system forwards incoming packets to the port your server listens on (e.g. <code>:3000</code>). The routing algorithm inspects the method and path, mapping it to a predefined <strong>handler</strong> (or controller) function.
        </p>

        <h3 id="why-three-layers" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Why Three Layers?
        </h3>
        <p>
          Separating concerns into handlers, services, and repositories prevents HTTP handling logic from bleeding into SQL queries and business rules, ensuring scalability, maintainability, and testability as the codebase grows.
        </p>

        <h3 id="controller-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. The Controller / Handler Layer
        </h3>
        <p>
          The handler receives request and response objects from the runtime, executing a precise workflow: <strong>Data Extraction</strong> → <strong>Binding (Deserialization)</strong> → <strong>Validation</strong> → <strong>Transformation</strong> → <strong>Delegation</strong> (calling the service layer) → <strong>Sending the Response</strong>.
        </p>

        <CodeBlock
          language="python"
          filename="controller.py"
          code={`from dataclasses import dataclass
from flask import request, jsonify

@dataclass
class CreateBookRequest:
    title: str
    author: str

def create_book_handler():
    # Extract body and deserialize into native structure
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "invalid request body"}), 400
    req = CreateBookRequest(**payload)
    return jsonify({"status": "received", "title": req.title}), 201`}
        />

        <h3 id="service-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          5. The Service Layer
        </h3>
        <p>
          <strong>The Golden Rule of Services:</strong> The service layer should know absolutely nothing about HTTP (no request/response objects, no status codes, no validation concerns). It executes pure business logic and orchestrates repository calls.
        </p>

        <h3 id="repository-layer" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          6. The Repository Layer
        </h3>
        <p>
          The repository layer has a single responsibility: talking to the database. It receives data from the service, constructs SQL queries, executes them, and returns raw results back up.
        </p>

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / Middlewares & Context</span>
          <h2 id="middlewares-and-request-context" className="text-3xl font-serif font-bold text-foreground">
            Middlewares, the Next() Function & Request Context
          </h2>
        </div>
        <p>
          Middlewares occupy the boundaries between execution contexts, executing common operations like CORS, authentication, logging, and rate-limiting before the request reaches the handler.
        </p>

        <h3 id="the-next-function" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          The next() Function & Short-Circuiting
        </h3>
        <p>
          Calling <code>next()</code> passes execution to the next middleware or handler in the chain. Omitting <code>next()</code> and returning a response immediately <strong>short-circuits</strong> the request (e.g., stopping unauthorized requests at the auth middleware).
        </p>

        <h3 id="request-context" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Request Context
        </h3>
        <p>
          A per-request key-value store scoped to a single HTTP transaction. It allows upstream middlewares (like authentication) to securely stash verified data—such as <code>user_id</code> and <code>role</code>—so downstream handlers and services can read trusted identity without relying on client-supplied payloads.
        </p>

        <CodeBlock
          language="python"
          filename="middleware.py"
          code={`import uuid

def request_id_middleware(next_handler):
    def wrapper(request):
        rid = str(uuid.uuid4())
        request.context["request_id"] = rid
        print(f"[{rid}] {request.method} {request.path}")
        resp = next_handler(request)
        resp.headers["X-Request-ID"] = rid
        return resp
    return wrapper`}
        />

        <h3 id="architecture-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Architecture Cheat-Sheet
        </h3>
        <div className="overflow-x-auto my-4">
          <table className="w-full text-left text-sm border-collapse border border-border">
            <thead>
              <tr className="bg-muted/50">
                <th className="p-2.5 border border-border">Concept</th>
                <th className="p-2.5 border border-border">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2.5 border border-border font-medium">Controller / Handler</td><td className="p-2.5 border border-border">Handles HTTP transport, status codes, deserialization, and validation.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Service Layer</td><td className="p-2.5 border border-border">Pure business logic & orchestration; completely HTTP-agnostic.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Repository Layer</td><td className="p-2.5 border border-border">Database queries and data persistence; single responsibility.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Middleware Chain</td><td className="p-2.5 border border-border">Sequential execution boundaries (CORS, Auth, Logging, Error handling).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Request Context</td><td className="p-2.5 border border-border">Per-request state storing verified identity, trace IDs, and deadlines.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="Architecture Summary">
          Clean backend architecture separates HTTP transport (Controllers), business rules (Services), and database queries (Repositories). Middlewares compose cross-cutting concerns into a sequential onion chain, while per-request contexts securely propagate identity and trace IDs.
        </Callout>
      </>
      ) :
    </>
  );
}
