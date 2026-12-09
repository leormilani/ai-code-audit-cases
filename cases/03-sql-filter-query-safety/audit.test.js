const test = require("node:test");
const assert = require("node:assert/strict");
const { buildSafeUserFilterQuery: buildA } = require("./model_a");
const { buildSafeUserFilterQuery: buildB } = require("./model_b");

test("Model B builds parameterized query with valid filters", () => {
  const result = buildB({ status: "active", role: "editor", minAge: 18 });
  assert.equal(result.sql, "WHERE status = $1 AND role = $2 AND age >= $3");
  assert.deepEqual(result.params, ["active", "editor", 18]);
});

test("Model B handles empty filters cleanly", () => {
  const result = buildB({});
  assert.equal(result.sql, "");
  assert.deepEqual(result.params, []);
});

test("Model B rejects unknown fields and invalid values", () => {
  assert.throws(() => buildB({ isAdmin: true }), /Unsupported filter field/);
  assert.throws(() => buildB({ status: "active' OR '1'='1" }), /Invalid status/);
  assert.throws(() => buildB({ role: "superuser" }), /Invalid role/);
  assert.throws(() => buildB({ minAge: -5 }), /Invalid minAge/);
  assert.throws(() => buildB({ minAge: "20" }), /Invalid minAge/);
});

test("Model A exposes SQL injection and missing validation flaws", () => {
  const injectionAttempt = buildA({ status: "active' OR '1'='1" });
  assert.ok(injectionAttempt.sql.includes("OR '1'='1"));
  assert.deepEqual(injectionAttempt.params, []);
});