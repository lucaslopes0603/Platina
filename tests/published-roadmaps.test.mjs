import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readPublishedRoadmaps } from "../server/published-roadmaps.mjs";
import { validateRoadmap } from "../server/validation.mjs";
test("published research covers the exact PSN set and includes actionable hard trophy guidance", () => {
  const items = readPublishedRoadmaps();
  assert.ok(items.length > 0);
  const { roadmap, game } = items.find(
    (x) => x.game.npCommunicationId === "NPWR39259_00",
  );
  assert.equal(roadmap.source, "session-research");
  assert.equal(game.total, 41);
  assert.equal(roadmap.trophies.length, 41);
  assert.equal(new Set(roadmap.trophies.map((t) => t.id)).size, 41);
  for (const id of ["psn-18", "psn-35"]) {
    const t = roadmap.trophies.find((t) => t.id === id);
    assert.equal(t.hard, true);
    assert.equal(t.spoiler, true);
    assert.ok(t.steps.length >= 4);
    assert.ok(t.image?.startsWith("https://"));
    assert.ok(t.references?.length > 0);
  }
  assert.ok(roadmap.phases.length >= 4);
});
test("publication rejects missing official snapshots and incomplete lists", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "platina-published-test-"));
  try {
    const bundle = readPublishedRoadmaps()[0];
    fs.writeFileSync(path.join(dir, "test.guide.json"), JSON.stringify(bundle));
    assert.throws(() => readPublishedRoadmaps(dir));
    const official = {
      game: bundle.game,
      trophies: bundle.roadmap.trophies.map((t, i) => ({
        trophyId: i,
        trophyName: t.name,
        trophyType: t.type,
        trophyHidden: false,
      })),
    };
    fs.writeFileSync(path.join(dir, "test.psn.json"), JSON.stringify(official));
    const incomplete = structuredClone(bundle);
    incomplete.roadmap.trophies.pop();
    fs.writeFileSync(
      path.join(dir, "test.guide.json"),
      JSON.stringify(incomplete),
    );
    assert.throws(() => readPublishedRoadmaps(dir));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
test("editorial spoiler flags survive authoritative PSN field normalization", () => {
  const r = structuredClone(readPublishedRoadmaps().find(x => x.game.npCommunicationId === "NPWR39259_00").roadmap);
  const official = r.trophies.map((t) => ({
    trophyId: Number(t.id.slice(4)),
    trophyName: t.name,
    trophyType: t.type,
    trophyHidden: false,
    trophyIconUrl: t.image,
  }));
  const checked = validateRoadmap(r, official);
  assert.equal(checked.trophies.find((t) => t.id === "psn-18").spoiler, true);
});

test("four requested guides match their PSN base sets and keep edition, sources and actionable guidance", () => {
  const items = readPublishedRoadmaps();
  for (const [npId, count, platform] of [
    ["NPWR21085_00", 55, "PS5"],
    ["NPWR25017_00", 53, "PS5"],
    ["NPWR36053_00", 42, "PS4"],
    ["NPWR41319_00", 51, "PS5"],
  ]) {
    const { game, roadmap } = items.find(x => x.game.npCommunicationId === npId);
    const file = fs.readdirSync(new URL('../data/roadmaps/', import.meta.url)).filter(n => n.endsWith('.psn.json')).map(n => JSON.parse(fs.readFileSync(new URL(`../data/roadmaps/${n}`, import.meta.url), 'utf8'))).find(x => x.game.npCommunicationId === npId);
    assert.equal(game.total, count);
    assert.ok(game.edition.startsWith(platform));
    assert.equal(roadmap.trophies.length, count);
    assert.equal(roadmap.phases.length, 4);
    assert.equal(roadmap.source, 'session-research');
    assert.equal(roadmap.officialList, true);
    assert.deepEqual(new Set(roadmap.trophies.map(t => t.id)), new Set(file.trophies.map(t => `psn-${t.trophyId}`)));
    for (const t of roadmap.trophies) {
      const official = file.trophies.find(o => t.id === `psn-${o.trophyId}`);
      assert.equal(t.name, official.trophyName);
      assert.equal(t.image, official.trophyIconUrl);
      assert.ok(t.steps.length >= 2);
      assert.ok(t.references?.length > 0);
      assert.ok(t.steps.every(s => s.length > 15));
      if (official.trophyHidden) assert.equal(t.spoiler, true);
      if (t.hard) assert.ok(t.steps.length >= 3);
    }
  }
  const amnesia = items.find(x => x.game.npCommunicationId === 'NPWR36053_00');
  assert.match(amnesia.game.edition, /compatível com PS5/);
  const gta = items.find(x => x.game.npCommunicationId === 'NPWR21085_00');
  assert.match(gta.roadmap.warning, /divergências.*travamento/);
});
