const test = require("node:test");
const assert = require("node:assert/strict");
const { paginate: paginateA } = require("./model_a");
const { paginate: paginateB } = require("./model_b");

test("Model B handles standard pagination properly", () => {
  const result = paginateB([1, 2, 3, 4, 5], 2, 2);
  assert.deepEqual(result, {
    data: [3, 4],
    page: 2,
    pageSize: 2,
    totalItems: 5,
    totalPages: 3,
  });
});

test("Model B handles empty arrays and invalid page/pageSize safely", () => {
  assert.deepEqual(paginateB([], 1, 10), {
    data: [],
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  });

  const negativePage = paginateB([10, 20, 30], -2, 0);
  assert.equal(negativePage.page, 1);
  assert.equal(negativePage.pageSize, 10);
  assert.deepEqual(negativePage.data, [10, 20, 30]);
});

test("Model B throws TypeError when items is not an array", () => {
  assert.throws(() => paginateB(null, 1, 5), TypeError);
  assert.throws(() => paginateB(undefined, 1, 5), TypeError);
});

test("Model A exposes edge-case flaws (expected failures)", () => {
  // pageSize = 0 produces Infinity in Model A
  const zeroSize = paginateA([1, 2, 3], 1, 0);
  assert.equal(zeroSize.totalPages, Infinity);

  // page = 0 creates negative slice index in Model A
  const zeroPage = paginateA([1, 2, 3], 0, 2);
  assert.notDeepEqual(zeroPage.data, [1, 2]);
});