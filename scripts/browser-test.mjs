import { chromium } from "playwright";
import assert from "node:assert/strict";
const executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const origin = "http://127.0.0.1:5173";
const checks = [];
const pass = (name) => {
  checks.push(name);
  console.log("PASS", name);
};
try {
  await page.route("**/api/status", (route) =>
    route.fulfill({ json: { psn: false, ai: false, catalog: false } }),
  );
  await page.route("**/api/roadmaps/published", (route) =>
    route.fulfill({ json: { items: [] } }),
  );
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Teste isolado: geração externa desativada." },
    }),
  );
  await page.route("**/api/psn/connect", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Teste isolado: importação externa desativada." },
    }),
  );
  await page.goto(origin);
  await page.getByRole("heading", { name: "Cada conquista conta." }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  assert.equal(
    await page
      .locator("img")
      .evaluateAll((imgs) =>
        imgs.every((i) => i.complete && i.naturalWidth > 0),
      ),
    true,
  );
  pass("dashboard loads with all local images");
  await page.screenshot({
    path: ".impeccable/review/desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Explorar jogos", exact: true })
    .first()
    .click();
  assert.equal(await page.locator(".game-card").count(), 12);
  pass("catalog displays 12 games");
  await page
    .getByRole("textbox", { name: "Buscar jogos de PS5" })
    .fill("ASTRO");
  assert.equal(await page.locator(".game-card").count(), 1);
  await page.getByRole("button", { name: "Adicionar ASTRO BOT" }).click();
  await page.getByRole("button", { name: "Limpar busca" }).click();
  await page
    .getByRole("button", { name: "Minha biblioteca", exact: false })
    .first()
    .click();
  assert.equal(await page.locator(".game-card").count(), 4);
  pass("search and add game to library");
  await page.getByRole("button", { name: "Filtros", exact: true }).click();
  await page.locator(".filter-panel select").first().selectOption("RPG");
  assert.equal(await page.locator(".game-card").count(), 0);
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  assert.equal(await page.locator(".game-card").count(), 4);
  pass("filters and empty state");
  await page
    .getByRole("button", { name: "Ver Ghost of Tsushima", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Ghost of Tsushima", exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Salvar roadmap", exact: true })
    .click();
  await page.getByRole("button", { name: "Pendentes", exact: true }).click();
  await page.getByRole("button", { name: /ETAPA 2/ }).click();
  await page
    .getByRole("button", { name: "Marcar There Can Be Only One", exact: true })
    .click();
  assert.equal(await page.locator(".big-progress").innerText(), "75%");
  assert.equal(
    await page.locator(".trophy-toolbar .tabs button.active").innerText(),
    "Pendentes",
  );
  assert.match(
    await page.locator(".phase.expanded .phase-heading").innerText(),
    /ETAPA 2/,
  );
  pass("trophy check updates game progress and preserves filters and phase");
  await page
    .getByPlaceholder("Um local para lembrar, uma estratégia para testar...")
    .fill("Testar uma técnica no duelo.");
  await page
    .getByRole("button", {
      name: "Abrir estratégia de Troféu oculto",
      exact: true,
    })
    .click();
  assert.equal(
    await page
      .getByRole("heading", { name: "Uma surpresa no seu caminho." })
      .isVisible(),
    true,
  );
  await page
    .getByRole("button", { name: "Revelar detalhes", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("heading", { name: "Mono No Aware", exact: true })
      .isVisible(),
    true,
  );
  await page.keyboard.press("Escape");
  pass("trophy spoiler protection and details");
  await page
    .getByRole("button", { name: "Meus roadmaps", exact: false })
    .first()
    .click();
  assert.equal(await page.locator(".roadmap-list-item").count(), 1);
  await page.locator(".roadmap-list-item").click();
  assert.equal(
    await page
      .getByPlaceholder("Um local para lembrar, uma estratégia para testar...")
      .inputValue(),
    "Testar uma técnica no duelo.",
  );
  pass("roadmap and notes persist across navigation");
  await page.getByRole("button", { name: "Favoritos", exact: true }).click();
  assert.equal(await page.locator(".game-card").count(), 1);
  await page
    .getByRole("button", { name: "Remover dos favoritos", exact: true })
    .click();
  assert.equal(await page.locator(".game-card").count(), 0);
  pass("favorite toggles and empty collection");
  await page
    .getByRole("button", { name: "Configurações", exact: true })
    .click();
  await page.getByRole("dialog").waitFor();
  assert.equal(
    await page.getByText("Configuração pendente", { exact: true }).count(),
    2,
  );
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Conectar PlayStation", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "Conectar e importar jogos", exact: true })
      .isDisabled(),
    true,
  );
  await page.keyboard.press("Escape");
  pass("integration states accurately show missing credentials");
  await page.reload();
  await page
    .getByRole("button", { name: "Minha biblioteca", exact: false })
    .first()
    .click();
  assert.equal(await page.locator(".game-card").count(), 4);
  await page
    .getByRole("button", { name: "Ver Ghost of Tsushima", exact: true })
    .click();
  assert.equal(await page.locator(".big-progress").innerText(), "75%");
  pass("local progress survives reload");
  await page.screenshot({
    path: ".impeccable/review/roadmap-desktop.png",
    fullPage: true,
  });
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(100);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    pass(`no horizontal overflow at ${width}px`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator(".sidebar").evaluate((el) => el.inert), true);
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  assert.equal(
    await page
      .locator(".sidebar")
      .evaluate((el) => el.contains(document.activeElement)),
    true,
  );
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page
      .locator(".sidebar .settings-link")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page
      .getByRole("button", { name: "Abrir menu", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  await page.getByRole("button", { name: "Visão geral", exact: true }).click();
  assert.equal(await page.locator(".sidebar.mobile-open").count(), 0);
  await page.screenshot({
    path: ".impeccable/review/mobile.png",
    fullPage: true,
  });
  pass("mobile menu navigation");
  await page
    .getByRole("button", { name: "Criar meu roadmap", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("button", {
        name: "Pesquisar e gerar meu roadmap",
        exact: true,
      })
      .isDisabled(),
    true,
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: ".impeccable/review/agent-mobile.png",
    fullPage: false,
  });
  await page.keyboard.press("Escape");
  pass("agent generation state and mobile dialog");
  const configured = await (
    await page.request.get(origin + "/api/status")
  ).json();
  const serverChecks = [["/api/psn/connect", { username: "!" }, 400]];
  if (!configured.psn)
    serverChecks.push(["/api/psn/connect", { username: "ValidUser" }, 503]);
  if (!configured.ai)
    serverChecks.push(["/api/roadmap", { game: { title: "test" } }, 503]);
  for (const [route, body, status] of serverChecks) {
    const res = await page.request.post(origin + route, { data: body });
    assert.equal(res.status(), status);
  }
  const cross = await page.request.post(origin + "/api/psn/connect", {
    headers: { Origin: "https://evil.example" },
    data: { username: "ValidUser" },
  });
  assert.equal(cross.status(), 403);
  pass(
    "API rejects invalid requests, missing credentials and cross-origin POST",
  );
  assert.deepEqual(errors, []);
  pass("no browser JavaScript errors");
  console.log(`\n${checks.length} browser checks passed.`);
} finally {
  await browser.close();
}
