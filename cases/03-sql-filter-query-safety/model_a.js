function buildSafeUserFilterQuery(filters = {}) {
  const clauses = [];

  if (filters.status) {
    clauses.push(`status = '${filters.status}'`);
  }

  if (filters.role) {
    clauses.push(`role = '${filters.role}'`);
  }

  if (filters.minAge !== undefined) {
    clauses.push(`age >= ${filters.minAge}`);
  }

  return {
    sql: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params: [],
  };
}

module.exports = { buildSafeUserFilterQuery };