import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter4() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 04 / Foundations & Security</span>
          <h2 id="authentication-and-authorization" className="text-3xl font-serif font-bold text-foreground">
            Authentication & Authorization: Who Are You & What Can You Do?
          </h2>
        </div>
        <p>
          A first-principles walkthrough of the two ideas every backend touches every single day: authentication (who are you?) and authorization (what can you do?). From wax seals and shared secrets to sessions, JWTs, cookies, OAuth 2.0, OpenID Connect, and RBAC.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">CORE AUTH DEFINITIONS</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
            <div><strong>Authentication (AuthN):</strong> assigns an identity to a subject; answers "who are you?"</div>
            <div><strong>Authorization (AuthZ):</strong> checks permissions and capabilities; answers "what can you do?"</div>
          </div>
        </div>

        <h3 id="two-sentence-summary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. The Two-Sentence Summary
        </h3>
        <p>
          Authentication establishes identity first (login, signup, credentials verification); authorization decides what that established identity is allowed to do second (roles, scopes, permissions). Identity precedes permission.
        </p>

        <h3 id="history-of-authentication" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. A History of Authentication
        </h3>
        <p>
          Authentication evolved across eras:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Pre-industrial:</strong> Intrinsic trust and personal recognition (village elders, handshakes).</li>
          <li><strong>Medieval Period:</strong> Wax seals ("something you have") as early authentication tokens.</li>
          <li><strong>Industrial Revolution:</strong> Telegraph passphrases and shared secrets ("something you know").</li>
          <li><strong>Mainframes (1961):</strong> CTSS multi-user passwords stored in plaintext, triggering the genesis of password hashing.</li>
          <li><strong>1970s:</strong> Asymmetric cryptography (Diffie-Hellman) and PKI.</li>
          <li><strong>1990s:</strong> Multi-Factor Authentication (knowledge, possession, inherence) and biometrics.</li>
          <li><strong>21st Century:</strong> Cloud architectures, OAuth, JWTs, and passwordless WebAuthn.</li>
        </ul>

        <h3 id="three-core-components" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. The Three Core Components
        </h3>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Session:</strong> Temporary server-side context giving stateful memory to HTTP.</li>
          <li><strong>JWT (JSON Web Token):</strong> Self-contained, signed token carrying claims without stored state.</li>
          <li><strong>Cookie:</strong> Server-set browser-side storage automatically attached to subsequent requests.</li>
        </ul>

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part II / Building Blocks</span>
          <h2 id="sessions-jwts-and-cookies" className="text-3xl font-serif font-bold text-foreground">
            Sessions, JWTs, Cookies & Secure Password Storage
          </h2>
        </div>
        <p>
          HTTP is stateless by design. To maintain continuity, we use stateful server sessions (backed by Redis or DBs) or stateless cryptographically signed JSON Web Tokens. Passwords must never be stored in plaintext; instead, use memory-hard password-hashing functions like <strong>Argon2id</strong> with per-password salts and site-wide peppers.
        </p>

        <h3 id="json-web-tokens" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          JSON Web Tokens (JWT) Anatomy
        </h3>
        <p>
          A JWT consists of three Base64URL-encoded parts joined by dots: <code>header.payload.signature</code>. The signature guarantees tamper-resistance, while claims in the payload carry user identity and roles.
        </p>

        <h3 id="cookies-and-csrf" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Cookies & CSRF Defense
        </h3>
        <p>
          Cookies provide automatic request attachment. To prevent Cross-Site Request Forgery (CSRF) and token theft, cookies must be configured with <code>HttpOnly</code>, <code>Secure</code>, and strict <code>SameSite</code> attributes.
        </p>

        <CodeBlock
          language="python"
          filename="auth_session.py"
          code={`import json, secrets
import bcrypt
import redis
from flask import Flask, request, make_response

app = Flask(__name__)
rdb = redis.Redis(host="localhost", port=6379)
TTL = 15 * 60  # 15 minutes

def hash_password(pw: str) -> bytes:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt())

def check_password(hash_: bytes, pw: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hash_)

@app.post("/login")
def login():
    body = request.get_json()
    user = {"id": "u_42", "role": "admin"}
    sid = secrets.token_hex(32)

    rdb.setex(f"sess:{sid}", TTL, json.dumps(user))
    resp = make_response({"ok": True})
    resp.set_cookie(
        "sid", sid,
        httponly=True,
        secure=True,
        samesite="Lax",
        max_age=TTL,
        path="/",
    )
    return resp`}
        />

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part III & IV / OAuth, OIDC & API Keys</span>
          <h2 id="oauth-oidc-and-api-keys" className="text-3xl font-serif font-bold text-foreground">
            OAuth 2.0, OpenID Connect & Machine-to-Machine API Keys
          </h2>
        </div>
        <p>
          API keys provide secure machine-to-machine authentication without UI login forms. For delegated third-party access, <strong>OAuth 2.0</strong> uses scoped bearer tokens (with PKCE for public clients), while <strong>OpenID Connect (OIDC)</strong> adds standardized identity tokens (JWTs) on top of OAuth to power "Sign in with..." flows.
        </p>

        <hr className="my-8 border-border" />

        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Part V / Authorization & Hardening</span>
          <h2 id="rbac-abac-and-hardening" className="text-3xl font-serif font-bold text-foreground">
            RBAC, ABAC, Error Hygiene & Timing Attack Defenses
          </h2>
        </div>
        <p>
          Authorization ensures authenticated identities only access permitted resources using models like Role-Based Access Control (RBAC) or Attribute-Based Access Control (ABAC). Security hardening requires generic authentication error messages (preventing user enumeration) and constant-time comparison with equalized response delays to defeat timing attacks.
        </p>

        <CodeBlock
          language="python"
          filename="rbac_middleware.py"
          code={`from functools import wraps
from flask import g, jsonify

def require_role(*roles):
    allowed = set(roles)
    def deco(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            if g.user.get("role") not in allowed:
                return jsonify(error="forbidden"), 403
            return view(*args, **kwargs)
        return wrapper
    return deco

@app.get("/admin/deadzone")
@require_role("admin")
def dead_zone():
    return jsonify(notes=[])`}
        />

        <h3 id="auth-debug-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Authentication & Authorization Cheat-Sheet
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
              <tr><td className="p-2.5 border border-border font-medium">Authentication</td><td className="p-2.5 border border-border">Answers "who are you?"; assigns identity in a context.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Authorization</td><td className="p-2.5 border border-border">Answers "what can you do?"; checks permissions.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Password Hashing</td><td className="p-2.5 border border-border">Use slow, memory-hard KDFs (Argon2id, bcrypt) with salts & peppers.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Stateful vs Stateless</td><td className="p-2.5 border border-border">Sessions need a backend store; JWTs are self-contained and signed.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">OAuth 2.0 / OIDC</td><td className="p-2.5 border border-border">Delegated scoped authorization + ID tokens for federated login.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">RBAC</td><td className="p-2.5 border border-border">Roles map to permissions over resources; returns 403 on failure.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Timing Attack Defense</td><td className="p-2.5 border border-border">Constant-time hash comparison + equalized response latency.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="Auth Summary">
          Authenticate identity first, authorize capabilities second. Store password hashes with Argon2id, secure cookies with HttpOnly and SameSite, and protect endpoints with RBAC and generic error messaging.
        </Callout>
      </>
      ) :
    </>
  );
}
