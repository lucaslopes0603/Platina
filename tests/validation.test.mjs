import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validUsername,
  validateRoadmap,
  normalizeRawg,
} from "../server/validation.mjs";
const fixture = () => ({
  summary: "Guia original",
  phases: [{ title: "História" }],
  trophies: [
    {
      id: "psn-1",
      name: "Exemplo",
      type: "bronze",
      steps: ["Faça o desafio"],
      image: null,
    },
  ],
  sources: [{ title: "Fonte", url: "https://example.com/guide" }],
});
test("PSN ID respects platform format and rejects injected values", () => {
  for (const id of ["Player_123", "PSN-ID", "abc"])
    assert.equal(validUsername(id), true);
  for (const id of [
    "",
    null,
    "a",
    "<script>",
    "../admin",
    "A".repeat(17),
    "1startsWithNumber",
  ])
    assert.equal(validUsername(id), false);
});
test("rejects missing sources, invalid links, empty steps and duplicate trophies", () => {
  const a = fixture();
  a.sources = [];
  assert.throws(() => validateRoadmap(a));
  const b = fixture();
  b.sources[0].url = "javascript:alert(1)";
  assert.throws(() => validateRoadmap(b));
  const c = fixture();
  c.trophies[0].steps = [];
  assert.throws(() => validateRoadmap(c));
  const d = fixture();
  d.trophies.push({ ...d.trophies[0] });
  assert.throws(() => validateRoadmap(d));
});
test("requires exact coverage of the official PSN list and preserves authoritative names", () => {
  const official = [
    {
      trophyId: 1,
      trophyName: "Official Name",
      trophyType: "gold",
      trophyHidden: true,
      trophyIconUrl: "https://example.com/icon.png",
    },
  ];
  const result = validateRoadmap(fixture(), official);
  assert.equal(result.trophies[0].name, "Official Name");
  assert.equal(result.trophies[0].type, "gold");
  assert.equal(result.trophies[0].spoiler, true);
  assert.throws(() =>
    validateRoadmap(fixture(), [...official, { trophyId: 2 }]),
  );
});
test("remote catalog never fabricates trophy estimates", () => {
  const g = normalizeRawg({
    id: 7,
    name: "Example",
    released: "2024-01-01",
    genres: [],
    background_image: "https://example.com/image.jpg",
  });
  assert.equal(g.id, "rawg-7");
  assert.equal(g.total, null);
  assert.equal(g.difficulty, null);
  assert.equal(g.hours, null);
  assert.equal(g.year, 2024);
});
