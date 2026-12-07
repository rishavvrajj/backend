import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter17() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 17 / Resilience</span>
        <h2 id="backend-security" className="text-3xl font-serif font-bold text-foreground">
          Backend Security: Hardening Systems Against Modern Attack Vectors
        </h2>
      </div>

      <p>
        Almost every security vulnerability in backend systems stems from a single fundamental mistake: <strong>treating untrusted client input as code or as verified truth</strong>. In distributed web applications, the perimeter is porous. Attackers do not use your frontend browser; they send raw HTTP requests via <code>curl</code>, Burp Suite, or custom scripts, manipulating parameters, headers, cookies, and JSON payloads in ways your happy-path controllers never anticipated.
      </p>

      <p>
        Security cannot be bolted on as an afterthought or handled solely by perimeter firewalls. It must be engineered into every database query builder, webhook dispatcher, authentication middleware, and input parser from first principles. This chapter examines the core pillars of backend security: OWASP Top 10 mitigations, Broken Object Level Authorization (BOLA), Server-Side Request Forgery (SSRF), rate limiting, and cryptographic hygiene.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">DEFENSE-IN-DEPTH SECURITY LAYERS</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Perimeter:</strong> Web Application Firewall (WAF), TLS encryption, strict rate limiting.</div>
          <div><strong>Validation:</strong> Pydantic/Zod strict schema coercion, rejection of unexpected keys.</div>
          <div><strong>Data Access:</strong> Parameterized queries (no string interpolation), least privilege DB roles.</div>
          <div><strong>Authorization:</strong> Context-aware RBAC/ABAC checking resource ownership on every query.</div>
        </div>
      </div>

      <h3 id="sql-injection-and-parameterized-queries" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. SQL Injection (SQLi) & Parameterized Queries
      </h3>
      <p>
        SQL injection occurs when untrusted user input is directly concatenated into a SQL query string. The database parser is tricked into treating data as executable query instructions.
      </p>
      <p>
        <em>Vulnerable antipattern:</em> <code>query = "SELECT * FROM users WHERE username = '" + username + "'"</code>. If an attacker inputs `admin' OR '1'='1`, the query evaluates to `SELECT * FROM users WHERE username = 'admin' OR '1'='1'`, bypassing authentication entirely.
      </p>
      <p>
        <em>Defense:</em> Always use parameterized queries (prepared statements). The database driver separates the query structure (AST) from the parameter values, ensuring parameters are never parsed as SQL syntax.
      </p>

      <h3 id="server-side-request-forgery-ssrf" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Server-Side Request Forgery (SSRF)
      </h3>
      <p>
        SSRF happens when a backend application accepts a URL from a client and fetches its content without strict validation. Attackers can force your server to query internal cloud metadata endpoints (e.g., AWS IMDS at `http://169.254.169.254/latest/meta-data/` to steal IAM credentials), internal microservices behind a firewall (<code>http://localhost:6379/</code> Redis), or local network devices.
      </p>
      <p>
        <em>Defenses against SSRF:</em>
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li>Maintain an explicit allowlist of permitted domains/protocols (e.g., only `https://api.stripe.com`).</li>
        <li>Resolve DNS and block private IP ranges (RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, loopback `127.0.0.0/8`, link-local `169.254.0.0/16`).</li>
        <li>Disable automatic HTTP redirects to prevent attackers from bypassing domain checks via 302 redirects to internal IPs.</li>
      </ul>

      <h3 id="bola-idor-and-multi-tenant-isolation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. BOLA / IDOR (Broken Object Level Authorization)
      </h3>
      <p>
        BOLA occurs when an endpoint uses predictable resource IDs (e.g., `/api/v1/orders/1042`) and checks only whether the user is authenticated, failing to verify whether the authenticated user actually owns order `1042`. An attacker simply increments the integer ID to scrape all user data across the system.
      </p>
      <p>
        <em>Defense:</em> Always scope database queries by the authenticated user's tenant ID or user ID in the WHERE clause: `SELECT * FROM orders WHERE id = $1 AND user_id = $2`. Use UUIDv4 or cryptographically random IDs instead of sequential auto-incrementing integers.
      </p>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Production Implementations: Secure Webhook Verification & Parameterized Queries
      </h3>
      <p>
        Below is a production Python snippet demonstrating secure constant-time HMAC webhook verification (preventing timing attacks) and a Go snippet demonstrating parameterized SQL queries.
      </p>

      <CodeBlock
        language="python"
        filename="security_utils.py"
        code={`import hmac
import hashlib
from fastapi import HTTPException, Header, Request

SECRET_KEY = b"whsec_super_secret_signing_key_12345"

async def verify_stripe_style_webhook(request: Request, x_signature: str = Header(...)):
    body_bytes = await request.body()

    # Compute HMAC SHA-256 digest
    computed_mac = hmac.new(SECRET_KEY, body_bytes, hashlib.sha256).hexdigest()
    expected_signature = f"sha256={computed_mac}"

    # CRITICAL: Use hmac.compare_digest to prevent timing attacks
    if not hmac.compare_digest(expected_signature, x_signature):
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    return True`}
      />

      <p className="mt-4">
        Go database query with strict parameterization:
      </p>

      <CodeBlock
        language="go"
        filename="secure_db.go"
        code={`package main

import (
	"context"
	"database/sql"
	"fmt"
)

type User struct {
	ID    string
	Email string
}

func GetUserSecure(ctx context.Context, db *sql.DB, userID string, tenantID string) (*User, error) {
	query := \`SELECT id, email FROM users WHERE id = $1 AND tenant_id = $2 LIMIT 1\`

	row := db.QueryRowContext(ctx, query, userID, tenantID)

	var u User
	if err := row.Scan(&u.ID, &u.Email); err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("resource not found or unauthorized")
		}
		return nil, err
	}
	return &u, nil
}`}
      />

      <h3 id="rate-limiting-algorithms" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Rate Limiting Algorithms
      </h3>
      <p>
        To prevent brute-force attacks, DDoS, and API abuse, backends implement rate limiting at the gateway or middleware layer:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Token Bucket:</strong> Tokens are added to a bucket at a fixed rate. Each request consumes one token. Allows burst traffic up to bucket capacity.</li>
        <li><strong>Leaky Bucket:</strong> Requests enter a FIFO queue and leak out at a constant rate, smoothing traffic spikes.</li>
        <li><strong>Sliding Window Counter:</strong> Tracks request counts across rolling time windows in Redis using sorted sets or multi-window weighted averages.</li>
      </ul>

      <h3 id="cryptographic-hygiene" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Cryptographic Hygiene & Password Hashing
      </h3>
      <p>
        Never store plaintext passwords or use fast hashing algorithms like MD5, SHA-1, or plain SHA-256 for passwords. Use memory-hard key derivation functions like <strong>Argon2id</strong> or <strong>bcrypt</strong> with a high cost factor (work factor) to thwart GPU-based brute-force cracking. Always use constant-time comparison functions when checking password hashes or API tokens.
      </p>

      <h3 id="security-testing-and-fuzzing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Security Testing & Fuzzing
      </h3>
      <p>
        Incorporate automated dynamic application security testing (DAST) and static code analysis (SAST) into your CI/CD pipelines. Tools like Gosec (Go), Bandit (Python), and OWASP ZAP scan code and running endpoints for common vulnerabilities, hardcoded secrets, and missing security headers (CSP, HSTS).
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Security Hardening Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Enforce strict Content Security Policy (CSP) and HTTP Strict Transport Security (HSTS).</li>
          <li>Never log sensitive headers (Authorization, Cookie) or PII in structured logs.</li>
          <li>Perform regular dependency vulnerability scanning (`npm audit`, `govulncheck`, `pip-audit`).</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">BOLA / IDOR</dt>
          <dd className="text-foreground/80">Broken Object Level Authorization: accessing resources belonging to other users by guessing or altering IDs.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">SSRF</dt>
          <dd className="text-foreground/80">Server-Side Request Forgery: inducing a backend application to make HTTP requests to unintended internal or external targets.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Timing Attack</dt>
          <dd className="text-foreground/80">Inferring secret values (like signatures or passwords) by measuring execution time variations during string comparison.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>Why do parameterized queries completely neutralize SQL injection vulnerabilities?</li>
        <li>How can an attacker exploit an SSRF vulnerability in a webhook delivery system to compromise internal AWS metadata?</li>
        <li>What is the difference between RBAC and ABAC in multi-tenant authorization models?</li>
        <li>Why is standard string equality (`==`) vulnerable during API token verification, and how does constant-time comparison solve it?</li>
        <li>What are the core trade-offs between Token Bucket and Sliding Window rate limiting algorithms?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        11. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>OWASP Top 10 Web Application Security Risks (owasp.org).</li>
        <li>CWE/SANS Top 25 Most Dangerous Software Errors (cwe.mitre.org).</li>
        <li>RFC 7230 / RFC 7515 (JSON Web Signature Cryptographic Standards).</li>
      </ul>
    </>
  );
}
