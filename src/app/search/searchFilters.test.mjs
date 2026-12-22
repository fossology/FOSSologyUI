import test from "node:test";
import assert from "node:assert/strict";
import { hasSearchFilter } from "./searchFilters.mjs";

test("all uploads and blank filters do not enable search", () => {
  for (const uploadId of [undefined, "", "all", "  "]) {
    assert.equal(hasSearchFilter({ uploadId, filename: " ", license: "" }), false);
  }
});

test("each supported filter enables search", () => {
  for (const filter of [
    { uploadId: "42" }, { filename: "example" }, { filesizemin: "0" },
    { filesizemax: "100" }, { license: "^MIT$" }, { copyright: "Copyright" },
  ]) {
    assert.equal(hasSearchFilter(filter), true);
    assert.equal(hasSearchFilter({ ...filter, uploadId: filter.uploadId ?? "all" }), true);
  }
});
