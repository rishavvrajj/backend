import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter25() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 25 / Production</span>
        <h2 id="openapi-and-docs" className="text-3xl font-serif font-bold text-foreground">
          OpenAPI & Docs: Specification-Driven Development, SDK Generation & Portals
        </h2>
      </div>

      <p>
        An undocumented API is a rumor, not an interface. In traditional software workflows, backend developers write code and write prose documentation manually in wikis or README files. Prose documentation inevitably drifts from actual implementation, leading to broken client integrations, mismatched parameter types, and endless cross-team friction.
      </p>

      <p>
        <strong>OpenAPI 3.1</strong> transforms API documentation into a machine-readable specification that serves as the single source of truth. This chapter explores specification-first versus code-first development workflows, automated client SDK generation, contract validation, and interactive developer portals.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">OPENAPI WORKFLOW PIPELINE</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Specification (YAML/JSON):</strong> The strict machine-readable API contract.</div>
          <div><strong>Code Generation:</strong> Automatically generating server stubs and client SDKs.</div>
          <div><strong>Interactive Portals:</strong> Swagger UI and Redoc for automated developer testing.</div>
          <div><strong>Contract Testing:</strong> Validating runtime payloads against the OpenAPI schema.</div>
        </div>
      </div>

      <h3 id="specification-first-vs-code-first" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Specification-First vs Code-First Workflows
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Code-First:</strong> Writing backend code (e.g., FastAPI with Pydantic) and auto-generating the OpenAPI spec from decorators. Ideal for fast-moving product iterations.</li>
        <li><strong>Specification-First:</strong> Writing the OpenAPI YAML contract first, reviewing it with stakeholders and frontend teams, and then auto-generating server stubs and client SDKs. Ideal for public enterprise APIs.</li>
      </ul>

      <h3 id="production-implementations-openapi-yaml-and-fastapi" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Production Implementations: OpenAPI Specification & FastAPI
      </h3>
      <p>
        Below is an OpenAPI 3.1 specification snippet and an automated FastAPI implementation.
      </p>

      <CodeBlock
        language="yaml"
        filename="openapi.yaml"
        code={`openapi: 3.1.0
info:
  title: Production Backend API
  version: 1.0.0
paths:
  /api/v1/users:
    post:
      summary: Create a new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateUserRequest'
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserResponse'
components:
  schemas:
    CreateUserRequest:
      type: object
      required: [username, email]
      properties:
        username:
          type: string
          minLength: 3
        email:
          type: string
          format: email
    UserResponse:
      type: object
      properties:
        id:
          type: string
          format: uuid
        username:
          type: string`}
      />

      <p className="mt-4">
        FastAPI automated OpenAPI generation:
      </p>

      <CodeBlock
        language="python"
        filename="main.py"
        code={`from fastapi import FastAPI, status
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(
    title="Production Backend API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3)
    email: EmailStr

class UserResponse(BaseModel):
    id: str
    username: str

@app.post("/api/v1/users", status_code=status.HTTP_201_CREATED, response_model=UserResponse)
def create_user(payload: CreateUserRequest):
    return {"id": "usr_992811", "username": payload.username}`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Exposing Internal Endpoints:</strong> Ensure administrative or internal debugging endpoints are excluded from public OpenAPI spec exports.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li>Runtime schema validation adds slight CPU overhead per request, which is negligible compared to database I/O and essential for type safety.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Documentation Drift:</strong> Manual OpenAPI specs become outdated instantly when code changes. <em>Mitigation:</em> Automate spec generation in CI/CD pipelines directly from code or enforce spec validation tests.</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Testing Strategies
      </h3>
      <p>
        Validate OpenAPI specs in CI/CD pipelines using linters (Redocly CLI, Spectral) to ensure adherence to naming conventions, descriptions, and schema completeness.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Practical Production Guidance
      </h3>
      <Callout type="tip" title="OpenAPI Production Best Practices">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Publish interactive Swagger UI and Redoc endpoints securely behind authentication or internal VPNs if APIs are private.</li>
          <li>Auto-generate TypeScript client SDKs using OpenAPI Generator to give frontend teams type-safe API clients.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">OpenAPI Specification</dt>
          <dd className="text-foreground/80">A standard, machine-readable API description format for REST APIs (YAML or JSON).</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Swagger UI</dt>
          <dd className="text-foreground/80">An interactive web portal that renders OpenAPI specs into testable API documentation.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>What are the core trade-offs between Code-First and Specification-First API development workflows?</li>
        <li>How does an OpenAPI spec act as a single source of truth for generating client SDKs?</li>
        <li>What causes documentation drift, and how do automated CI/CD pipelines prevent it?</li>
        <li>How do OpenAPI components and schemas promote reuse across multiple endpoint paths?</li>
        <li>Why is runtime schema validation critical for preventing injection and malformed payloads?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>OpenAPI Specification 3.1.0 (OpenAPI Initiative / openapis.org).</li>
        <li>RESTful Web APIs (Leonard Richardson and Mike Amundsen).</li>
      </ul>
    </>
  );
}
