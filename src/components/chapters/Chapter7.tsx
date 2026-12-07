import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter7() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 07 / API Design</span>
          <h2 id="api-design-rest" className="text-3xl font-serif font-bold text-foreground">
            API Design (REST): Resources, Methods, Versioning & Error Contracts
          </h2>
        </div>
        <p>
          REST isn't a technology you install; it's a set of agreements that let millions of clients and servers interoperate without coordination. This chapter takes REST apart, rebuilds it from Roy Fielding's architectural constraints, and turns every fuzzy design question into a concrete rule.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">REPRESENTATIONAL STATE TRANSFER</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
            <div><strong>Representational:</strong> resources can be formatted as JSON, HTML, or XML</div>
            <div><strong>State:</strong> the current condition/attributes of a resource on the server</div>
            <div><strong>Transfer:</strong> moving representations back and forth over HTTP methods</div>
          </div>
        </div>

        <h3 id="what-rest-actually-is" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. What REST Actually Is
        </h3>
        <p>
          Coined by Roy Fielding in his 2000 PhD dissertation, REST defines constraints to keep web architectures scalable. The two most vital constraints in practice are <strong>Statelessness</strong> (each request carries all necessary context; servers hold no session memory) and <strong>Layered System</strong> (enabling CDNs, load balancers, and reverse proxies).
        </p>

        <h3 id="anatomy-of-a-route" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Anatomy of a Route & Resource Naming
        </h3>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Always plural nouns:</strong> Resources are collections (e.g. <code>/books</code>, <code>/books/123</code>), never singular and never verbs.</li>
          <li><strong>No spaces or underscores:</strong> Use lowercase URL slugs with hyphens (e.g. <code>/books/harry-potter</code>).</li>
          <li><strong>Slashes mean hierarchy:</strong> Express ownership relationships (e.g. <code>/organizations/123/projects</code>).</li>
        </ul>

        <h3 id="methods-and-idempotency" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Methods & Idempotency
        </h3>
        <p>
          Methods express intent and define retry safety. An operation is <strong>idempotent</strong> if executing it multiple times leaves the server in the same final state.
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>GET:</strong> Safe, idempotent, cacheable read.</li>
          <li><strong>POST:</strong> Non-idempotent create or custom action (requires idempotency keys for safe retries).</li>
          <li><strong>PUT:</strong> Idempotent full replacement (warning: missing fields are wiped).</li>
          <li><strong>PATCH:</strong> Partial update (preferred for SPAs; guards against lost updates with <code>If-Match</code> and <code>ETag</code>).</li>
          <li><strong>DELETE:</strong> Idempotent removal (returns <code>204 No Content</code>).</li>
        </ul>

        <CodeBlock
          language="python"
          filename="rest_router.py"
          code={`from fastapi import FastAPI, HTTPException, Header, Response
import json

app = FastAPI()

@app.patch("/v1/organizations/{id}")
def update_organization(id: str, body: dict, if_match: str | None = Header(None)):
    org = store.get(id)
    if org is None:
        raise HTTPException(404, "organization not found")
    # Optimistic concurrency guard against lost updates
    if if_match is not None and if_match != org["etag"]:
        raise HTTPException(412, "resource changed; re-fetch and retry")
    updated = store.patch(id, body)
    return Response(
        content=json.dumps(updated),
        media_type="application/json",
        headers={"ETag": updated["etag"]},
    )`}
        />

        <h3 id="list-apis-page-sort-filter" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. List APIs: Page, Sort & Filter
        </h3>
        <p>
          Never dump an entire table. List endpoints must be robust with <strong>pagination</strong> (returning <code>{"{data, pagination}"}</code> with `page`, `limit`, `totalItems`, `totalPages`), <strong>sorting</strong> (with sane defaults like `createdAt` descending), and <strong>filtering</strong> via query parameters.
        </p>

        <h3 id="versioning-and-error-contracts" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          5. Versioning & Consistent Error Envelopes
        </h3>
        <p>
          Evolve APIs safely without breaking consumers by versioning via URL path (<code>/v1/</code> vs <code>/v2/</code>) on breaking changes. Wrap all failures in a consistent JSON error envelope carrying a machine-readable code, human message, field-level details, and a <code>requestId</code> for log tracing.
        </p>

        <h3 id="rest-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          REST API Design Cheat-Sheet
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
              <tr><td className="p-2.5 border border-border font-medium">Resource Nouns</td><td className="p-2.5 border border-border">Always plural nouns (e.g. <code>/books</code>), never verbs.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">GET</td><td className="p-2.5 border border-border">Safe, idempotent read; cacheable.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">POST</td><td className="p-2.5 border border-border">Non-idempotent create (201 Created) or custom action (200 OK).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">PUT vs PATCH</td><td className="p-2.5 border border-border">PUT replaces entirely; PATCH applies partial updates safely.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">404 Rule</td><td className="p-2.5 border border-border">Return 404 only for a missing single ID; empty lists return 200 with `[]`.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Versioning</td><td className="p-2.5 border border-border">Namespace under <code>/v1/</code>; bump only on breaking changes.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="REST Summary">
          Model APIs around plural resource nouns and semantic HTTP methods. Enforce statelessness, paginate and sort list endpoints with sane defaults, version on breaking changes, and return consistent structured error envelopes with request IDs.
        </Callout>
      </>
      ) :
    </>
  );
}
