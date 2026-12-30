import { isYouTubeVideoURL } from '../shared/video-links.mjs';

export function validUsername(value) {
  return (
    typeof value === "string" && /^[a-zA-Z][a-zA-Z0-9_-]{2,15}$/.test(value)
  );
}
export function webURL(value) {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol);
  } catch {
    return false;
  }
}
export function validateRoadmap(value, officialTrophies = []) {
  if (
    !value ||
    typeof value.summary !== "string" ||
    !Array.isArray(value.phases) ||
    !value.phases.length ||
    !Array.isArray(value.trophies) ||
    !value.trophies.length ||
    !Array.isArray(value.sources) ||
    !value.sources.length
  )
    throw new Error("A pesquisa não trouxe um guia completo. Tente novamente.");
  if (value.sources.some((s) => !webURL(s.url)))
    throw new Error("A pesquisa retornou fontes inválidas. Tente novamente.");
  const seen = new Set();
  for (const t of value.trophies) {
    if (
      typeof t.id !== "string" ||
      seen.has(t.id) ||
      typeof t.name !== "string" ||
      !Array.isArray(t.steps) ||
      !t.steps.length ||
      t.steps.some((s) => typeof s !== "string") ||
      !["bronze", "silver", "gold", "platinum"].includes(t.type)
    )
      throw new Error(
        "A pesquisa retornou conquistas incompletas. Tente novamente.",
      );
    seen.add(t.id);
    if (t.videos !== undefined && (!Array.isArray(t.videos) || t.videos.some(v =>
      !v || typeof v.title !== 'string' || !v.title.trim() ||
      !isYouTubeVideoURL(v.url) || typeof v.note !== 'string' ||
      typeof v.edition !== 'string' || !v.edition.trim()
    ))) throw new Error('A pesquisa retornou vídeos de apoio inválidos. Confira os links e a edição.');
    if (t.image && !webURL(t.image)) t.image = null;
  }
  if (officialTrophies.length) {
    const ids = new Set(officialTrophies.map((t) => `psn-${t.trophyId}`));
    if (ids.size !== seen.size || [...ids].some((id) => !seen.has(id)))
      throw new Error(
        "A lista pesquisada não corresponde à lista oficial da PSN. Tente novamente.",
      );
    for (const t of value.trophies) {
      const official = officialTrophies.find(
        (o) => `psn-${o.trophyId}` === t.id,
      );
      t.name = official.trophyName;
      t.type = official.trophyType;
      t.image = official.trophyIconUrl || null;
      t.spoiler = Boolean(official.trophyHidden || t.spoiler);
    }
  }
  return value;
}
export function normalizeRawg(g) {
  return {
    id: `rawg-${g.id}`,
    title: g.name,
    edition: "Edição PS5",
    genre: g.genres?.[0]?.name || "Jogo",
    year: g.released ? Number(g.released.slice(0, 4)) : null,
    image: g.background_image,
    difficulty: null,
    hours: null,
    total: null,
    rawgId: g.id,
  };
}
export const roadmapSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "summary",
    "warning",
    "difficulty",
    "hours",
    "missable",
    "playthroughs",
    "phases",
    "trophies",
    "sources",
  ],
  properties: {
    summary: { type: "string" },
    warning: { type: "string" },
    difficulty: { type: ["number", "null"] },
    hours: { type: "string" },
    missable: { type: "string" },
    playthroughs: { type: ["number", "null"] },
    phases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "time", "description", "tasks"],
        properties: {
          title: { type: "string" },
          time: { type: "string" },
          description: { type: "string" },
          tasks: { type: "array", items: { type: "string" } },
        },
      },
    },
    trophies: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "name",
          "type",
          "category",
          "hard",
          "spoiler",
          "description",
          "steps",
          "tip",
          "image",
        ],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          type: {
            type: "string",
            enum: ["bronze", "silver", "gold", "platinum"],
          },
          category: { type: "string" },
          hard: { type: "boolean" },
          spoiler: { type: "boolean" },
          description: { type: "string" },
          steps: { type: "array", items: { type: "string" } },
          tip: { type: "string" },
          image: { type: ["string", "null"] },
        },
      },
    },
    sources: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "url"],
        properties: { title: { type: "string" }, url: { type: "string" } },
      },
    },
  },
};
