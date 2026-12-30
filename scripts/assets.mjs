import fs from "node:fs/promises";
const games = {
  ghost: "ghost-of-tsushima",
  god: "god-of-war-ragnarok",
  spider: "marvels-spider-man-2",
  astro: "astro-bot",
  elden: "elden-ring",
  horizon: "horizon-forbidden-west",
  last: "the-last-of-us-part-i",
  returnal: "returnal",
  ratchet: "ratchet-and-clank-rift-apart",
  demons: "demons-souls",
  cyberpunk: "cyberpunk-2077",
  death: "death-stranding-directors-cut",
};
const sources = [];
await Promise.all(
  Object.entries(games).map(async ([id, slug]) => {
    try {
      const url = `https://www.playstation.com/en-us/games/${slug}/`;
      const html = await (await fetch(url)).text();
      const tags = [...html.matchAll(/<meta[^>]+>/gi)].map((x) => x[0]);
      const tag = tags.find((t) => /property=["']og:image["']/.test(t));
      const image = tag
        ?.match(/content=["']([^"']+)/)?.[1]
        ?.replaceAll("&amp;", "&");
      if (!image) throw new Error("No image");
      const res = await fetch(image);
      if (!res.ok) throw new Error("HTTP " + res.status);
      await fs.writeFile(
        `public/images/${id}.jpg`,
        Buffer.from(await res.arrayBuffer()),
      );
      sources.push({
        id,
        page: url,
        image,
        usage:
          "Official promotional game artwork; copyright belongs to the respective publisher.",
      });
      console.log(id, "ok");
      if (id === "ghost") {
        const assets = [
          ...html.matchAll(
            /https:\/\/gmedia\.playstation\.com\/is\/image\/SIEPDC\/[^"'\s<>]+/g,
          ),
        ].map((m) => m[0].replaceAll("&amp;", "&"));
        const hero = assets.find((u) =>
          /hero.*desktop|keyart.*desktop|hero-video/i.test(u),
        );
        if (hero) {
          const r = await fetch(hero);
          if (r.ok) {
            await fs.writeFile(
              "public/images/ghost-hero.jpg",
              Buffer.from(await r.arrayBuffer()),
            );
            sources.push({ id: "ghost-hero", page: url, image: hero });
          }
        }
      }
    } catch (e) {
      console.log(id, e.message);
    }
  }),
);
const fontCSS = await (
  await fetch(
    "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;650;700;750;800&display=swap",
    { headers: { "user-agent": "Mozilla/5.0" } },
  )
).text();
await fs.mkdir("public/fonts", { recursive: true });
let i = 0;
let css = fontCSS;
for (const m of fontCSS.matchAll(/url\((https[^)]+)\)/g)) {
  const r = await fetch(m[1]);
  const name = `manrope-${i++}.woff2`;
  await fs.writeFile(
    `public/fonts/${name}`,
    Buffer.from(await r.arrayBuffer()),
  );
  css = css.replace(m[1], `/fonts/${name}`);
}
await fs.writeFile("public/fonts/fonts.css", css);
await fs.writeFile(
  "public/images/SOURCES.json",
  JSON.stringify(sources, null, 2),
);
