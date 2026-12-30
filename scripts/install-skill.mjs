import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { projectRoot } from "../server/config.mjs";
const args = process.argv.slice(2);
const names = args.filter((arg) => !arg.startsWith("--"));
const skillName = names[0] || "platina-project";
if (names.length > 1 || !["platina-project", "platina-roadmap"].includes(skillName)) {
  console.error("Escolha platina-project ou platina-roadmap. Nenhum arquivo foi alterado.");
  process.exit(1);
}
const source = path.join(projectRoot, "skills", skillName);
const destination = path.join(
  process.env.CODEX_HOME || path.join(os.homedir(), ".codex"),
  "skills",
  skillName,
);
try {
  if (!fs.existsSync(path.join(source, "SKILL.md")))
    throw new Error("Skill do repositório não encontrada.");
  const exists = fs.lstatSync(destination, { throwIfNoEntry: false });
  if (exists) {
    if (
      exists.isSymbolicLink() &&
      fs.realpathSync(destination) === fs.realpathSync(source)
    )
      console.log(
        `Skill ${skillName} já instalada e apontando para a versão do repositório.`,
      );
    else
      throw new Error(
        "Já existe uma skill nesse destino. Nenhum arquivo foi sobrescrito.",
      );
  } else if (process.argv.includes("--check")) {
    console.log(`Skill ainda não instalada. Execute npm run ${skillName === "platina-roadmap" ? "skill:install:roadmap" : "skill:install"}.`);
    process.exitCode = 1;
  } else {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.symlinkSync(source, destination, "dir");
    console.log(
      `Skill ${skillName} instalada por link para o repositório. Use $${skillName} em uma nova sessão do projeto; se não aparecer, leia skills/${skillName}/SKILL.md diretamente.`,
    );
  }
} catch (error) {
  console.error(
    error.code === "EACCES" || error.code === "EPERM"
      ? "Permissão necessária para instalar a skill no diretório de skills do Codex. Nenhum arquivo existente foi alterado."
      : error.message,
  );
  process.exitCode = 1;
}
