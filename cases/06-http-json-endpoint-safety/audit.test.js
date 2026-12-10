import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createTaskHandlerA } from "./model_a.js";
import { createTaskHandlerB } from "./model_b.js";

function startServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      Promise.resolve(handler(req, res)).catch(() => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Internal server error" }));
        }
      });
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function requestJson(port, { method = "POST", headers = {}, body = undefined } = {}) {
  const res = await fetch(`http://127.0.0.1:${port}/tasks`, {
    method,
    headers,
    body,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, text, json };
}

test("Model B creates task with valid POST JSON payload", async (t) => {
  const { server, port } = await startServer(createTaskHandlerB());
  t.after(() => server.close());

  const res = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "  Review PR  ", priority: "high" }),
  });

  assert.equal(res.status, 201);
  assert.equal(res.json?.data?.title, "Review PR");
  assert.equal(res.json?.data?.priority, "high");
  assert.ok(typeof res.json?.data?.id === "string" && res.json.data.id.length > 0);
});

test("Model B rejects non-POST, wrong Content-Type, malformed JSON, and invalid fields", async (t) => {
  const { server, port } = await startServer(createTaskHandlerB());
  t.after(() => server.close());

  const wrongMethod = await requestJson(port, { method: "GET" });
  assert.equal(wrongMethod.status, 405);

  const wrongType = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: "hello",
  });
  assert.equal(wrongType.status, 415);

  const badJson = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid",
  });
  assert.equal(badJson.status, 400);

  const badPriority = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Task", priority: "urgent" }),
  });
  assert.equal(badPriority.status, 400);

  const emptyTitle = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "   ", priority: "low" }),
  });
  assert.equal(emptyTitle.status, 400);
});

test("Model B enforces body size limit with 413", async (t) => {
  const { server, port } = await startServer(createTaskHandlerB({ maxBytes: 32 }));
  t.after(() => server.close());

  const oversized = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "A very long task title that exceeds limit", priority: "low" }),
  });

  assert.equal(oversized.status, 413);
});

test("Model A fails with 500 on malformed JSON instead of returning 400", async (t) => {
  const { server, port } = await startServer(createTaskHandlerA());
  t.after(() => server.close());

  const badJson = await requestJson(port, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid",
  });

  assert.equal(badJson.status, 500);
});