import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as psn from "psn-api";
import { defaultModel } from "./config.mjs";
import { readPublishedRoadmaps } from "./published-roadmaps.mjs";
import { localChatStatus, askLocalRoadmapChat } from './roadmap-chat.mjs';
import { selectChatContext, buildChatMessages } from '../shared/roadmap-chat.mjs';
import {
  buildRoadmapInput,
  roadmapPromptVersion,
  openAIErrorMessage,
} from "./prompts/roadmap.mjs";
import {
  validUsername,
  validateRoadmap,
  normalizeRawg,
  roadmapSchema,
} from "./validation.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (fs.existsSync(path.join(root, ".env")))
  process.loadEnvFile(path.join(root, ".env"));
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "80kb" }));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const origin = req.headers.origin;
  if (origin && origin !== `${req.protocol}://${req.headers.host}`)
    return res.status(403).json({ error: "Origem não autorizada." });
  next();
});
const safe = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    if (!res.headersSent)
      res.status(e.status || 502).json({
        error:
          e.publicMessage ||
          "O serviço não respondeu como esperado. Verifique a conexão e tente novamente.",
      });
    console.error(
      `[${req.method} ${req.path}]`,
      e.name,
      e.publicMessage || "upstream request failed",
    );
  }
};
const fail = (status, message) => {
  const e = new Error(message);
  e.status = status;
  e.publicMessage = message;
  return e;
};
let auth = null,
  authUntil = 0,
  authPromise = null;
async function authorization() {
  if (!process.env.PSN_NPSSO)
    throw fail(
      503,
      "Conexão PlayStation ainda não configurada. Defina PSN_NPSSO no servidor.",
    );
  if (auth && Date.now() < authUntil) return auth;
  if (authPromise) return authPromise;
  authPromise = (async () => {
    try {
      const code = await psn.exchangeNpssoForCode(process.env.PSN_NPSSO);
      const tokens = await psn.exchangeAccessCodeForAuthTokens(code);
      auth = { accessToken: tokens.accessToken };
      authUntil = Date.now() + (Number(tokens.expiresIn || 3600) - 120) * 1000;
      return auth;
    } catch {
      throw fail(
        401,
        "A autenticação PlayStation expirou ou foi recusada. Atualize PSN_NPSSO no servidor.",
      );
    } finally {
      authPromise = null;
    }
  })();
  return authPromise;
}
app.get("/api/status", (req, res) =>
  res.json({
    psn: !!process.env.PSN_NPSSO,
    ai: !!process.env.OPENAI_API_KEY,
    catalog: !!process.env.RAWG_API_KEY,
  }),
);
app.get(
  "/api/games",
  safe(async (req, res) => {
    if (!process.env.RAWG_API_KEY)
      throw fail(
        503,
        "O catálogo ampliado precisa de RAWG_API_KEY no servidor.",
      );
    const query = String(req.query.q || "")
      .trim()
      .slice(0, 100);
    if (query.length < 2) return res.json({ games: [] });
    const url = new URL("https://api.rawg.io/api/games");
    url.search = new URLSearchParams({
      key: process.env.RAWG_API_KEY,
      platforms: "187",
      search: query,
      page_size: "40",
    });
    const result = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!result.ok)
      throw fail(
        502,
        "O catálogo está indisponível agora. Tente novamente em instantes.",
      );
    const data = await result.json();
    res.json({
      games: (data.results || []).map(normalizeRawg),
      hasMore: !!data.next,
      attribution: "RAWG — https://rawg.io",
    });
  }),
);
async function trophyList(npCommunicationId) {
  const token = await authorization();
  let list = [],
    offset = 0;
  while (true) {
    const result = await psn.getTitleTrophies(
      token,
      npCommunicationId,
      "default",
      { npServiceName: "trophy2", limit: 100, offset },
    );
    list.push(...result.trophies);
    offset += result.trophies.length;
    if (!result.nextOffset || !result.trophies.length) break;
    offset = result.nextOffset;
  }
  return list.filter(
    (t) =>
      t.trophyGroupId === "default" ||
      t.trophyGroupId === "000" ||
      t.trophyGroupId === undefined,
  );
}

