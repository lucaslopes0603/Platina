import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { projectRoot } from "../server/config.mjs";
const source = path.join(projectRoot, "skills", "platina-project");
const destination = path.join(
  process.env.CODEX_HOME || path.join(os.homedir(), ".codex"),
  "skills",
  "platina-project",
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
        "Skill platina-project já instalada e apontando para a versão do repositório.",
      );
    else
      throw new Error(
        "Já existe uma skill nesse destino. Nenhum arquivo foi sobrescrito.",
      );
  } else if (process.argv.includes("--check")) {
    console.log("Skill ainda não instalada. Execute npm run skill:install.");
    process.exitCode = 1;
  } else {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.symlinkSync(source, destination, "dir");
    console.log(
      "Skill platina-project instalada por link para o repositório. Use $platina-project em uma nova sessão do projeto; se não aparecer, leia skills/platina-project/SKILL.md diretamente.",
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
