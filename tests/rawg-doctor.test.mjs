import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("RAWG diagnosis never calls PSN or OpenAI, even with other live flags", () => {
  for (const valid of [true, false]) {
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", `
      process.argv.push("--rawg", "--live", "--live-ai");
      globalThis.fetch = async (input) => {
        const url = new URL(input);
        if (url.origin !== "https://api.rawg.io" || url.pathname !== "/api/games" || url.searchParams.get("platforms") !== "187" || url.searchParams.get("page_size") !== "1") {
          console.error("Unexpected external service");
          process.exit(2);
        }
        return Response.json(${JSON.stringify(valid ? { results: [{ id: 123, name: "Fixture PS5" }] } : { results: [] })});
      };
      await import(${JSON.stringify(new URL("../scripts/doctor.mjs", import.meta.url).href)});
    `], {
      encoding: "utf8",
      env: {
        ...process.env,
        PSN_NPSSO: "x".repeat(64),
        OPENAI_API_KEY: "sk-" + "fixture_".repeat(6),
        RAWG_API_KEY: "rawg-fixture-".repeat(3),
      },
    });
    assert.equal(result.status, valid ? 0 : 1, result.stdout + result.stderr);
    assert.equal(result.stderr, "");
    assert.equal(result.stdout.includes("rawg-fixture-"), false);
    assert.equal(result.stdout.includes("sk-fixture_"), false);
    assert.match(result.stdout, valid ? /consulta ao catálogo PS5 confirmada/ : /RAWG: falhou/);
    assert.doesNotMatch(result.stdout, /Teste mínimo de pesquisa real/);
  }
});
