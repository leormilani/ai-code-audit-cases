function paginate(items, page = 1, pageSize = 10) {
  if (!Array.isArray(items)) {
    throw new TypeError("Expected 'items' to be an array.");
  }

  const safePageSize =
    Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 10;
  const safePage =
    Number.isInteger(page) && page > 0 ? page : 1;

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const clampedPage = Math.min(safePage, totalPages);
  const start = (clampedPage - 1) * safePageSize;

  return {
    data: totalItems === 0 ? [] : items.slice(start, start + safePageSize),
    page: clampedPage,
    pageSize: safePageSize,
    totalItems,
    totalPages: totalItems === 0 ? 0 : totalPages,
  };
}

module.exports = { paginate };