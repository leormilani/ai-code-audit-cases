Write a `buildSafeUserFilterQuery(filters)` function in JavaScript (no external libraries) that builds a parameterized SQL `WHERE` clause and `params` array for querying a `users` table (`status`, `role`, `minAge`).

## Requirements & Constraints
- Do not use any third-party packages.
- Never interpolate raw user values directly into SQL strings (must use positional placeholders like `$1`, `$2`, ...).
- Validate allowed filter keys and enum/type values (`status` in `['active', 'inactive']`, `role` in `['admin', 'user', 'editor']`, `minAge` as a non-negative integer).
- Throw a descriptive `Error` on unsupported filter fields or invalid filter values.