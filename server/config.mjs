import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

export const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
export const defaultModel = "gpt-5.4-mini";

export function readConfiguration(
  root = projectRoot,
  environment = process.env,
) {
  const file = path.join(root, ".env");
  const local = fs.existsSync(file)
    ? parseEnv(fs.readFileSync(file, "utf8"))
    : {};
  return { ...local, ...environment };
}

export function configurationSummary(config) {
  return {
    psn: Boolean(config.PSN_NPSSO),
    ai: Boolean(config.OPENAI_API_KEY),
    catalog: Boolean(config.RAWG_API_KEY),
    model: config.OPENAI_MODEL || defaultModel,
    usernameConfigured: Boolean(config.PSN_ONLINE_ID),
  };
}

export function validateSetting(name, value) {
  if (!value || /[\s\x00-\x1f\x7f]/.test(value)) return false;
  if (name === "PSN_NPSSO") return /^[A-Za-z0-9+/_=-]{64}$/.test(value);
  if (name === "OPENAI_API_KEY") return /^sk-[A-Za-z0-9_-]{16,}$/.test(value);
  if (name === "RAWG_API_KEY") return /^[A-Za-z0-9_-]{16,128}$/.test(value);
  if (name === "PSN_ONLINE_ID")
    return /^[A-Za-z][A-Za-z0-9_-]{2,15}$/.test(value);
  if (name === "OPENAI_MODEL") return /^[A-Za-z0-9_.-]{1,100}$/.test(value);
  return false;
}

export function mergeEnvText(text, updates) {
  for (const [key, value] of Object.entries(updates)) {
    if (!validateSetting(key, value))
      throw new Error(`Formato inválido para ${key}. Nenhum valor foi salvo.`);
  }
  const remaining = new Set(Object.keys(updates));
  const lines = text.split(/\r?\n/).flatMap((line) => {
    const key = line.match(
      /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/,
    )?.[1];
    if (!Object.hasOwn(updates, key)) return [line];
    if (!remaining.has(key)) return [];
    remaining.delete(key);
    return [`${key}=${JSON.stringify(updates[key])}`];
  });
  while (lines.at(-1) === "") lines.pop();
  for (const key of remaining)
    lines.push(`${key}=${JSON.stringify(updates[key])}`);
  return lines.join("\n") + "\n";
}

export function saveConfiguration(updates, root = projectRoot) {
  const target = path.join(root, ".env");
  if (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink())
    throw new Error(
      "O arquivo .env deve ser um arquivo local, não um link simbólico.",
    );
  const template = fs.existsSync(target)
    ? fs.readFileSync(target, "utf8")
    : fs.readFileSync(path.join(root, ".env.example"), "utf8");
  const content = mergeEnvText(template, updates);
  const temporary = path.join(root, `.env.tmp-${process.pid}-${Date.now()}`);
  try {
    fs.writeFileSync(temporary, content, { mode: 0o600, flag: "wx" });
    fs.renameSync(temporary, target);
    fs.chmodSync(target, 0o600);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}
