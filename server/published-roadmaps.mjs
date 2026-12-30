import fs from "node:fs";
import path from "node:path";
import { projectRoot } from "./config.mjs";
import { validateRoadmap } from "./validation.mjs";

export function readPublishedRoadmaps(
  directory = path.join(projectRoot, "data", "roadmaps"),
) {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(".guide.json"))
    .map((name) => {
      const bundle = JSON.parse(
        fs.readFileSync(path.join(directory, name), "utf8"),
      );
      const officialFile = path.join(
        directory,
        name.replace(/\.guide\.json$/, ".psn.json"),
      );
      if (!fs.existsSync(officialFile))
        throw new Error("Published roadmap needs an official trophy snapshot");
      const snapshot = JSON.parse(fs.readFileSync(officialFile, "utf8"));
      if (
        bundle.game?.id !== snapshot.game?.id ||
        bundle.roadmap?.source !== "session-research"
      )
        throw new Error("Invalid published roadmap identity");
      validateRoadmap(bundle.roadmap, snapshot.trophies);
      return { game: bundle.game, roadmap: bundle.roadmap };
    });
}
