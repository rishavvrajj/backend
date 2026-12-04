"use client";

import React, { useEffect, useState } from "react";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents() {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const articleElements = document.querySelectorAll("article h2, article h3");
    const items: TocItem[] = Array.from(articleElements).map((el) => {
      if (!el.id) {
        el.id = el.textContent?.toLowerCase().replace(/[^\w]+/g, "-") || "";
      }
      return {
        id: el.id,
        text: el.textContent || "",
        level: el.tagName === "H2" ? 2 : 3,
      };
    });
    setHeadings(items);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-80px 0% -60% 0%" }
    );

    articleElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (headings.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-xs uppercase tracking-wider text-foreground/70">
        On This Page
      </h3>
      <nav className="space-y-1.5 text-xs">
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            className={`block transition-colors py-1 ${
              heading.level === 3 ? "pl-3 border-l border-border" : ""
            } ${
              activeId === heading.id
                ? "text-primary font-semibold"
                : "text-foreground/70 hover:text-foreground"
            }`}
          >
            {heading.text}
          </a>
        ))}
      </nav>
    </div>
  );
}
