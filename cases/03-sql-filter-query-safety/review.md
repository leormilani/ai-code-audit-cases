## Verdict: Model B is significantly better than Model A.

### Why Model B wins
- **SQL injection prevention:** Model B uses positional placeholders (`$1`, `$2`, ...) and a `params` array instead of interpolating untrusted strings directly into the SQL clause.
- **Strict input and schema validation:** Model B enforces an allowlist of supported filter keys (`status`, `role`, `minAge`), validates enum values, and checks that `minAge` is a non-negative integer.
- **Constraint adherence:** Implements the filter builder using only standard JavaScript with zero external libraries.

### Flaws in Model A
- **Direct string interpolation:** Interpolates `filters.status` and `filters.role` directly inside single quotes in the SQL query, creating a classic SQL injection vulnerability.
- **Missing validation & ignored unknown fields:** Does not reject unexpected filter keys or validate invalid/negative/non-integer values such as `minAge`.

### Minor note on Model B
- If additional optional filters are added later, keeping the allowlist centralized ensures new fields automatically receive type and value checks.