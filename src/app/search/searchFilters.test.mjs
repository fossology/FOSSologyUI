import test from "node:test";
import assert from "node:assert/strict";
import { hasSearchFilter } from "./searchFilters.mjs";

test("all uploads and blank filters do not enable search", () => {
  for (const uploadId of [undefined, "", "all", "  "]) {
    assert.equal(hasSearchFilter({ uploadId, filename: " ", license: "" }), false);
  }
});

test("an upload or a zero size alone does not satisfy the API", () => {
  assert.equal(hasSearchFilter({ uploadId: "42" }), false);
  assert.equal(hasSearchFilter({ filesizemin: "0" }), false);
  assert.equal(hasSearchFilter({ uploadId: "42", license: "^MIT$" }), true);
});

test("each supported filter enables search", () => {
  for (const filter of [
    { filename: "example" }, { tag: "example" }, { filesizemin: "1" },
    { filesizemax: "100" }, { license: "^MIT$" }, { copyright: "Copyright" },
  ]) {
    assert.equal(hasSearchFilter(filter), true);
    assert.equal(hasSearchFilter({ ...filter, uploadId: filter.uploadId ?? "all" }), true);
  }
});
