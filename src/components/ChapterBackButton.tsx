"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function ChapterBackButton() {
  const router = useRouter();
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (!isLeaving) return;
    const timer = window.setTimeout(() => router.push("/"), 700);
    return () => window.clearTimeout(timer);
  }, [isLeaving, router]);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    setIsLeaving(true);
  };

  return (
    <Link
      href="/"
      aria-label="Back to all chapters"
      onClick={handleClick}
      className="group inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <span
        className={`relative flex transition-transform duration-200 ease-out group-hover:rotate-[15deg] ${
          isLeaving ? "animate-back-spin-out" : ""
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          className="h-8 w-8"
          aria-hidden="true"
        >
          <circle fill="#f47421" cy="50" cx="50" r="45" />
          <circle
            fill="none"
            stroke="#ffffff"
            strokeWidth="8.55"
            cx="50"
            cy="50"
            r="21.825"
          />
          <g id="ubuntu-friend">
            <circle fill="#f47421" cx="19.4" cy="50" r="8.4376" />
            <path stroke="#f47421" strokeWidth="3.2378" d="M67,50H77" />
            <circle fill="#ffffff" cx="19.4" cy="50" r="6.00745" />
          </g>
          <use href="#ubuntu-friend" transform="rotate(120,50,50)" />
          <use href="#ubuntu-friend" transform="rotate(240,50,50)" />
        </svg>
      </span>
    </Link>
  );
}
