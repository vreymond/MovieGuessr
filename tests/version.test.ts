import assert from "node:assert/strict";
import { test } from "node:test";

import { version } from "../src/index.ts";

test("exposes the package version", () => {
  assert.match(version, /^\d+\.\d+\.\d+/);
});
