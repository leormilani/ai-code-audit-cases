# Prompt

Write a thread-safe in-memory rate limiter in Go (using only the standard library) with `Allow(key string) bool` that permits up to `limit` requests per `window` duration per key.

## Requirements & Constraints
- Use only the Go standard library (no external dependencies).
- Must be safe for concurrent access across multiple goroutines (`go test -race`).
- Handle invalid configuration safely (e.g., `limit <= 0` or `window <= 0`) without panicking or causing unexpected behavior.