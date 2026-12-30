import fs from "node:fs";
import path from "node:path";
import {
  projectRoot,
  configurationSummary,
  readConfiguration,
} from "../server/config.mjs";
import { checkDocumentation } from "./docs-check.mjs";
console.log("PLATINA · Passagem de contexto segura\n");
console.log(
  "Leia AGENTS.md antes de editar. Escopo: PRODUCT.md. Identidade: DESIGN.md. Skill: skills/platina-project/SKILL.md.\n",
);
for (const relative of ["docs/STATUS.md", "docs/ARCHITECTURE.md"]) {
  const file = path.join(projectRoot, relative);
  console.log(`\n--- ${relative} ---\n`);
  if (fs.existsSync(file)) console.log(fs.readFileSync(file, "utf8"));
  else console.log("Documento ausente; verificar harness.");
}
const summary = configurationSummary(readConfiguration());
console.log("\n--- Integrações: somente presença, sem valores secretos ---\n");
console.log(
  JSON.stringify(
    {
      psnConfigurada: summary.psn,
      openaiConfigurada: summary.ai,
      rawgConfigurada: summary.catalog,
      validacaoExterna:
        "Consultar docs/STATUS.md; presença não prova autenticação.",
    },
    null,
    2,
  ),
);
const docs = checkDocumentation();
console.log(
  `\nDocumentação: ${docs.findings.length ? `${docs.findings.length} problema(s); execute npm run docs:check` : "links e arquivos essenciais conferidos"}.`,
);
console.log(
  "\nAo terminar: atualizar docs/STATUS.md e docs/SESSION_LOG.md com evidência; registrar decisões apenas quando mudarem. Nunca colar segredos no contexto.\n",
);
