import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { projectRoot } from "../server/config.mjs";
import { validateRoadmap } from "../server/validation.mjs";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(
    "Use npm run roadmap:publish -- nome-do-jogo. Publica somente a pesquisa preparada localmente; não chama API de IA.",
  );
  process.exit(1);
}
try {
  const directory = path.join(projectRoot, "data", "roadmaps");
  const module = await import(
    pathToFileURL(path.join(directory, `${slug}.research.mjs`)).href
  );
  const snapshot = JSON.parse(
    fs.readFileSync(path.join(directory, `${slug}.psn.json`), "utf8"),
  );
  const roadmap = validateRoadmap(module.default, snapshot.trophies);
  if (
    roadmap.source !== "session-research" ||
    module.publishedGame.id !== snapshot.game.id
  )
    throw new Error();
  const bundle = { game: module.publishedGame, roadmap };
  fs.writeFileSync(
    path.join(directory, `${slug}.guide.json`),
    JSON.stringify(bundle, null, 2) + "\n",
  );
  console.log(
    `Guia publicado localmente: ${bundle.game.title} · ${roadmap.trophies.length} troféus · ${roadmap.phases.length} etapas. Origem: pesquisa nesta sessão; nenhuma chamada à API de geração.`,
  );
} catch {
  console.error(
    "Não foi possível publicar. Confira pesquisa, snapshot PSN e cobertura da lista. Nenhuma credencial foi exibida.",
  );
  process.exitCode = 1;
}
