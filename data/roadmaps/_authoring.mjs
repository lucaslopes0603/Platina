import fs from 'node:fs';
import { validateRoadmap } from '../../server/validation.mjs';
import { attachTrophyVideos } from './_videos.mjs';

export const ref = (title, url) => ({ title, url });
export function research(slug, metadata, entries) {
  const snapshot = JSON.parse(fs.readFileSync(new URL(`./${slug}.psn.json`, import.meta.url), 'utf8'));
  const psn = ref('PlayStation Network — definições e ícones do grupo base consultados nesta sessão', 'https://www.playstation.com/');
  const trophies = snapshot.trophies.map(t => {
    const entry = entries[t.trophyId];
    if (!entry || entry.steps.length < 2 || !entry.references?.length) throw new Error(`Estratégia ausente: ${slug}/${t.trophyId}`);
    return { id: `psn-${t.trophyId}`, name: t.trophyName, type: t.trophyType,
      image: t.trophyIconUrl, category: entry.category || 'Objetivos do jogo base',
      hard: false, tip: '', ...entry, spoiler: Boolean(t.trophyHidden || entry.spoiler),
      officialRequirement: t.trophyDetail };
  });
  if (Object.keys(entries).length !== trophies.length) throw new Error('Entradas fora da lista base');
  const sources = [...new Map([psn, ...metadata.sources, ...trophies.flatMap(t => t.references)].map(r => [r.url, r])).values()];
  const roadmap = validateRoadmap(attachTrophyVideos({ ...metadata, sources, trophies,
    source: 'session-research', preview: false, officialList: true,
    authoredAt: '2026-12-29', generatedAt: new Date().toISOString(), revision: metadata.revision || '2026-12-29.3',
  }, slug), snapshot.trophies);
  return { roadmap, game: { ...snapshot.game, ...metadata.game, difficulty: roadmap.difficulty, hours: roadmap.hours } };
}

export function entry(description, steps, references, options = {}) {
  return { description, steps, references, ...options };
}
