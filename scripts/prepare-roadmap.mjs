import fs from "node:fs";
import path from "node:path";
import * as psn from "psn-api";
import { readConfiguration, projectRoot } from "../server/config.mjs";

const args = process.argv.slice(2);
const npIndex = args.indexOf("--np-id");
const publicId = npIndex >= 0 ? args[npIndex + 1] : null;
if (npIndex >= 0) args.splice(npIndex, 2);
const ps4Index = args.indexOf("--ps4");
const platform = ps4Index >= 0 ? "PS4" : "PS5";
if (ps4Index >= 0) args.splice(ps4Index, 1);
const service = platform === "PS4" ? "trophy" : "trophy2";
const title = args.join(" ").trim();
if (!title) {
  console.error(
    'Use npm run roadmap:prepare -- "Nome do jogo". Apenas dados públicos do jogo são gravados, sem perfil ou progresso.',
  );
  process.exit(1);
}
try {
  const c = readConfiguration();
  if (!c.PSN_NPSSO) throw new Error();
  const code = await psn.exchangeNpssoForAccessCode(c.PSN_NPSSO);
  const tokens = await psn.exchangeAccessCodeForAuthTokens(code);
  if (!tokens.accessToken) throw new Error();
  const auth = { accessToken: tokens.accessToken };
  if (publicId && !/^NPWR\d{5}_\d{2}$/.test(publicId)) throw new Error();
  let match = publicId ? await psn.getTitleTrophyGroups(auth, publicId, { npServiceName: service }) : null;
  if (match) {
    if (match.trophyTitleName.toLocaleLowerCase() !== title.toLocaleLowerCase() || !match.trophyTitlePlatform.includes(platform)) throw new Error();
    match.npCommunicationId = publicId;
  }
  let
    offset = 0;
  while (!match) {
    const page = await psn.getUserTitles(auth, "me", { limit: 100, offset });
    match = page.trophyTitles?.find(
      (g) =>
        g.trophyTitlePlatform?.includes(platform) &&
        g.trophyTitleName.toLocaleLowerCase() === title.toLocaleLowerCase(),
    );
    if (match || !page.nextOffset) break;
    offset = page.nextOffset;
  }
  if (!match) {
    console.error(
      `Jogo ${platform} não encontrado na biblioteca autenticada. Confira o nome exato; para uma lista pública conhecida use --np-id NPWR00000_00 e, se aplicável, --ps4.`,
    );
    process.exit(1);
  }
  let trophies = [];
  offset = 0;
  while (true) {
    const data = await psn.getTitleTrophies(
      auth,
      match.npCommunicationId,
      "default",
      { npServiceName: service, limit: 100, offset },
    );
    trophies.push(...data.trophies);
    if (!data.nextOffset) break;
    offset = data.nextOffset;
  }
  const game = {
    id: `psn-${match.npCommunicationId}`,
    title: match.trophyTitleName,
    edition: platform === "PS4" ? "PS4 · compatível com PS5 · jogo base" : "PS5 · jogo base",
    platform,
    genre: `Jogo ${platform}`,
    year: null,
    image: match.trophyTitleIconUrl,
    npCommunicationId: match.npCommunicationId,
    total: trophies.length,
  };
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const directory = path.join(projectRoot, "data", "roadmaps");
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(
    path.join(directory, `${slug}.psn.json`),
    JSON.stringify(
      {
        game,
        importedAt: new Date().toISOString(),
        origin: "PlayStation Network · public game trophy definitions",
        trophies: trophies.map((t) => ({
          trophyId: t.trophyId,
          trophyName: t.trophyName,
          trophyDetail: t.trophyDetail,
          trophyType: t.trophyType,
          trophyHidden: t.trophyHidden,
          trophyIconUrl: t.trophyIconUrl,
        })),
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `Lista pública preparada: ${game.title} · ${trophies.length} troféus do grupo base. Nenhum identificador de usuário, segredo ou progresso foi gravado.`,
  );
} catch {
  console.error(
    "Não foi possível preparar a lista pública. Confira a autenticação PSN e a rede com o doctor. Nenhum segredo foi exibido.",
  );
  process.exitCode = 1;
}
