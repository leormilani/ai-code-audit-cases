# AI Code Audit & RLHF Evaluation Cases

A curated collection of software engineering code audits, edge-case test suites, and technical evaluations modeled after real-world **AI Code Evaluation & RLHF (Reinforcement Learning from Human Feedback)** workflows.

## Included Audit Cases

| Case | Stack | Focus Area | Key Audit Findings |
| :--- | :--- | :--- | :--- |
| [`01-array-pagination`](./cases/01-array-pagination) | JavaScript (Node.js) | Input Validation & Edge Cases | Non-array type guards, negative/zero page clamping, and empty array handling. |
| [`02-go-rate-limiter-concurrency`](./cases/02-go-rate-limiter-concurrency) | Go | Concurrency & Boundary Safety | `sync.Mutex` protection against concurrent map read/write races and invalid config sanitization. |
| [`03-sql-filter-query-safety`](./cases/03-sql-filter-query-safety) | JavaScript (Node.js) | Security & Query Parameterization | Positional SQL placeholders (`$1`, `$2`, ...) and strict allowlist validation to prevent SQL injection. |

## Repository Structure

Each case inside `cases/` simulates a realistic LLM code-generation evaluation task:
- `prompt.md` — Original user prompt, requirements, and negative constraints.
- `model_a.js` / `model_a.go` — Candidate implementation containing subtle bugs, race conditions, or security flaws.
- `model_b.js` / `model_b.go` — Production-safe implementation satisfying all constraints and edge cases.
- `audit.test.js` / `audit_test.go` — Automated unit and edge-case tests verifying correctness and exposing flaws.
- `review.md` — Structured technical evaluation and rubric justification in English.

## Running the Tests

Zero external dependencies are required—both test suites run using native language tooling:

### JavaScript / Node.js Cases (v18 or higher and Go v1.21 or higher.)
```bash
node --test
