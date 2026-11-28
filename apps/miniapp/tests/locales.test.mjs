import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

const locale = async (language) => JSON.parse(await readFile(new URL(`../../../packages/i18n/locales/${language}.json`, import.meta.url), "utf8"));

test("supported locale files contain the same translation keys", async () => {
  const [kaa, uz, ru] = await Promise.all(["kaa","uz","ru"].map(locale));
  assert.deepEqual(Object.keys(kaa).sort(), Object.keys(uz).sort());
  assert.deepEqual(Object.keys(ru).sort(), Object.keys(uz).sort());
});
