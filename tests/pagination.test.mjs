// SPDX-License-Identifier: GPL-2.0-only
import assert from "node:assert/strict";
import test from "node:test";
import { getTotalPages } from "../src/api/pagination.mjs";

test("reads the page count", () => {
  assert.equal(getTotalPages("2"), 2);
  assert.equal(getTotalPages("50"), 50);
});

test("defaults to one page for missing or invalid headers", () => {
  for (const header of [null, undefined, "", "0", "-1", "2oops", "1.5", "999999999999999999999"]) {
    assert.equal(getTotalPages(header), 1);
  }
});
