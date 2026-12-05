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
    <div className="space-y-4">
      <div className="mind-toc-list flex flex-col items-end space-y-2">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;

          return (
            <a
              key={heading.id}
              href={`#${heading.id}`}
              className="mind-toc-row group/row relative flex w-full items-center justify-end py-1 transition-all"
              aria-current={isActive ? "location" : undefined}
            >
              {/* Baton / Line (visible by default, hides on hover) */}
              <span className="mind-toc-baton flex items-center justify-end transition-all duration-200 group-hover/row:opacity-0 group-hover/row:scale-x-50">
                <span className={`h-[2px] shrink-0 rounded-full transition-all duration-200 ease-out ${isActive ? "w-8 bg-primary" : "w-4 bg-foreground/40"}`}></span>
              </span>

              {/* Label (hidden by default, appears on hover as clean text) */}
              <span className="mind-toc-label absolute right-0 flex items-center justify-end whitespace-nowrap text-right text-[13px] font-medium text-foreground opacity-0 pointer-events-none transition-all duration-200 group-hover/row:opacity-100 group-hover/row:pointer-events-auto py-1">
                {heading.text}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
