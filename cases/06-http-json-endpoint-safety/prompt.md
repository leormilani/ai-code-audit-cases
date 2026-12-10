# Prompt

Implement a Node.js HTTP request handler (using only built-in modules) for `POST /tasks` that parses and validates a JSON task payload (`{ "title": string, "priority": "low" | "medium" | "high" }`).

## Requirements & Constraints
- Use only Node.js built-in modules (no third-party packages).
- Enforce `POST` method (`405`) and `application/json` content type (`415`).
- Reject malformed JSON or invalid `title`/`priority` fields with `400`, and enforce a maximum body size (`413`).
- Return `201` with a JSON response containing the created task and never leak internal stack traces.