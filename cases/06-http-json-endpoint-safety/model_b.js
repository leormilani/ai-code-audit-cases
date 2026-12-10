const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const DEFAULT_MAX_BYTES = 1024 * 16; // 16 KB

function sendJson(res, statusCode, payload) {
  if (res.writableEnded) return;
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readBodyWithLimit(req, maxBytes) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      const err = new Error("Payload too large");
      err.code = "PAYLOAD_TOO_LARGE";
      throw err;
    }
    chunks.push(buf);
  }

  return Buffer.concat(chunks).toString("utf8");
}

export function createTaskHandlerB(options = {}) {
  const maxBytes =
    typeof options.maxBytes === "number" && options.maxBytes > 0
      ? options.maxBytes
      : DEFAULT_MAX_BYTES;

  return async (req, res) => {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return sendJson(res, 405, { error: "Method not allowed" });
    }

    const contentType = String(req.headers?.["content-type"] || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      return sendJson(res, 415, { error: "Content-Type must be application/json" });
    }

    let rawBody;
    try {
      rawBody = await readBodyWithLimit(req, maxBytes);
    } catch (err) {
      if (err?.code === "PAYLOAD_TOO_LARGE") {
        return sendJson(res, 413, { error: "Request body exceeds size limit" });
      }
      return sendJson(res, 400, { error: "Unable to read request body" });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return sendJson(res, 400, { error: "Malformed JSON payload" });
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return sendJson(res, 400, { error: "Payload must be a JSON object" });
    }

    const title = typeof parsed.title === "string" ? parsed.title.trim() : "";
    if (!title) {
      return sendJson(res, 400, { error: "Field 'title' must be a non-empty string" });
    }

    const priority = parsed.priority;
    if (typeof priority !== "string" || !ALLOWED_PRIORITIES.has(priority)) {
      return sendJson(res, 400, {
        error: "Field 'priority' must be one of: low, medium, high",
      });
    }

    const task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      priority,
    };

    return sendJson(res, 201, { data: task });
  };
}