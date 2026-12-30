import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isYouTubeVideoURL } from '../shared/video-links.mjs';
import { validateRoadmap } from '../server/validation.mjs';
import { readPublishedRoadmaps } from '../server/published-roadmaps.mjs';
import { attachTrophyVideos } from '../data/roadmaps/_videos.mjs';
import { previewRoadmaps } from '../src/data.js';

test('video links must open an actual HTTPS YouTube watch URL, not a redirect or search', () => {
  for (const u of ['https://www.youtube.com/watch?v=z9riUNmzHKI', 'https://youtube.com/watch?v=DI5ddMLmkgY&t=2073s', 'https://youtu.be/z9riUNmzHKI']) assert.equal(isYouTubeVideoURL(u), true);
  for (const u of ['javascript:alert(1)', 'http://youtube.com/watch?v=z9riUNmzHKI', 'https://youtube.com.evil.test/watch?v=z9riUNmzHKI', 'https://www.youtube.com/redirect?q=https://example.com', 'https://youtube.com/results?search_query=trophy', 'https://www.youtube.com/watch?v=made-up', 'https://user:password@www.youtube.com/watch?v=z9riUNmzHKI']) assert.equal(isYouTubeVideoURL(u), false);
});

test('every published guide contains curated video support without changing the base trophy set', () => {
  let count = 0;
  for (const { roadmap } of readPublishedRoadmaps()) {
    const supported = roadmap.trophies.filter(t => t.videos?.length);
    assert.ok(supported.length >= 5);
    assert.equal(roadmap.revision, '2026-12-29.3');
    count += supported.length;
    for (const t of supported) for (const v of t.videos) {
      assert.equal(isYouTubeVideoURL(v.url), true);
      assert.equal(v.verification, 'title-description');
      assert.equal(v.checkedAt, '2026-12-29');
      assert.ok(v.note.length > 20);
      assert.ok(v.edition.length > 5);
    }
  }
  assert.equal(count, 45);
  const minecraft = readPublishedRoadmaps().find(x => x.game.npCommunicationId === 'NPWR41319_00');
  assert.equal(minecraft.roadmap.trophies.find(t => t.id === 'psn-1').videos, undefined);
  assert.equal(previewRoadmaps.ghost.trophies.filter(t => t.videos.length).length, 5);
});

test('publication rejects an invalid video and video mapping rejects a missing trophy', () => {
  const r = structuredClone(readPublishedRoadmaps()[0].roadmap);
  r.trophies.find(t => t.videos?.length).videos[0].url = 'https://example.com/watch?v=DI5ddMLmkgY';
  assert.throws(() => validateRoadmap(r), /vídeos de apoio inválidos/);
  assert.throws(() => attachTrophyVideos({trophies: []}, 'amnesia-the-bunker'), /troféu inexistente/);
});
