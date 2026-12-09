function paginate(items, page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  const totalPages = Math.ceil(items.length / pageSize);

  return {
    data,
    page,
    pageSize,
    totalItems: items.length,
    totalPages,
  };
}

module.exports = { paginate };