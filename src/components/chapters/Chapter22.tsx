import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter22() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 22 / Production</span>
        <h2 id="automated-testing" className="text-3xl font-serif font-bold text-foreground">
          Automated Testing: Test Pyramids, Testcontainers, Contract Testing & Fuzzing
        </h2>
      </div>

      <p>
        Automated tests are the safety rails that empower engineers to refactor codebases fearlessly. Without comprehensive test suites, every code change risks introducing silent regression bugs in production. However, writing slow, brittle end-to-end test suites that flake randomly undermines team velocity.
      </p>

      <p>
        This chapter explores the principles of robust testing: the Test Pyramid, mocking vs real integration testing using <strong>Testcontainers</strong> (spinning up real PostgreSQL and Redis instances in Docker during tests), API contract testing (Pact), and property-based fuzzing.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">THE TEST PYRAMID ARCHITECTURE</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Unit Tests:</strong> Fast, isolated, deterministic checks of individual functions/methods.</div>
          <div><strong>Integration Tests:</strong> Testing service logic against real databases via Testcontainers.</div>
          <div><strong>Contract Tests:</strong> Verifying microservice API compatibility without full e2e overhead.</div>
          <div><strong>E2E Tests:</strong> Full black-box browser/client journeys through the running stack.</div>
        </div>
      </div>

      <h3 id="the-test-pyramid" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. The Test Pyramid
      </h3>
      <p>
        The Test Pyramid dictates that your test suite should consist of many fast, cheap unit tests at the base, a robust layer of integration tests in the middle, and a small number of slow, comprehensive end-to-end (E2E) tests at the top. Inverting this pyramid into an “ice cream cone”—few unit tests and massive brittle E2E browser tests—leads to agonizingly slow CI pipelines and flaky test failures.
      </p>

      <h3 id="testcontainers-real-dependencies-in-integration-tests" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Testcontainers: Real Dependencies in Integration Tests
      </h3>
      <p>
        Mocking databases with SQLite or mock interfaces often hides subtle SQL dialect differences, timezone bugs, and transaction isolation edge cases. <strong>Testcontainers</strong> is a library that allows programmatic provisioning of short-lived, throwaway Docker containers (PostgreSQL, Redis, Kafka) directly inside your test suite lifecycle, ensuring integration tests run against real production database engines.
      </p>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Production Implementations: Python Pytest & Go Testing
      </h3>
      <p>
        Below are idiomatic test snippets using Pytest (Python) and Go testing.
      </p>

      <CodeBlock
        language="python"
        filename="test_users.py"
        code={`import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_create_user_success():
    response = client.post("/api/v1/users", json={
        "username": "alice",
        "email": "alice@example.com",
        "age": 30
    })
    assert response.status_code == 201
    data = response.json()
    assert data["username"] == "alice"
    assert "id" in data

def test_create_user_invalid_age():
    response = client.post("/api/v1/users", json={
        "username": "bob",
        "email": "bob@example.com",
        "age": 15  # Violates ge=18 rule
    })
    assert response.status_code == 422`}
      />

      <p className="mt-4">
        Go unit test with table-driven testing:
      </p>

      <CodeBlock
        language="go"
        filename="math_test.go"
        code={`package main

import "testing"

func TestCalculateDiscount(t *testing.T) {
	tests := []struct {
		name     string
		price    float64
		isVIP    bool
		expected float64
	}{
		{"Standard User No Discount", 100.0, false, 100.0},
		{"VIP User 20% Discount", 100.0, true, 80.0},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := CalculateDiscount(tt.price, tt.isVIP)
			if got != tt.expected {
				t.Errorf("got %v, expected %v", got, tt.expected)
			}
		})
	}
}`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Secret Isolation in Tests:</strong> Never hardcode production database credentials or API keys in test fixtures or mock configurations.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Speed vs Fidelity:</strong> In-memory mock databases run instantly but miss DB-specific bugs. Testcontainers take seconds to spin up but guarantee 100% database fidelity.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Flaky Tests Due to Shared State:</strong> Tests that depend on global database rows or shared order can flake when run concurrently. <em>Mitigation:</em> Wrap each test case in an isolated database transaction that rolls back upon completion.</li>
      </ul>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Testing Best Practices">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Enforce a minimum code coverage threshold (e.g., 80%) in CI/CD pipeline checks.</li>
          <li>Use table-driven tests in Go and parametrized tests in Pytest to test exhaustive edge cases cleanly.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Testcontainers</dt>
          <dd className="text-foreground/80">A library that provides lightweight, throwaway instances of common databases and brokers in Docker for tests.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Table-Driven Testing</dt>
          <dd className="text-foreground/80">A testing pattern where test inputs and expected outputs are structured in an array/slice of test cases.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>What is the Test Pyramid, and why is an "ice cream cone" test architecture detrimental to engineering teams?</li>
        <li>How do Testcontainers improve integration test fidelity compared to SQLite mocks?</li>
        <li>What causes flaky tests in concurrent test suites, and how do database transaction rollbacks solve it?</li>
        <li>How do contract tests (like Pact) differ from traditional end-to-end integration tests?</li>
        <li>What are the benefits of table-driven testing in Go?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>TestPyramid (Martin Fowler / martinfowler.com).</li>
        <li>Testcontainers Official Documentation (testcontainers.com).</li>
        <li>The Pragmatic Programmer (Andy Hunt and Dave Thomas).</li>
      </ul>
    </>
  );
}
