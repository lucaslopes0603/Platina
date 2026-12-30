import fs from "node:fs/promises";
const sources = JSON.parse(
  await fs.readFile("public/images/SOURCES.json", "utf8"),
);
for (const [id, name] of [
  ["ghost-hero", "ghost-of-tsushima-directors-cut-screenshot-06-en-22jun21"],
  ["ghost-duel", "ghost-of-tsushima-directors-cut-screenshot-01-en-22jun21"],
]) {
  const url = `https://gmedia.playstation.com/is/image/SIEPDC/${name}?fmt=webp&wid=1600`;
  const r = await fetch(url);
  if (r.ok) {
    await fs.writeFile(
      `public/images/${id}.webp`,
      Buffer.from(await r.arrayBuffer()),
    );
    sources.push({
      id,
      page: "https://www.playstation.com/en-us/games/ghost-of-tsushima/",
      image: url,
      usage:
        "Official promotional gameplay screenshot, Sony Interactive Entertainment.",
    });
    console.log(id, "ok");
  }
}
const html = await (
  await fetch(
    "https://www.powerpyx.com/ghost-of-tsushima-trophy-guide-roadmap/",
  )
).text();
for (const [id, name] of [
  ["ghost-duels", "There Can Be Only One"],
  ["ghost-tales", "Helping Sword Hand"],
  ["ghost-fall", "Have a Nice Fall"],
]) {
  const index = html.indexOf(`| ${name}`);
  const index2 = html.indexOf(`>${name}<`);
  const n = index > -1 ? index : index2;
  console.log(id, "index", n);
  if (n < 0) continue;
  const preceding = html.slice(Math.max(0, n - 1500), n);
  const images = [...preceding.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
  const url = images.at(-1);
  if (!url || !url.includes("powerpyx.com")) continue;
  const r = await fetch(url);
  if (r.ok) {
    await fs.writeFile(
      `public/images/${id}-trophy.png`,
      Buffer.from(await r.arrayBuffer()),
    );
    sources.push({
      id: `${id}-trophy`,
      page: "https://www.powerpyx.com/ghost-of-tsushima-trophy-guide-roadmap/",
      image: url,
      usage: "Game trophy icon, copyright Sony Interactive Entertainment.",
    });
    console.log(id, "icon ok");
  }
}
await fs.writeFile(
  "public/images/SOURCES.json",
  JSON.stringify(sources, null, 2),
);