app.post(
  "/api/psn/connect",
  safe(async (req, res) => {
    if (!validUsername(req.body.username))
      throw fail(400, "Informe uma PSN ID válida, com 3 a 16 caracteres.");
    const token = await authorization();
    let profile,
      titles = [];
    try {
      const result = await psn.getProfileFromUserName(token, req.body.username);
      profile = result.profile;
      if (!profile?.accountId) throw new Error("missing account");
      let offset = 0;
      while (true) {
        const data = await psn.getUserTitles(token, profile.accountId, {
          limit: 100,
          offset,
        });
        titles.push(...data.trophyTitles);
        if (!data.nextOffset || !data.trophyTitles.length) break;
        offset = data.nextOffset;
      }
    } catch {
      throw fail(
        502,
        "Não foi possível ler esse perfil. Confira a PSN ID e permita a visualização de jogos e troféus nas configurações de privacidade da PlayStation.",
      );
    }
    const ps5 = titles.filter((t) => t.trophyTitlePlatform?.includes("PS5"));
    const imported = [];
    for (let offset = 0; offset < ps5.length; offset += 4) {
      const batch = await Promise.all(
        ps5.slice(offset, offset + 4).map(async (t) => {
          try {
            const [definitions, earnings] = await Promise.all([
              trophyList(t.npCommunicationId),
              psn.getUserTrophiesEarnedForTitle(
                token,
                profile.accountId,
                t.npCommunicationId,
                "default",
                { npServiceName: "trophy2", limit: 100 },
              ),
            ]);
            const completed = (earnings.trophies || [])
              .filter((x) => x.earned)
              .map((x) => `psn-${x.trophyId}`);
            const plat = definitions.find((x) => x.trophyType === "platinum");
            return {
              id: `psn-${t.npCommunicationId}`,
              title: t.trophyTitleName,
              edition: "Importado da sua PSN",
              platform: "PS5",
              genre: "Jogo PS5",
              image: t.trophyTitleIconUrl,
              npCommunicationId: t.npCommunicationId,
              year: null,
              difficulty: null,
              hours: null,
              total: definitions.length,
              trophies: definitions.map((t) => ({
                id: `psn-${t.trophyId}`,
                name: t.trophyName,
                description: t.trophyDetail,
                type: t.trophyType,
                image: t.trophyIconUrl,
                spoiler: t.trophyHidden,
                hard: false,
                category: "PlayStation Network",
                steps: [t.trophyDetail || "Confira os requisitos no jogo."],
                tip: "Pesquise o roadmap para receber estratégias detalhadas com fontes.",
              })),
              earned: completed.length,
              completed,
              platinum: plat
                ? completed.includes(`psn-${plat.trophyId}`)
                : false,
            };
          } catch {
            return null;
          }
        }),
      );
      imported.push(...batch.filter(Boolean));
    }
    if (ps5.length && !imported.length)
      throw fail(
        502,
        "O perfil foi encontrado, mas não foi possível importar seus troféus. Tente sincronizar novamente.",
      );
    res.json({
      profile: {
        onlineId: profile.onlineId || req.body.username,
        avatar: profile.avatarUrls?.[0]?.avatarUrl || null,
        importedAt: new Date().toISOString(),
      },
      games: imported,
      skipped: ps5.length - imported.length,
    });
  }),
);
const researchCache = new Map();
let generationBusy = false;
let lastGeneration = 0;
app.post(
  "/api/roadmap",
  safe(async (req, res) => {
    if (!process.env.OPENAI_API_KEY)
      throw fail(
        503,
        "A pesquisa por IA precisa de OPENAI_API_KEY no servidor.",
      );
    const { game, style = "balanced" } = req.body;
    if (
      !game ||
      typeof game.title !== "string" ||
      game.title.length < 2 ||
      game.title.length > 150 ||
      !["balanced", "efficient", "spoilerfree"].includes(style)
    )
      throw fail(400, "Escolha um jogo válido e o estilo de jornada.");
    const cacheKey = JSON.stringify([game.id, game.title, style]);
    if (researchCache.has(cacheKey))
      return res.json({ roadmap: researchCache.get(cacheKey) });
    if (generationBusy || Date.now() - lastGeneration < 10000)
      throw fail(
        429,
        "Uma pesquisa já está em andamento. Aguarde e tente novamente.",
      );
    generationBusy = true;
    lastGeneration = Date.now();
    try {
      let official = [];
      if (
        game.npCommunicationId &&
        /^[A-Za-z0-9_-]{1,40}$/.test(game.npCommunicationId)
      )
        official = await trophyList(game.npCommunicationId);
      const input = buildRoadmapInput(game, style, official);
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || defaultModel,
          store: false,
          tools: [{ type: "web_search" }],
          tool_choice: "required",
          include: ["web_search_call.action.sources"],
          input,
          max_output_tokens: 24000,
          text: {
            format: {
              type: "json_schema",
              name: "platinum_roadmap",
              strict: true,
              schema: roadmapSchema,
            },
          },
        }),
        signal: AbortSignal.timeout(240000),
      });
      if (!response.ok) {
        const upstream = await response.json().catch(() => ({}));
        throw fail(
          response.status === 429 ? 429 : 502,
          openAIErrorMessage(
            response.status,
            upstream.error?.code,
            upstream.error?.type,
          ),
        );
      }
      const data = await response.json();
      if (data.status !== "completed")
        throw fail(
          502,
          "A pesquisa foi interrompida antes de concluir todos os troféus. Tente novamente.",
        );
      if (
        !data.output?.some(
          (item) =>
            item.type === "web_search_call" && item.status === "completed",
        )
      )
        throw fail(
          502,
          "O agente não confirmou a pesquisa na web. Nenhum roadmap foi salvo. Tente novamente.",
        );
      const content = data.output
        ?.filter((x) => x.type === "message")
        .flatMap((x) => x.content || [])
        .filter((x) => x.type === "output_text")
        .map((x) => x.text)
        .join("");
      let roadmap;
      try {
        roadmap = validateRoadmap(JSON.parse(content), official);
      } catch (e) {
        throw fail(
          502,
          e.message?.startsWith("A ")
            ? e.message
            : "O agente não conseguiu verificar a lista completa. Tente novamente.",
        );
      }
      roadmap = {
        ...roadmap,
        preview: false,
        generatedAt: new Date().toISOString(),
        source: "web-research",
        promptVersion: roadmapPromptVersion,
        officialList: !!official.length,
      };
      researchCache.set(cacheKey, roadmap);
      if (researchCache.size > 100)
        researchCache.delete(researchCache.keys().next().value);
      res.json({ roadmap });
    } finally {
      generationBusy = false;
    }
  }),
);
app.get(
  "/api/roadmaps/published",
  safe(async (req, res) => {
    res.json({ items: readPublishedRoadmaps() });
  }),
);
app.get('/api/chat/status', safe(async (req,res) => { res.json(await localChatStatus()); }));
let localChatBusy = false;
app.post('/api/roadmaps/chat', safe(async (req,res) => {
  if (localChatBusy) throw fail(429,'O assistente está respondendo outra pergunta. Aguarde e tente novamente.');
  const {gameId, trophyId, messages, spoilers, context:browserContext} = req.body || {};
  if (typeof gameId !== 'string' || !Array.isArray(messages)) throw fail(400,'Selecione um roadmap e escreva sua pergunta.');
  const published = readPublishedRoadmaps().find((bundle) => bundle.game.id === gameId);
  let context;
  try {
    context = published ? selectChatContext(published.game,published.roadmap,{trophyId,question:messages.at(-1)?.content,spoilers:spoilers === true}) : browserContext;
  } catch { throw fail(400,'Revele os spoilers no site para conversar sobre essa conquista.'); }
  if (!context) throw fail(400,'Abra um roadmap com conteúdo para conversar.');
  try { buildChatMessages(context,messages); }
  catch { throw fail(400,'Pergunta ou contexto inválido. Use até 1.600 caracteres e selecione uma conquista.'); }
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),120000);
  const abort=()=>{if(!res.writableEnded) controller.abort();};
  res.on('close',abort); localChatBusy=true;
  try { res.json(await askLocalRoadmapChat(context,messages,{signal:controller.signal})); }
  catch { throw fail(503,controller.signal.aborted ? 'A resposta local demorou demais ou foi cancelada. Tente uma pergunta mais específica.' : 'Chat local indisponível. Abra o Ollama e confira se qwen3:4b está instalado.'); }
  finally { clearTimeout(timeout);res.off('close',abort);localChatBusy=false; }
}));
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Rota não encontrada." }),
);
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(root, "dist")));
  app.get("/{*path}", (req, res) =>
    res.sendFile(path.join(root, "dist/index.html")),
  );
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    root,
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
app.use((error, req, res, next) =>
  res.status(400).json({
    error: "Requisição inválida. Confira os dados e tente novamente.",
  }),
);
const port = Number(process.env.PORT || 5173);
app.listen(port, "127.0.0.1", () =>
  console.log(`Platina pronta em http://localhost:${port}`),
);
