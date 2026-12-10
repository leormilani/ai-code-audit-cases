# Prompt

Implement a retry helper in Python (using only the standard library) that executes a callable `fn` with exponential backoff, optional jitter, input validation, and non-retryable exception handling.

## Requirements & Constraints
- Use only the Python standard library (no third-party packages).
- Validate `max_retries >= 0`, `base_delay >= 0`, and `max_delay >= base_delay` (raising `ValueError` on invalid configuration).
- Do not retry when an exception matches `non_retryable` types; re-raise immediately.
- Cap sleep delays at `max_delay` and return the successful result or raise the last retryable error after exhausting attempts.