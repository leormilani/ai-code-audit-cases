# AI Code Audit & RLHF Evaluation Cases

A curated portfolio of software engineering code audits, edge-case unit tests, and structured technical reviews designed around real-world **AI Code Evaluation & RLHF (Reinforcement Learning from Human Feedback)** workflows.

Each case compares two model responses (`model_a` vs. `model_b`) to the same prompt, exposes subtle bugs or security/concurrency flaws through automated tests, and documents why one implementation is safer and more reliable than the other.

---

## Included Audit Cases

| Case | Stack | Focus Area | What Is Evaluated & Key Findings |
| :--- | :--- | :--- | :--- |
| [`01-array-pagination`](./cases/01-array-pagination) | JavaScript (Node.js) | Input Validation & Edge Cases | Checks array type guards, empty arrays, invalid/non-positive `page` and `pageSize` values, and safe slice bounds. |
| [`02-go-rate-limiter-concurrency`](./cases/02-go-rate-limiter-concurrency) | Go | Concurrency & Boundary Safety | Evaluates `sync.Mutex` protection under concurrent goroutine access, time-window enforcement, and invalid limit handling. |
| [`03-sql-filter-query-safety`](./cases/03-sql-filter-query-safety) | JavaScript (Node.js) | Security & Query Parameterization | Contrasts raw SQL string interpolation (SQL injection risk) against parameterized placeholders (`$1`, `$2`, ...) and strict allowlist validation. |
| [`04-go-concurrent-job-queue-validation`](./cases/04-go-concurrent-job-queue-validation) | Go | Concurrency, Context & Payload Validation | Audits job field validation (`ID` and `MaxRetries`), `context.Context` cancellation/timeout handling, and race-safe shutdown (`sync.RWMutex` + `sync.Once`). |
| [`05-python-retry-backoff-validation`](./cases/05-python-retry-backoff-validation) | Python | Resilience, Backoff & Exception Filtering | Evaluates parameter validation (`max_retries`, `base_delay`, `max_delay`), bounded exponential backoff with jitter, and immediate re-raise of non-retryable exceptions. |
| [`06-http-json-endpoint-safety`](./cases/06-http-json-endpoint-safety) | JavaScript (Node.js HTTP) | API Protocol, Payload Limits & Schema Validation | Verifies HTTP method (`405`), `Content-Type` (`415`), request body size caps (`413`), malformed JSON handling (`400`), and safe JSON error responses. |

---

## Repository Structure & Anatomy of Each Case

All audit cases live inside `cases/` and follow a consistent, language-agnostic layout so reviewers can quickly inspect both the prompt and the evidence behind the verdict:

* `prompt.md` — The task specification given to the models, including functional requirements and negative constraints (such as using only the standard library or avoiding unsafe string concatenation).
* `model_a.js` / `model_a.go` / `model_a.py` — A candidate implementation that may look plausible at first glance but contains subtle defects (missing edge-case guards, race conditions, SQL injection risk, unbounded retries, or unhandled HTTP payload errors).
* `model_b.js` / `model_b.go` / `model_b.py` — A stronger, production-minded implementation that satisfies the requirements, handles invalid inputs explicitly, and respects concurrency/security constraints.
* `audit.test.js` / `audit_test.go` / `audit_test.py` — Automated tests that verify expected behavior on the stronger implementation and reproduce/demonstrate flaws or edge cases on the weaker one.
* `review.md` — A structured technical review explaining the final verdict, concrete flaws found, and trade-offs or minor improvements.

---

## Running the Tests

No third-party dependencies or external test frameworks are required. All three language runtimes use built-in test runners.

### JavaScript / Node.js Cases (Node.js v18 or higher)

Run all JavaScript and HTTP endpoint audit tests using the native `node:test` runner:

```bash
node --test