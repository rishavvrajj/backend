import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter5() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 05 / Foundations</span>
          <h2 id="validations-and-transformations" className="text-3xl font-serif font-bold text-foreground">
            Validations & Transformations: The Front Door of Every API
          </h2>
        </div>
        <p>
          A first-principles walkthrough of the gate every piece of client data passes through before any business logic runs. Why validation exists, where it lives in the three-layer stack, how the 500 vs 400 error story plays out, the four flavors of validation, transformations (casting and normalization), and why frontend validation can never replace backend security.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">CORE VALIDATION GOALS</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
            <div><strong>Data Integrity:</strong> incoming data matches expected types, ranges, and formats</div>
            <div><strong>Security:</strong> untrusted input never drives the system into unhandled states</div>
          </div>
        </div>

        <h3 id="what-they-are-why-they-exist" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. What They Are & Why They Exist
        </h3>
        <p>
          Validation answers <em>"is this data in the exact format my API expects?"</em> Transformation answers <em>"how do I reshape this data into the format my service layer wants?"</em> They run together at the front door before anything important happens.
        </p>

        <h3 id="where-it-lives-three-layers" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Where It Lives: The Three Layers
        </h3>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Repository Layer:</strong> Deals exclusively with database queries, inserts, and persistence.</li>
          <li><strong>Service Layer:</strong> Owns the core business logic, orchestrating calls and side effects.</li>
          <li><strong>Controller Layer:</strong> The HTTP entry point. Owns status codes, response shapes, and crucially, <strong>validations and transformations</strong>.</li>
        </ul>

        <h3 id="the-500-vs-400-story" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Why It Is Critical: The 500 vs 400 Story
        </h3>
        <p>
          Without validation, sending invalid input (e.g. sending a number where text is expected) sails down to the database, causing a DB type mismatch that results in an unhelpful <strong>500 Internal Server Error</strong>. With validation at the gate, the server catches the error instantly and returns an actionable <strong>400 Bad Request</strong> before ever waking the database.
        </p>

        <h3 id="inside-the-pipeline-step-by-step" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. Inside the Pipeline: Step by Step
        </h3>
        <p>
          A robust validation pipeline processes fields in strict layers:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-foreground/85">
          <li><strong>Existence check:</strong> Does the field exist? If not → <em>"field is required"</em> (400).</li>
          <li><strong>Type check:</strong> Is it the correct primitive type (string, number, boolean, array)? If not → <em>"expected string"</em> (400).</li>
          <li><strong>Constraint check:</strong> Does it satisfy numerical ranges or string lengths? If not → <em>"length must be 5-100"</em> (400).</li>
        </ol>

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / The Four Flavors</span>
          <h2 id="the-four-types-of-validation" className="text-3xl font-serif font-bold text-foreground">
            The Four Flavors of Validation
          </h2>
        </div>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Type Validation:</strong> Ensures primitive types and recursive container elements match (e.g., list of strings).</li>
          <li><strong>Syntactic Validation:</strong> Ensures correct structural patterns (e.g., email format, phone regex, ISO date <code>YYYY-MM-DD</code>).</li>
          <li><strong>Semantic Validation:</strong> Enforces real-world domain logic (e.g., date of birth cannot be in the future, age $\le 120$).</li>
          <li><strong>Complex / Dependent Validation:</strong> Cross-field rules where one field's validity depends on another (e.g., password confirmation matches password, <code>partner</code> required when <code>married=true</code>).</li>
        </ul>

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part III / Transformation & Pipelines</span>
          <h2 id="transformation-casting-and-normalization" className="text-3xl font-serif font-bold text-foreground">
            Transformation as Casting & Normalization
          </h2>
        </div>
        <p>
          Query parameters always arrive as strings by default (e.g., <code>?page=2</code> arrives as <code>"page": "2"</code>). <strong>Transformation as casting</strong> forces strings into real integers before numeric validation runs. <strong>Transformation as normalization</strong> cleans up data after validation (e.g., lowercasing emails, stripping whitespace, adding country code prefixes to phone numbers).
        </p>

        <CodeBlock
          language="python"
          filename="validation_pipeline.py"
          code={`from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator, ValidationError

app = FastAPI()

class CreateBook(BaseModel):
    name: str = Field(min_length=5, max_length=100)

    @field_validator("name")
    @classmethod
    def trim_and_normalize(cls, v: str) -> str:
        return v.strip().title()

@app.post("/api/books", status_code=201)
def create_book_endpoint(body: CreateBook):
    # Pydantic validates + normalizes automatically at the gate
    return {"status": "success", "book": body.name}`}
        />

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part IV / The Golden Rule</span>
          <h2 id="frontend-vs-backend-validation" className="text-3xl font-serif font-bold text-foreground">
            Frontend UX vs. Backend Security
          </h2>
        </div>
        <p>
          Frontend validation is for <strong>user experience</strong> (instant feedback as the user types). Backend validation is for <strong>security and data integrity</strong>. Because APIs can be called directly via Postman, curl, or mobile apps without any frontend, backend validation is mandatory and can never be skippable.
        </p>

        <h3 id="validation-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Validation & Transformation Cheat-Sheet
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
              <tr><td className="p-2.5 border border-border font-medium">Controller Layer</td><td className="p-2.5 border border-border">Front door where HTTP handling and validation live.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">500 vs 400</td><td className="p-2.5 border border-border">Validation catches bad input early, returning actionable 400 instead of DB 500.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Type Validation</td><td className="p-2.5 border border-border">Ensures correct primitives and collection element types.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Syntactic Validation</td><td className="p-2.5 border border-border">Enforces structural formatting (emails, phone regex, ISO dates).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Semantic Validation</td><td className="p-2.5 border border-border">Enforces real-world domain logic (DOB $\le$ today, age $\le 120$).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Complex Validation</td><td className="p-2.5 border border-border">Cross-field rules (password matching, conditional requirements).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Casting & Normalization</td><td className="p-2.5 border border-border">Transforms string query params into numbers and normalizes text casing.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Golden Rule</td><td className="p-2.5 border border-border">Frontend for UX; backend for security. Always implement both.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="Validation Summary">
          Validations and transformations sit at the controller entry point. They reject malformed data with clean 400 responses, enforce type, syntactic, semantic, and complex rules, cast and normalize payloads, and guarantee backend security regardless of client behavior.
        </Callout>
      </>
      ) :
    </>
  );
}
