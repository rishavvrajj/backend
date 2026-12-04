"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  language?: string;
  filename?: string;
  code: string;
}

export function CodeBlock({ language = "typescript", filename, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-border bg-[#0E1015] shadow-md">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#181B22] border-b border-border/40 text-xs text-zinc-400 font-mono">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          {filename && <span className="text-zinc-300 font-semibold ml-2">{filename}</span>}
        </div>
        <div className="flex items-center gap-3">
          <span className="uppercase text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded">
            {language}
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Copy code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className="p-4 overflow-x-auto font-mono text-xs sm:text-sm text-zinc-200 leading-relaxed">
        <pre className="font-mono">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
