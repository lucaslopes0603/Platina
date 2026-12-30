import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildRoadmapInput,
  openAIErrorMessage,
  roadmapPromptVersion,
} from "../server/prompts/roadmap.mjs";
test("roadmap request binds the official base list without adding unknown entries", () => {
  const official = [
    {
      trophyId: 12,
      trophyName: "Official challenge",
      trophyDetail: "Requirement",
      trophyType: "gold",
      trophyHidden: true,
    },
  ];
  const prompt = buildRoadmapInput(
    { title: 'Example "PS5"' },
    "spoilerfree",
    official,
  );
  assert.ok(
    prompt.includes(
      JSON.stringify({
        trophyId: 12,
        name: "Official challenge",
        description: "Requirement",
        type: "gold",
        hidden: true,
      }),
    ),
  );
  assert.ok(prompt.includes('Example \\"PS5\\"'.replaceAll("\\\\", "\\")));
  assert.ok(prompt.includes("spoilerfree"));
  assert.match(roadmapPromptVersion, /^\d{4}-\d{2}-\d{2}\./);
});
test("provider errors become actionable messages without echoing upstream content", () => {
  assert.match(openAIErrorMessage(429, "insufficient_quota"), /créditos/);
  assert.match(
    openAIErrorMessage(429, "credit_balance_exhausted", "insufficient_quota"),
    /créditos/,
  );
  assert.doesNotMatch(
    openAIErrorMessage(429, "credit_balance_exhausted", "insufficient_quota"),
    /temporário/,
  );
  assert.match(
    openAIErrorMessage(429, "new_provider_quota_code", "insufficient_quota"),
    /créditos/,
  );
  assert.match(openAIErrorMessage(401, "invalid_api_key"), /recusada/);
  assert.match(openAIErrorMessage(404, "model_not_found"), /modelo/i);
  assert.match(openAIErrorMessage(429, "rate_limit_exceeded"), /temporário/);
  assert.equal(
    openAIErrorMessage(500, "private-provider-value").includes(
      "private-provider-value",
    ),
    false,
  );
});
