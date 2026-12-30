import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { projectRoot } from "../server/config.mjs";
const required = [
  "AGENTS.md",
  "README.md",
  "PRODUCT.md",
  "DESIGN.md",
  "docs/INDEX.md",
  "docs/STATUS.md",
  "docs/ARCHITECTURE.md",
  "docs/DECISIONS.md",
  "docs/ROADMAP.md",
  "docs/RUNBOOK.md",
  "docs/INTEGRATIONS.md",
  "docs/SESSION_LOG.md",
  "skills/platina-project/SKILL.md",
  "skills/platina-project/agents/openai.yaml",
  "skills/platina-project/references/prompts.md",
  "skills/platina-project/references/roadmap-quality.md",
  "skills/platina-roadmap/SKILL.md",
  "skills/platina-roadmap/agents/openai.yaml",
  "skills/platina-roadmap/references/quality.md",
  "skills/platina-roadmap/references/publication.md",
];
function markdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const file = path.join(dir, item.name);
    return item.isDirectory()
      ? markdownFiles(file)
      : item.isFile() && file.endsWith(".md")
        ? [file]
        : [];
  });
}
export function checkDocumentation(root = projectRoot) {
  const findings = [];
  for (const file of required)
    if (!fs.existsSync(path.join(root, file)))
      findings.push(`Arquivo ausente: ${file}`);
  const top = ["AGENTS.md", "README.md", "PRODUCT.md", "DESIGN.md"]
    .map((f) => path.join(root, f))
    .filter((f) => fs.existsSync(f));
  const files = [
    ...top,
    ...markdownFiles(path.join(root, "docs")),
    ...markdownFiles(path.join(root, "skills")),
  ];
  let links = 0;
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const match of text.matchAll(
      /!?\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\s*\)/g,
    )) {
      const target = match[1] || match[2];
      if (/^(?:[a-z][a-z\d+.-]*:|#)/i.test(target)) continue;
      const pathname = target.split(/[?#]/)[0];
      if (!pathname) continue;
      let destination;
      try {
        destination = decodeURIComponent(pathname);
      } catch {
        findings.push(`Link inválido em ${path.relative(root, file)}`);
        continue;
      }
      const resolved = path.resolve(path.dirname(file), destination);
      links++;
      if (!fs.existsSync(resolved))
        findings.push(
          `Link quebrado em ${path.relative(root, file)}: ${target}`,
        );
    }
  }
  const ignore = path.join(root, ".gitignore");
  if (
    !fs.existsSync(ignore) ||
    !/^\.env$/m.test(fs.readFileSync(ignore, "utf8"))
  )
    findings.push(".env precisa estar no .gitignore");
  return { files: files.length, links, findings };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const result = checkDocumentation();
  if (result.findings.length) {
    console.error(result.findings.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      `Documentação íntegra: ${result.files} arquivos Markdown, ${result.links} links locais e arquivos essenciais verificados. Nenhum segredo foi lido.`,
    );
}
