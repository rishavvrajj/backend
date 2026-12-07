import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter8() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 08 / Persistence</span>
          <h2 id="databases-postgresql" className="text-3xl font-serif font-bold text-foreground">
            Databases & PostgreSQL: Disk Persistence, Modeling, Indexing & Transactions
          </h2>
        </div>
        <p>
          A first-principles walkthrough of the persistence layer every backend relies on. Why databases live on disk, relational schema modeling, constraints and referential integrity, joins and parameterization, B-tree indexes, ACID transactions, and production essentials like connection pooling and avoiding N+1 queries.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">RAM VS DISK TRADEOFF</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
            <div><strong>RAM (Primary):</strong> extremely fast, expensive, volatile (used for Caching / Redis)</div>
            <div><strong>Disk (Secondary):</strong> slower, cheap, persistent (used for Databases / Postgres)</div>
          </div>
        </div>

        <h3 id="why-databases-exist" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. Why Databases Exist & Why Not Text Files
        </h3>
        <p>
          Databases persist information across sessions. Plain text files fail at scale due to slow parsing, lack of structure, and zero concurrency control (leading to lost-update race conditions). A DBMS provides structured organization, access methods, integrity, and concurrency safety.
        </p>

        <h3 id="relational-vs-non-relational" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Relational (SQL) vs. Non-Relational (NoSQL) & Why Postgres
        </h3>
        <p>
          Relational databases enforce strict schemas and data integrity via SQL. Postgres is the sensible default due to its open-source nature, SQL standard compliance, extensibility, and first-class `jsonb` support which handles schemaless document storage without needing a separate NoSQL store.
        </p>

        <h3 id="data-types-and-modeling" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Data Types & Modeling Relationships
        </h3>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Money & Text:</strong> Always use `decimal(10,2)` (or `numeric`) for currency to prevent floating-point rounding errors. Prefer `text` over `varchar(n)` in Postgres. Use `jsonb` over plain `json`.</li>
          <li><strong>Relationships:</strong> One-to-one (user profiles), one-to-many (projects to tasks via foreign keys), and many-to-many (users and projects via a linking table with composite primary keys).</li>
          <li><strong>Constraints:</strong> Primary keys, NOT NULL, UNIQUE, FOREIGN KEY with cascading rules (`ON DELETE CASCADE`, `RESTRICT`, `SET NULL`), and CHECK constraints.</li>
        </ul>

        <CodeBlock
          language="sql"
          filename="schema.sql"
          code={`CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');

CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  status      task_status NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
        />

        <h3 id="querying-joins-and-indexes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. Querying, Joins & B-Tree Indexes
        </h3>
        <p>
          Always build queries starting from the <code>FROM</code> clause. Use <code>LEFT JOIN</code> to preserve parent rows even without matches, and <strong>always parameterize queries</strong> to prevent SQL injection. <strong>Indexes</strong> (backed internally by B-trees) replace slow sequential scans with direct disk jumps on columns used in <code>WHERE</code>, <code>JOIN</code>, and <code>ORDER BY</code> clauses.
        </p>

        <h3 id="transactions-acid-and-production" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          5. Transactions (ACID) & Production Essentials
        </h3>
        <p>
          Transactions guarantee <strong>ACID</strong> (Atomicity, Consistency, Isolation, Durability) for multi-step operations like money transfers. In production, prevent the **N+1 query problem** by collapsing loops into single JOINs, use connection pools, verify index usage with <code>EXPLAIN ANALYZE</code>, and implement soft deletes (`deleted_at TIMESTAMPTZ`) where historical auditing is required.
        </p>

        <h3 id="database-cheat-sheet" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Databases Cheat-Sheet
        </h3>
        <div className="overflow-x-auto my-4">
          <table className="w-full text-left text-sm border-collapse border border-border">
            <thead>
              <tr className="bg-muted/50">
                <th className="p-2.5 border border-border">Concept</th>
                <th className="p-2.5 border border-border">Rule / Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2.5 border border-border font-medium">Money & Decimals</td><td className="p-2.5 border border-border">Always use `decimal(10,2)` for currency; never floats.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Text & JSON</td><td className="p-2.5 border border-border">Prefer `text` over `varchar` and `jsonb` over plain `json`.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Foreign Keys</td><td className="p-2.5 border border-border">Define explicit referential integrity (`ON DELETE CASCADE` / `RESTRICT`).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Parameterization</td><td className="p-2.5 border border-border">Never concatenate strings into SQL; always use parameterized placeholders.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Indexes</td><td className="p-2.5 border border-border">Index columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">ACID Transactions</td><td className="p-2.5 border border-border">Wrap multi-step writes in transactions to ensure atomicity and consistency.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">N+1 Queries</td><td className="p-2.5 border border-border">Replace loops of queries with single JOINs or aggregated JSON.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="Database Summary">
          Databases persist data on disk with ACID guarantees. Default to PostgreSQL, model relationships with proper foreign keys and constraints, query safely via parameterization and JOINs, accelerate reads with B-tree indexes, and protect performance with connection pools and batching.
        </Callout>
      </>
      ) :
    </>
  );
}
