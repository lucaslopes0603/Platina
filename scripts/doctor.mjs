import fs from "node:fs";
import path from "node:path";
import * as psn from "psn-api";
import { probePsnAccess } from "../server/psn-health.mjs";
import { openAIErrorMessage } from "../server/prompts/roadmap.mjs";
import {
  configurationSummary,
  readConfiguration,
  projectRoot,
} from "../server/config.mjs";

const config = readConfiguration();
const summary = configurationSummary(config);
const live = process.argv.includes("--live"),
  rawgOnly = process.argv.includes("--rawg"),
  liveAI = process.argv.includes("--live-ai") && !rawgOnly;
if (process.argv.includes("--help")) {
  console.log(
    "npm run doctor: diagnóstico local, sem rede e sem mostrar segredos.\n--rawg (npm run doctor:rawg): testa somente RAWG, com uma consulta PS5; não chama PSN nem OpenAI.\n--live: valida autenticação PSN, acesso ao modelo OpenAI e RAWG; não gera texto.\n--live-ai: faz uma pesquisa mínima cobrada na Responses API para validar web_search + JSON Schema.\nNenhuma flag importa a biblioteca ou gera um roadmap completo.",
  );
  process.exit(0);
}
let failed = false;
const show = (name, status) => console.log(`${name}: ${status}`);
console.log("PLATINA · Diagnóstico (valores secretos nunca são exibidos)\n");
const envFile = path.join(projectRoot, ".env");
show(
  ".env local",
  fs.existsSync(envFile) ? "presente" : "ausente — execute npm run setup",
);
if (fs.existsSync(envFile) && process.platform !== "win32") {
  const protectedFile = (fs.statSync(envFile).mode & 0o077) === 0;
  show(
    "Permissão do .env",
    protectedFile ? "restrita ao proprietário" : "ajuste com chmod 600 .env",
  );
  if (!protectedFile) failed = true;
}
show(
  "PSN",
  summary.psn
    ? "credencial configurada, ainda não validada"
    : "aguardando NPSSO",
);
show(
  "OpenAI",
  summary.ai ? "chave configurada, ainda não validada" : "aguardando chave",
);
show("Modelo", summary.model);
show(
  "ID online",
  summary.usernameConfigured ? "configurada" : "será informada no site",
);
show(
  "RAWG opcional",
  summary.catalog ? "chave configurada" : "catálogo local de 12 jogos",
);
if (live || rawgOnly) {
  console.log("\nValidação remota de autenticação (sem geração de roadmap):");
  if (!rawgOnly && summary.psn) {
    try {
      await probePsnAccess(config.PSN_NPSSO, psn);
      show("PSN", "autenticada e acesso aos troféus confirmado");
    } catch {
      failed = true;
      show(
        "PSN",
        "falhou — renove o NPSSO na sua sessão Sony e confira a rede",
      );
    }
  }
  if (!rawgOnly && summary.ai) {
    try {
      const res = await fetch(
        `https://api.openai.com/v1/models/${encodeURIComponent(summary.model)}`,
        {
          headers: { Authorization: `Bearer ${config.OPENAI_API_KEY}` },
          signal: AbortSignal.timeout(15000),
        },
      );
      if (!res.ok) {
        failed = true;
        show(
          "OpenAI",
          res.status === 401
            ? "chave recusada"
            : res.status === 404
              ? "modelo não disponível para esta conta"
              : res.status === 429
                ? "limite/cota atingido"
                : `falha de acesso (HTTP ${res.status})`,
        );
      } else
        show(
          "OpenAI",
          "chave aceita e modelo acessível; geração/cobrança ainda não verificadas",
        );
    } catch {
      failed = true;
      show("OpenAI", "falha de rede; nenhuma credencial exibida");
    }
  }
  if (summary.catalog) {
    try {
      const url = new URL("https://api.rawg.io/api/games");
      url.search = new URLSearchParams({
        key: config.RAWG_API_KEY,
        platforms: "187",
        page_size: "1",
      });
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!Array.isArray(data.results) || !data.results.length || !data.results.every((game) => Number.isInteger(game.id) && typeof game.name === "string")) throw new Error();
      show("RAWG", "autenticada; consulta ao catálogo PS5 confirmada");
    } catch {
      failed = true;
      show("RAWG", "falhou — confira a chave e a rede");
    }
  } else if (rawgOnly) {
    failed = true;
    show("RAWG", "chave ausente — execute npm run setup:rawg");
  }
}
if (liveAI) {
  console.log(
    "\nTeste mínimo de pesquisa real; esta chamada usa a cobrança da sua API.",
  );
  if (!summary.ai) {
    failed = true;
    show("Pesquisa", "bloqueada — chave não configurada");
  } else
    try {
      const res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: summary.model,
          store: false,
          tools: [{ type: "web_search" }],
          tool_choice: "required",
          max_output_tokens: 1200,
          input:
            "Pesquise na página oficial PlayStation de Astro Bot se o jogo tem versão para PS5. Retorne apenas plataforma PS5 e uma URL oficial consultada. Não pesquise troféus.",
          text: {
            format: {
              type: "json_schema",
              name: "platina_connection_test",
              strict: true,
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["platform", "source"],
                properties: {
                  platform: { type: "string" },
                  source: { type: "string" },
                },
              },
            },
          },
        }),
        signal: AbortSignal.timeout(120000),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        show(
          "Pesquisa",
          openAIErrorMessage(res.status, data.error?.code, data.error?.type),
        );
        failed = true;
      } else {
        const data = await res.json();
        const text = data.output
          ?.filter((x) => x.type === "message")
          .flatMap((x) => x.content || [])
          .filter((x) => x.type === "output_text")
          .map((x) => x.text)
          .join("");
        const result = JSON.parse(text || "{}");
        const searched = data.output?.some(
          (x) => x.type === "web_search_call" && x.status === "completed",
        );
        if (
          data.status !== "completed" ||
          !searched ||
          result.platform !== "PS5" ||
          !/^https:\/\/(www\.)?playstation\.com\//.test(result.source || "")
        )
          throw new Error();
        show(
          "Pesquisa",
          "validada — web_search executado e JSON estruturado recebido",
        );
      }
    } catch {
      failed = true;
      show(
        "Pesquisa",
        "não concluída — confira rede, modelo e limite de saída; nenhum segredo exibido",
      );
    }
}
console.log(
  "\nSegredos não foram exibidos. Configuração presente não significa conexão validada.",
);
process.exitCode = failed ? 1 : 0;
