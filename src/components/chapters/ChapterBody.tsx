import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";
import type { Chapter } from "@/lib/chapters";

interface ChapterBodyProps {
  chapter: Chapter;
}

export function ChapterBody({ chapter }: ChapterBodyProps) {
  return (
    <>
      <Callout type="note" title="Abstract">
        {chapter.abstract}
      </Callout>

      <h2 id="why-it-exists" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
        1. Why It Exists
      </h2>
      <p>
        {chapter.whyItExists}
      </p>

      <h2 id="key-concepts" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
        2. Key Concepts & Mechanics
      </h2>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        {chapter.keyConcepts.map((concept, idx) => (
          <li key={idx} className="leading-relaxed">
            {concept}
          </li>
        ))}
      </ul>

      {chapter.codeSnippet && (
        <>
          <h2 id="implementation" className="text-2xl font-serif font-bold text-foreground pt-4 mb-3">
            3. Worked Implementation ({chapter.languages.join(" · ")})
          </h2>
          <CodeBlock
            language={chapter.codeSnippet.language}
            filename={chapter.codeSnippet.filename}
            code={chapter.codeSnippet.code}
          />
        </>
      )}

      <Callout type="tip" title="Production Guidance">
        {chapter.description}
      </Callout>
    </>
  );
}
