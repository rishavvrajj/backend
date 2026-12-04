import React from "react";
import Link from "next/link";
import { Terminal, GitBranch, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-muted/30 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-foreground tracking-tight">
                Backend from First Principles
              </span>
            </div>
            <p className="text-sm text-foreground/70 max-w-md leading-relaxed">
              A rigorous, illustration-rich 27-chapter reference exploring the machinery beneath modern backend engineering—from raw TCP sockets to distributed systems and AI loops.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground mb-4">
              Curriculum Modules
            </h4>
            <ul className="space-y-2.5 text-sm text-foreground/70">
              <li>
                <Link href="/chapters/01-http-and-cors" className="hover:text-primary transition-colors">
                  Module I: Core Protocols
                </Link>
              </li>
              <li>
                <Link href="/chapters/08-databases" className="hover:text-primary transition-colors">
                  Module II: Storage & Caching
                </Link>
              </li>
              <li>
                <Link href="/chapters/12-error-handling-and-fault-tolerance" className="hover:text-primary transition-colors">
                  Module III: Reliability & Scaling
                </Link>
              </li>
              <li>
                <Link href="/chapters/21-docker-k8s-and-ci-cd" className="hover:text-primary transition-colors">
                  Module IV: Production Architecture
                </Link>
              </li>
            </ul>
          </div>

          {/* Open source */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground mb-4">
              Open Source
            </h4>
            <ul className="space-y-2.5 text-sm text-foreground/70">
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <GitBranch className="w-4 h-4" />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  Report an Issue
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  Contributing Guide
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-foreground/50 gap-4">
          <p>© {new Date().getFullYear()} Backend from First Principles. Built with Next.js & Tailwind CSS.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for backend engineers worldwide.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
