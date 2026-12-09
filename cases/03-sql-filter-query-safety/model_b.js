const ALLOWED_STATUS = new Set(["active", "inactive"]);
const ALLOWED_ROLES = new Set(["admin", "user", "editor"]);
const ALLOWED_KEYS = new Set(["status", "role", "minAge"]);

function buildSafeUserFilterQuery(filters = {}) {
  if (filters === null || typeof filters !== "object" || Array.isArray(filters)) {
    throw new TypeError("Filters must be a plain object.");
  }

  for (const key of Object.keys(filters)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new Error(`Unsupported filter field: ${key}`);
    }
  }

  const clauses = [];
  const params = [];

  if (Object.prototype.hasOwnProperty.call(filters, "status") && filters.status !== undefined) {
    if (typeof filters.status !== "string" || !ALLOWED_STATUS.has(filters.status)) {
      throw new Error("Invalid status filter value.");
    }
    params.push(filters.status);
    clauses.push(`status = $${params.length}`);
  }

  if (Object.prototype.hasOwnProperty.call(filters, "role") && filters.role !== undefined) {
    if (typeof filters.role !== "string" || !ALLOWED_ROLES.has(filters.role)) {
      throw new Error("Invalid role filter value.");
    }
    params.push(filters.role);
    clauses.push(`role = $${params.length}`);
  }

  if (Object.prototype.hasOwnProperty.call(filters, "minAge") && filters.minAge !== undefined) {
    if (!Number.isInteger(filters.minAge) || filters.minAge < 0) {
      throw new Error("Invalid minAge filter value.");
    }
    params.push(filters.minAge);
    clauses.push(`age >= $${params.length}`);
  }

  return {
    sql: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

module.exports = { buildSafeUserFilterQuery };