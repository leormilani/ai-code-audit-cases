# Prompt

Write a `paginate(items, page, pageSize)` function in JavaScript (no external libraries) that returns an object with `{ data, page, pageSize, totalItems, totalPages }`.

## Requirements & Constraints
- Do not use any third-party packages.
- Default values: `page = 1`, `pageSize = 10`.
- Safely handle invalid inputs (`null`, `undefined`, non-array `items`, `page <= 0`, `pageSize <= 0`, non-integer values) and empty arrays (`[]`).