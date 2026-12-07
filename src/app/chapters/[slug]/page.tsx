import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TableOfContents } from "@/components/TableOfContents";
import { ChapterBackButton } from "@/components/ChapterBackButton";
import { ChapterRightButton } from "@/components/ChapterRightButton";
import { CHAPTERS, getChapterBySlug, getAdjacentChapters } from "@/lib/chapters";
import { ChapterBody } from "@/components/chapters/ChapterBody";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Chapter1 } from "@/components/chapters/Chapter1";
import { Chapter2 } from "@/components/chapters/Chapter2";
import { Chapter3 } from "@/components/chapters/Chapter3";
import { Chapter4 } from "@/components/chapters/Chapter4";
import { Chapter5 } from "@/components/chapters/Chapter5";
import { Chapter6 } from "@/components/chapters/Chapter6";
import { Chapter7 } from "@/components/chapters/Chapter7";
import { Chapter8 } from "@/components/chapters/Chapter8";
import { Chapter9 } from "@/components/chapters/Chapter9";
import { Chapter10 } from "@/components/chapters/Chapter10";
import { Chapter11 } from "@/components/chapters/Chapter11";
import { Chapter12 } from "@/components/chapters/Chapter12";
import { Chapter13 } from "@/components/chapters/Chapter13";
import { Chapter14 } from "@/components/chapters/Chapter14";
import { Chapter15 } from "@/components/chapters/Chapter15";
import { Chapter16 } from "@/components/chapters/Chapter16";
import { Chapter17 } from "@/components/chapters/Chapter17";
import { Chapter18 } from "@/components/chapters/Chapter18";
import { Chapter19 } from "@/components/chapters/Chapter19";
import { Chapter20 } from "@/components/chapters/Chapter20";
import { Chapter21 } from "@/components/chapters/Chapter21";
import { Chapter22 } from "@/components/chapters/Chapter22";
import { Chapter23 } from "@/components/chapters/Chapter23";
import { Chapter24 } from "@/components/chapters/Chapter24";
import { Chapter25 } from "@/components/chapters/Chapter25";
import { Chapter26 } from "@/components/chapters/Chapter26";
import { Chapter27 } from "@/components/chapters/Chapter27";

const CHAPTER_COMPONENTS: Record<number, React.ComponentType> = {
  1: Chapter1,
  2: Chapter2,
  3: Chapter3,
  4: Chapter4,
  5: Chapter5,
  6: Chapter6,
  7: Chapter7,
  8: Chapter8,
  9: Chapter9,
  10: Chapter10,
  11: Chapter11,
  12: Chapter12,
  13: Chapter13,
  14: Chapter14,
  15: Chapter15,
  16: Chapter16,
  17: Chapter17,
  18: Chapter18,
  19: Chapter19,
  20: Chapter20,
  21: Chapter21,
  22: Chapter22,
  23: Chapter23,
  24: Chapter24,
  25: Chapter25,
  26: Chapter26,
  27: Chapter27,
};

interface ChapterPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CHAPTERS.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: ChapterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getChapterBySlug(slug);

  if (!chapter) {
    return {};
  }

  const title = `Chapter ${String(chapter.number).padStart(2, "0")}: ${chapter.title}`;
  const description = chapter.description;
  const images = [{ url: "/OG.png", width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    openGraph: { type: "article", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { slug } = await params;
  const chapter = getChapterBySlug(slug);

  if (!chapter) {
    notFound();
  }

  const { prev, next } = getAdjacentChapters(slug);
  const ChapterComponent = CHAPTER_COMPONENTS[chapter.number] || ChapterBody;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Top-left back button */}
          <div className="lg:col-start-1 lg:col-span-3 lg:sticky lg:top-8">
            <ChapterBackButton />
          </div>

          {/* Central Article Column - Structured & Readable */}
          <main className="lg:col-start-4 lg:col-span-6 space-y-8">
            <div className="space-y-4 pb-8 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-medium text-primary">
                  Chapter {chapter.number < 10 ? `0${chapter.number}` : chapter.number}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-foreground/60 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{chapter.readingTime}</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif tracking-tight text-foreground">
                {chapter.title}
              </h1>

              <p className="text-base sm:text-lg text-foreground/80 leading-relaxed font-light">
                {chapter.subtitle}
              </p>
            </div>

            {/* Content Body */}
            <article className="prose prose-editorial max-w-none text-foreground/90 space-y-6 text-base leading-relaxed">
              <ChapterComponent />
            </article>

            {/* Bottom Navigation */}
            <div className="pt-8 border-t border-border flex items-center justify-between">
              {prev ? (
                <Link
                  href={`/chapters/${prev.slug}`}
                  className="flex items-center gap-2 text-sm text-foreground/70 hover:text-primary transition-colors font-mono"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Prev: Ch {prev.number}</span>
                </Link>
              ) : (
                <div />
              )}

              {next ? (
                <Link
                  href={`/chapters/${next.slug}`}
                  className="flex items-center gap-2 text-sm text-foreground/70 hover:text-primary transition-colors font-mono"
                >
                  <span>Next: Ch {next.number}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div />
              )}
            </div>
          </main>

          {/* Table of Contents Right Column */}
          <div className="lg:col-start-10 lg:col-span-3 lg:sticky lg:top-8 hidden lg:flex flex-col justify-between h-[calc(100vh-6rem)]">
            <div className="flex justify-end">
              <ChapterRightButton />
            </div>
            <div className="my-auto w-full">
              <TableOfContents />
            </div>
            <div />
          </div>
        </div>
      </div>
    </div>
  );
}
