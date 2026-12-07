import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter2() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 02 / Foundations</span>
          <h2 id="what-routing-is" className="text-3xl font-serif font-bold text-foreground">
            Routing: The Where of Every Request
          </h2>
        </div>
        <p>
          HTTP methods describe the <strong>what</strong> of a request—your intent. Routing describes the <strong>where</strong>: which resource on the server your intent is aimed at. This manual covers routing end to end: static and dynamic routes, path and query parameters, nesting, versioning, catch-alls, and a worked object-oriented router implementation.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">CORE ROUTING DEFINITIONS</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
            <div><strong>Intent / Action:</strong> what the request wants to do (HTTP method: GET, POST, etc.)</div>
            <div><strong>Resource:</strong> the "thing" acted on (noun like <code>books</code> or <code>users</code>)</div>
            <div><strong>Route Path:</strong> the address saying where on the server (e.g. <code>/api/books</code>)</div>
            <div><strong>Handler:</strong> the set of instructions run when a route matches</div>
          </div>
        </div>

        <h3 id="method-path-handler" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. Method + Path → Handler (The Unique Key)
        </h3>
        <p>
          The server takes the method and route and treats them together as a unique key that maps to one handler. For example, <code>GET /api/books</code> fetches books while <code>POST /api/books</code> creates one. Same path + different method = different destination.
        </p>

        <h3 id="static-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Static Routes
        </h3>
        <p>
          A <strong>static route</strong> is a fixed path string with no variable parameters (e.g., <code>/api/books</code>). Matching a static route is a direct literal string comparison.
        </p>

        <h3 id="dynamic-routes-path-parameters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Dynamic Routes & Path Parameters
        </h3>
        <p>
          A <strong>dynamic route</strong> uses the colon convention (<code>:id</code>) to capture variable segments within the path (e.g., <code>/api/users/:id</code>). Everything in a path arrives as a string, which the handler casts as needed.
        </p>

        <h3 id="query-parameters" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. Query Parameters & Pagination
        </h3>
        <p>
          Query parameters (attached after <code>?</code> and joined by <code>&</code>) provide metadata for filtering, sorting, and pagination (e.g., <code>/api/books?page=2&limit=20</code>). Since <code>GET</code> requests carry no body by convention, query parameters are how they ship extra configuration instructions.
        </p>

        <div className="my-4 p-4 rounded-xl bg-card border border-border shadow-sm text-sm space-y-2">
          <div className="font-semibold text-primary">Path vs Query Parameters Rule of Thumb</div>
          <ul className="list-disc pl-5 space-y-1 text-foreground/80">
            <li><strong>Path Parameter:</strong> Identifies <em>which</em> resource (part of the route, semantic). E.g., user ID <code>123</code>.</li>
            <li><strong>Query Parameter:</strong> Shapes <em>how</em> it is returned (metadata, after query mark). E.g., sorting, filtering, pagination.</li>
          </ul>
        </div>

        <h3 id="nested-routes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          5. Nested Routes & Semantic Hierarchy
        </h3>
        <p>
          REST-style APIs nest resources to express ownership and relationships: <code>/api/users/123/posts/456</code> moves from the users collection, to user 123, to their posts collection, to post 456. Each level narrows the meaning and maps to its own handler.
        </p>

        <h3 id="routing-lifecycle" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          6. The Routing Lifecycle
        </h3>
        <p>
          A request travels through six beats: <strong>Arrive</strong> → <strong>Read</strong> (split path/query) → <strong>Match</strong> (method + route key) → <strong>Extract</strong> (parameters) → <strong>Handler</strong> (business logic / DB) → <strong>Respond</strong>.
        </p>

        <h3 id="versioning-deprecation-and-catch-alls" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          7. Versioning, Deprecation & Catch-All Routes
        </h3>
        <p>
          API evolution is handled via route versioning (<code>/api/v1/products</code> vs <code>/api/v2/products</code>) alongside deprecation migration windows. A catch-all route (<code>/*</code>) registered at the very end catches unmatched paths to return a clean <code>404 Not Found</code> response instead of a null response.
                  </p>

                  <h3 id="building-a-router" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    8. Building a Router (Worked Python Implementation)
                  </h3>
                  <p>
                    Below is a clean object-oriented router demonstrating abstraction, inheritance, polymorphism, and encapsulation across request dispatching and parameter extraction:
                  </p>

                  <CodeBlock
                    language="python"
                    filename="router.py"
                    code={`from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from urllib.parse import urlsplit, parse_qs

# ABSTRACTION: Handler is an Abstract Base Class. @abstractmethod
# forces every subclass to define handle(). You cannot create a
# Handler directly, it is a pure contract.
class Handler(ABC):
    @abstractmethod
    def handle(self, req: "Request") -> "Response": ...

@dataclass
class Request:
    method: str
    path: str
    params: dict = field(default_factory=dict)  # path params (:id)
    query: dict = field(default_factory=dict)   # query params (?page=2)

@dataclass
class Response:
    status: int
    body: str

# INHERITANCE: BaseHandler is a concrete parent holding shared
# behaviour (logging). Subclasses inherit and reuse _log().
class BaseHandler(Handler):
    def __init__(self, name): self._name = name
    def _log(self, req): print(f"[{self._name}] {req.method} {req.path}")

# POLYMORPHISM: each subclass OVERRIDES handle() differently, yet
# the router calls them all identically, handler.handle(req).
class GetUser(BaseHandler):
    def handle(self, req):
        self._log(req)
        return Response(200, f"user id = {req.params['id']}")

class ListBooks(BaseHandler):
    def handle(self, req):
        self._log(req)
        page = req.query.get("page", ["1"])[0]
        return Response(200, f"books page {page}")

# ENCAPSULATION: self.__routes is name-mangled to _Router__routes,
# so it is effectively private. The public surface is register()
# and dispatch(); the table stays hidden.
class Router:
    def __init__(self):
        self.__routes: dict[tuple[str, str], Handler] = {}

    def register(self, method, pattern, handler):
        self.__routes[(method, pattern)] = handler

    def dispatch(self, method, url):
        parts = urlsplit(url)
        query = parse_qs(parts.query)
        for (m, pattern), handler in self.__routes.items():
            params = self.__match(pattern, parts.path)
            if m == method and params is not None:
                return handler.handle(Request(method, parts.path, params, query))
        return Response(404, "route not found")

    @staticmethod
    def __match(pattern, path):
        p = pattern.strip("/").split("/")
        q = path.strip("/").split("/")
        if len(p) != len(q): return None
        params = {}
        for seg, val in zip(p, q):
            if seg.startswith(":"):
                params[seg[1:]] = val
            elif seg != val:
                return None
        return params

if __name__ == "__main__":
    r = Router()
    r.register("GET", "/api/users/:id", GetUser("users"))
    r.register("GET", "/api/books", ListBooks("books"))
    print(r.dispatch("GET", "/api/users/123").body)   # user id = 123
    print(r.dispatch("GET", "/api/books?page=2").body) # books page 2`}
                  />

                  <h3 id="routing-glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
                    Routing Glossary
                  </h3>
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-left text-sm border-collapse border border-border">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="p-2.5 border border-border">Term</th>
                          <th className="p-2.5 border border-border">Meaning</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="p-2.5 border border-border font-medium">Routing</td><td className="p-2.5 border border-border">Mapping a URL path (+ HTTP method) to a server-side handler / logic.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Intent / Action</td><td className="p-2.5 border border-border">What the request wants to do, fetch, add, update, delete (the HTTP method).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Route Path</td><td className="p-2.5 border border-border">The address part saying where on the server, e.g. <code>/api/books</code>.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Handler</td><td className="p-2.5 border border-border">The instructions that run when a route matches; runs the business logic.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Static Route</td><td className="p-2.5 border border-border">Fixed, constant path with no variable parameters.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Dynamic Route</td><td className="p-2.5 border border-border">Route with a variable parameter in the path (e.g. <code>:id</code>).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Query Parameter</td><td className="p-2.5 border border-border">A key=value pair after <code>?</code>; metadata for filter/sort/paginate/search.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Nested Route</td><td className="p-2.5 border border-border">Hierarchy of segments expressing ownership (e.g. <code>/users/123/posts/456</code>).</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Versioning</td><td className="p-2.5 border border-border">Putting <code>/v1/</code>, <code>/v2/</code> in the route to evolve an API safely.</td></tr>
                        <tr><td className="p-2.5 border border-border font-medium">Catch-all Route</td><td className="p-2.5 border border-border">Last-resort <code>/*</code> route returning a friendly "route not found".</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <Callout type="tip" title="Routing Summary">
                    A request bundles a method (the what) and a route (the where). The server joins them into a unique key, matches static routes first, dynamic next, catch-all last, extracts path and query params, and dispatches to the matched handler.
                  </Callout>
                </>
              ) :
    </>
  );
}
