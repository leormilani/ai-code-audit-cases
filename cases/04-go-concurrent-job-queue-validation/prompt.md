# Prompt

Implement a concurrent job dispatcher in Go (using only the standard library) with `Submit(ctx context.Context, job Job) error` and `Close() error` that validates incoming jobs and processes them safely across worker goroutines.

## Requirements & Constraints
- Use only the Go standard library (no external dependencies).
- Validate job fields (`ID` non-empty, `MaxRetries >= 0`) and reject submissions after `Close()` or when `ctx` is already canceled/expired.
- Avoid data races, deadlocks, or panics under concurrent submissions and shutdown.