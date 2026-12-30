import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { parseEnv } from "node:util";
import {
  configurationSummary,
  mergeEnvText,
  readConfiguration,
  saveConfiguration,
  validateSetting,
} from "../server/config.mjs";
import { hiddenQuestion } from "../scripts/setup.mjs";

test("env update preserves unrelated settings and collapses duplicate credentials", () => {
  const fake = "sk-" + "fixture_".repeat(6);
  const result = mergeEnvText(
    '# note\nPORT=6000\nOPENAI_API_KEY=old\nOPENAI_API_KEY=duplicate\nCUSTOM="keep me"\n',
    { OPENAI_API_KEY: fake },
  );
  assert.equal(parseEnv(result).OPENAI_API_KEY, fake);
  assert.equal(parseEnv(result).PORT, "6000");
  assert.equal(parseEnv(result).CUSTOM, "keep me");
  assert.equal(result.match(/^OPENAI_API_KEY=/gm).length, 1);
  assert.ok(result.includes("# note"));
  assert.throws(() =>
    mergeEnvText(result, { PSN_ONLINE_ID: "user@example.com" }),
  );
  assert.throws(() =>
    mergeEnvText(result, { OPENAI_API_KEY: fake + "\nINJECTED=1" }),
  );
});
test("credential configuration rejects email as PSN ID and malformed tokens", () => {
  assert.equal(validateSetting("PSN_ONLINE_ID", "Player_001"), true);
  assert.equal(validateSetting("PSN_ONLINE_ID", "user@example.com"), false);
  assert.equal(validateSetting("PSN_NPSSO", "x".repeat(64)), true);
  assert.equal(validateSetting("PSN_NPSSO", "short"), false);
  assert.equal(validateSetting("OPENAI_MODEL", "gpt-5.4-mini"), true);
  const secret = "sk-" + "fixture_".repeat(6);
  assert.equal(
    JSON.stringify(
      configurationSummary({
        OPENAI_API_KEY: secret,
        PSN_NPSSO: "x".repeat(64),
      }),
    ).includes(secret),
    false,
  );
});
test("configuration writes privately and never follows an env symlink", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "platina-config-test-"));
  try {
    fs.writeFileSync(
      path.join(root, ".env.example"),
      "PORT=5173\nOPENAI_API_KEY=\n",
    );
    saveConfiguration({ PSN_ONLINE_ID: "Player_001" }, root);
    const file = path.join(root, ".env");
    assert.equal(fs.statSync(file).mode & 0o777, 0o600);
    assert.equal(readConfiguration(root, {}).PSN_ONLINE_ID, "Player_001");
    assert.equal(
      readConfiguration(root, { PSN_ONLINE_ID: "ShellValue" }).PSN_ONLINE_ID,
      "ShellValue",
    );
    fs.unlinkSync(file);
    const external = path.join(root, "private-target");
    fs.writeFileSync(external, "untouched");
    fs.symlinkSync(external, file);
    assert.throws(() => saveConfiguration({}, root));
    assert.equal(fs.readFileSync(external, "utf8"), "untouched");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
test("hidden input never writes pasted secret to the terminal output", async () => {
  const input = new PassThrough(),
    output = new PassThrough();
  input.isTTY = true;
  output.isTTY = true;
  input.setRawMode = (value) => {
    input.isRaw = value;
  };
  let transcript = "";
  output.on("data", (chunk) => (transcript += chunk.toString()));
  const pending = hiddenQuestion("Token", input, output);
  const fake = "private-fixture-not-a-real-token";
  input.emit("keypress", fake, {});
  input.emit("keypress", "\r", { name: "return" });
  assert.equal(await pending, fake);
  assert.equal(transcript.includes(fake), false);
  assert.equal(input.isRaw, false);
  await assert.rejects(
    hiddenQuestion("Token", new PassThrough(), new PassThrough()),
    /Terminal/,
  );
});
