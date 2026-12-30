import readline from "node:readline";
import { pathToFileURL } from "node:url";
import {
  readConfiguration,
  saveConfiguration,
  validateSetting,
  defaultModel,
} from "../server/config.mjs";

export function hiddenQuestion(
  label,
  input = process.stdin,
  output = process.stdout,
) {
  if (!input.isTTY || !output.isTTY)
    return Promise.reject(
      new Error(
        "Execute npm run setup no seu próprio Terminal interativo. Credenciais não são aceitas por pipe ou pelo chat.",
      ),
    );
  return new Promise((resolve, reject) => {
    let value = "";
    const previousRaw = Boolean(input.isRaw);
    output.write(`${label} (entrada oculta; Enter mantém o valor atual): `);
    readline.emitKeypressEvents(input);
    input.setRawMode(true);
    input.resume();
    const finish = (error) => {
      input.off("keypress", onKey);
      input.setRawMode(previousRaw);
      input.pause();
      output.write("\n");
      if (error) reject(error);
      else resolve(value.trim());
    };
    const onKey = (text, key = {}) => {
      if (key.ctrl && key.name === "c")
        return finish(
          new Error(
            "Configuração cancelada. Nenhuma credencial nova foi salva.",
          ),
        );
      if (key.name === "return") return finish();
      if (key.name === "backspace") {
        value = value.slice(0, -1);
        return;
      }
      if (key.ctrl || key.meta || !text) return;
      value += text.replace(/[\r\n\x00-\x1f\x7f]/g, "");
    };
    input.on("keypress", onKey);
  });
}

async function textQuestion(label) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return await new Promise((resolve) =>
      rl.question(label, (answer) => resolve(answer.trim())),
    );
  } finally {
    rl.close();
  }
}

export async function configureRawg({
  ask = hiddenQuestion,
  save = saveConfiguration,
  log = console.log,
} = {}) {
  log("\nPLATINA · Somente RAWG\nCole apenas a chave no campo oculto. PSN, OpenAI e demais configurações serão preservadas.");
  while (true) {
    const value = await ask("Chave RAWG");
    if (!value) {
      log("Nenhuma alteração salva. A configuração atual foi preservada.");
      return;
    }
    if (!validateSetting("RAWG_API_KEY", value)) {
      log("Formato inválido. Copie somente a chave RAWG; nenhum valor foi salvo.");
      continue;
    }
    save({ RAWG_API_KEY: value });
    log("Chave RAWG salva no .env protegido. Valide com npm run doctor:rawg e reinicie o servidor com npm run dev.");
    return;
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    console.log(
      "npm run setup — configure PSN, OpenAI e catálogo com entrada oculta.\nnpm run setup:rawg — insere somente a chave RAWG, preservando as outras configurações.\nnpm run setup -- --init — apenas cria .env protegido, sem ler nem exibir segredos.\nEnter preserva valores existentes. Execute no seu Terminal, não no chat.",
    );
    return;
  }
  if (args.includes("--init")) {
    saveConfiguration({});
    console.log(
      ".env local preparado com permissão 600. Nenhum segredo exibido.",
    );
    return;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw new Error(
      "Abra seu Terminal e execute npm run setup. Este assistente não recebe segredos pelo chat nem por pipe.",
    );
  if (args.includes("--rawg")) return configureRawg();
  const config = readConfiguration();
  const updates = {};
  console.log(
    "\nPLATINA · Configuração local\nOs segredos não aparecem na tela, não viram argumentos de comando e ficam apenas no .env local.\nEnter preserva uma credencial existente ou pula uma integração.\n",
  );
  console.log(
    "PSN: entre em https://www.playstation.com/ e abra https://ca.account.sony.com/api/v1/ssocookie no mesmo navegador.",
  );
  console.log(
    "Copie apenas o valor npsso, sem aspas e sem o restante do JSON.",
  );
  for (const [name, label] of [
    ["PSN_NPSSO", "Token NPSSO da sua sessão Sony"],
    ["OPENAI_API_KEY", "Chave da OpenAI API (sk-...)"],
    ["RAWG_API_KEY", "Chave RAWG (opcional)"],
  ]) {
    while (true) {
      const value = await hiddenQuestion(
        `${label}${config[name] ? " [já configurado]" : ""}`,
      );
      if (!value) break;
      if (validateSetting(name, value)) {
        updates[name] = value;
        break;
      }
      console.log(
        `Formato inválido para ${name}. Copie apenas o valor. Nada foi exibido nem salvo.`,
      );
    }
  }
  console.log("\nA ID online é o nome do perfil; não é o e-mail de login.");
  while (true) {
    const value = await textQuestion(
      "ID online da PSN (Enter pula/preserva): ",
    );
    if (!value) break;
    if (validateSetting("PSN_ONLINE_ID", value)) {
      updates.PSN_ONLINE_ID = value;
      break;
    }
    console.log("Use uma ID online válida com 3–16 caracteres, sem @.");
  }
  const model = await textQuestion(
    `Modelo para pesquisa (Enter usa ${config.OPENAI_MODEL || defaultModel}): `,
  );
  if (model) {
    if (!validateSetting("OPENAI_MODEL", model))
      throw new Error(
        "Nome de modelo inválido. Nenhuma atualização foi salva.",
      );
    updates.OPENAI_MODEL = model;
  } else if (!config.OPENAI_MODEL) updates.OPENAI_MODEL = defaultModel;
  saveConfiguration(updates);
  console.log(
    "\nConfiguração salva no .env com permissão 600. Nenhuma credencial foi exibida.\nPróximos passos:\n  npm run doctor -- --live\n  npm run dev\nNo site: Conectar PlayStation → informar a ID online → importar jogos.\nPara validar pesquisa com uma chamada cobrada: npm run doctor -- --live-ai",
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch(() => {
    console.error(
      "Configuração não concluída. Use um Terminal interativo e confira os formatos. Nenhum segredo foi exibido.",
    );
    process.exitCode = 1;
  });
}
