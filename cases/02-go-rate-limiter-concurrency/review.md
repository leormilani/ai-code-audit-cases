## Verdict: Model B is significantly better than Model A.

### Why Model B wins
- **Concurrency safety:** Model B protects map mutations and reads with a `sync.Mutex`, preventing race conditions when called concurrently from multiple goroutines.
- **Input and boundary validation:** Model B normalizes negative limits and non-positive durations in `NewLimiterB` and rejects empty keys cleanly.
- **Standard library compliance:** Both models rely solely on Go's standard library (`time`, `sync`), following the prompt's constraints.

### Flaws in Model A
- **Data race / map concurrency bug:** `LimiterA.Allow` reads and writes `l.requests[key]` without synchronization, which can trigger a concurrent map read/write crash under parallel goroutines.
- **Missing edge-case guards:** Non-positive `limit` or `window` values are not sanitized during initialization.

### Minor note on Model B
- Over time, keys that no longer make requests remain in `l.requests` unless periodic cleanup or eviction is added, which is acceptable for short-lived or bounded key sets.
Como rodar e inicializar o módulo Go