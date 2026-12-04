import React from "react";

export function HttpRequestDiagram() {
  return (
    <div className="my-8 p-6 rounded-2xl bg-surface border border-border shadow-xs overflow-x-auto">
      <div className="text-center mb-6">
        <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
          Figure 1.1 — The Anatomy of an HTTP Request Lifecycle
        </span>
      </div>

      <svg viewBox="0 0 800 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto min-w-[700px]">
        {/* Client */}
        <g transform="translate(40, 60)">
          <rect width="100" height="120" rx="12" fill="var(--surface-muted)" stroke="var(--border)" strokeWidth="2" />
          <circle cx="50" cy="45" r="22" fill="var(--primary)" opacity="0.15" />
          <text x="50" y="52" textAnchor="middle" fill="var(--primary)" fontSize="16" fontWeight="bold">💻</text>
          <text x="50" y="85" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="bold">Client / Browser</text>
          <text x="50" y="102" textAnchor="middle" fill="var(--foreground)" opacity="0.6" fontSize="10">GET /api/v1/posts</text>
        </g>

        {/* Arrow 1: DNS & TCP */}
        <g transform="translate(155, 110)">
          <line x1="0" y1="10" x2="65" y2="10" stroke="var(--primary)" strokeWidth="2.5" strokeDasharray="4 4" />
          <polygon points="65,5 75,10 65,15" fill="var(--primary)" />
          <rect x="15" y="-14" width="45" height="18" rx="4" fill="var(--surface)" stroke="var(--border)" />
          <text x="37" y="-2" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="bold">TCP/TLS</text>
        </g>

        {/* Load Balancer */}
        <g transform="translate(245, 60)">
          <rect width="100" height="120" rx="12" fill="var(--surface-muted)" stroke="var(--border)" strokeWidth="2" />
          <rect x="25" y="35" width="50" height="12" rx="4" fill="var(--accent-teal)" opacity="0.2" />
          <text x="50" y="45" textAnchor="middle" fill="var(--accent-teal)" fontSize="10" fontWeight="bold">NGINX / ALB</text>
          <text x="50" y="85" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="bold">Load Balancer</text>
          <text x="50" y="102" textAnchor="middle" fill="var(--foreground)" opacity="0.6" fontSize="10">Reverse Proxy</text>
        </g>

        {/* Arrow 2: Reverse Proxy to App */}
        <g transform="translate(360, 110)">
          <line x1="0" y1="10" x2="65" y2="10" stroke="var(--primary)" strokeWidth="2.5" />
          <polygon points="65,5 75,10 65,15" fill="var(--primary)" />
          <rect x="12" y="-14" width="50" height="18" rx="4" fill="var(--surface)" stroke="var(--border)" />
          <text x="37" y="-2" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="bold">Keep-Alive</text>
        </g>

        {/* Backend App Server */}
        <g transform="translate(450, 40)">
          <rect width="140" height="160" rx="16" fill="var(--surface-muted)" stroke="var(--primary)" strokeWidth="2" />
          <text x="70" y="28" textAnchor="middle" fill="var(--primary)" fontSize="12" fontWeight="bold">Go / Node Backend</text>

          {/* Sub components inside server */}
          <rect x="15" y="42" width="110" height="26" rx="6" fill="var(--surface)" stroke="var(--border)" />
          <text x="70" y="58" textAnchor="middle" fill="var(--foreground)" fontSize="10">1. Router / Trie</text>

          <rect x="15" y="76" width="110" height="26" rx="6" fill="var(--surface)" stroke="var(--border)" />
          <text x="70" y="92" textAnchor="middle" fill="var(--foreground)" fontSize="10">2. Middleware Chain</text>

          <rect x="15" y="110" width="110" height="26" rx="6" fill="var(--surface)" stroke="var(--border)" />
          <text x="70" y="126" textAnchor="middle" fill="var(--foreground)" fontSize="10">3. Controller / Service</text>
        </g>

        {/* Arrow 3: Database Query */}
        <g transform="translate(605, 110)">
          <line x1="0" y1="10" x2="55" y2="10" stroke="var(--accent-amber)" strokeWidth="2.5" />
          <polygon points="55,5 65,10 55,15" fill="var(--accent-amber)" />
          <rect x="8" y="-14" width="40" height="18" rx="4" fill="var(--surface)" stroke="var(--border)" />
          <text x="28" y="-2" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="bold">SQL / ORM</text>
        </g>

        {/* Database */}
        <g transform="translate(680, 75)">
          <ellipse cx="40" cy="20" rx="40" ry="16" fill="var(--accent-amber)" opacity="0.2" stroke="var(--accent-amber)" strokeWidth="2" />
          <path d="M 0 20 L 0 70 C 0 78 18 84 40 84 C 62 84 80 78 80 70 L 80 20" fill="var(--surface-muted)" stroke="var(--accent-amber)" strokeWidth="2" />
          <path d="M 0 45 C 0 53 18 59 40 59 C 62 59 80 53 80 45" stroke="var(--accent-amber)" strokeWidth="2" fill="none" />
          <text x="40" y="65" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="bold">PostgreSQL</text>
        </g>
      </svg>
      <div className="mt-4 text-center text-xs text-foreground/60">
        Every HTTP request traverses physical network framing, TCP handshake, TLS encryption, reverse proxy load balancing, router radix matching, middleware security filters, and database disk page fetches.
      </div>
    </div>
  );
}
