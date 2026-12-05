import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("the mini app does not ship practice answer keys", () => {
  const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.equal(source.includes("24 + 13"), false);
  assert.equal(source.includes("GRADE_3_QUESTIONS"), false);
  assert.equal(source.includes("correctChoiceId"), false);
  assert.equal(/answer:\s*\d/.test(source), false);
  assert.equal(source.includes("/blocks/"), true);
  assert.equal(source.includes("/attempts"), true);
});
