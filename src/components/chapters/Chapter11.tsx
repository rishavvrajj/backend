import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter11() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 11 / Search & Indexing</span>
        <h2 id="full-text-search-elasticsearch" className="text-3xl font-serif font-bold text-foreground">
          Full-Text Search & Elasticsearch: Inverted Indices, BM25 Scoring & Fuzzy Matching
        </h2>
      </div>

      <p>
        A first-principles walkthrough of why relational databases choke on text search (`ILIKE '%term%'`), how inverted indices invert document-to-word mappings, how BM25 relevance scoring works, and when to use Postgres Full-Text Search versus dedicated distributed search engines like Elasticsearch.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">NORMAL VS INVERTED INDEX</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Normal Index:</strong> Document → Words (find words in a doc)</div>
          <div><strong>Inverted Index:</strong> Word → Documents (find docs containing a word instantly)</div>
        </div>
      </div>

      <h3 id="origin-story-why-search-got-hard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Why SQL `ILIKE '%term%'` Fails at Scale
      </h3>
      <p>
        Relational databases act like a librarian performing a sequential scan over every row when given a leading wildcard query. Because a B-tree index requires a sorted prefix, leading wildcards disable index usage entirely, causing latency to balloon from 50ms to 30 seconds as tables grow from thousands to millions of rows.
      </p>

      <h3 id="the-inverted-index" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. The Inverted Index & Text Analysis Pipeline
      </h3>
      <p>
        Instead of scanning documents, search engines build an <strong>inverted index</strong> mapping every term to the documents containing it (posting lists). Incoming text passes through an analysis pipeline:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Tokenisation:</strong> Breaking text into individual words.</li>
        <li><strong>Normalisation:</strong> Converting to lowercase.</li>
        <li><strong>Stemming / Lemmatisation:</strong> Reducing words to their root (e.g., "running" → "run").</li>
      </ul>

      <h3 id="elasticsearch-architecture-and-mapping" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Elasticsearch Architecture & Field Mappings
      </h3>
      <p>
        Built on Apache Lucene, Elasticsearch stores JSON documents and provides near real-time search. The mapping distinction is critical:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><code>text</code>: Analysed, tokenised, and stemmed for full-text search.</li>
        <li><code>keyword</code>: Stored unanalysed for exact-match filtering (e.g., status codes, tags).</li>
      </ul>

      <CodeBlock
        language="python"
        filename="search_es.py"
        code={`from elasticsearch import Elasticsearch

es = Elasticsearch("http://localhost:9200")

def search_products(query_str: str):
    response = es.search(
        index="products",
        query={
            "multi_match": {
                "query": query_str,
                "fields": ["name^3", "description^1.5"],
                "fuzziness": "AUTO"
            }
        }
    )
    return [hit["_source"] for hit in response["hits"]["hits"]]`}
      />

      <h3 id="bm25-relevance-scoring" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. BM25 Relevance Scoring & Fuzzy Matching
      </h3>
      <p>
        <strong>BM25 (Best Match 25)</strong> ranks documents using Term Frequency (TF), Inverse Document Frequency (IDF), document length normalisation, and field boosting. For typo tolerance, <strong>Fuzzy Search</strong> uses Levenshtein edit distance (`fuzziness: "AUTO"`) to match misspelled terms in milliseconds.
      </p>

      <Callout type="tip" title="Search Summary">
        Relational `ILIKE` queries fail at scale because leading wildcards prevent index usage. Full-text search engines use inverted indices and BM25 scoring to deliver sub-millisecond relevance-ranked search. Use Postgres FTS for moderate needs and Elasticsearch for search-first products at scale.
      </Callout>
    </>
  );
}
