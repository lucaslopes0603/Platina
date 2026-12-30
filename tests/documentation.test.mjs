import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkDocumentation } from "../scripts/docs-check.mjs";
test("documentation harness detects broken local links without scanning env files", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "platina-docs-test-"));
  try {
    fs.mkdirSync(path.join(root, "docs"));
    fs.writeFileSync(
      path.join(root, "docs", "sample.md"),
      "[broken](missing.md)\n[external](https://example.com)\n",
    );
    fs.writeFileSync(path.join(root, ".gitignore"), ".env\n");
    fs.writeFileSync(path.join(root, ".env"), "content-not-to-be-scanned");
    const result = checkDocumentation(root);
    assert.ok(result.findings.some((x) => x.includes("missing.md")));
    assert.equal(result.links, 1);
    assert.equal(
      JSON.stringify(result).includes("content-not-to-be-scanned"),
      false,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
