import { chromium } from "../.audit-playwright/node_modules/playwright/index.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
const evidenceRoot = path.join(root, "evidencias", "visual-r1");
const projects = [
  ["Punto1-HolaMundo", 5511],
  ["Punto2-TarjetaPresentacion", 5512],
  ["Punto3-Contador", 5513],
  ["Punto4-ListaTareas", 5514],
  ["Punto5-Formulario", 5515],
];
const viewports = [
  [320, 568],
  [360, 640],
  [375, 667],
  [360, 800],
  [390, 844],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(url) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Vite todavía puede estar iniciando.
    }
    await sleep(200);
  }
  throw new Error(`No se pudo iniciar ${url}`);
}

function startServer(project, port) {
  const args = `run dev -- --host 127.0.0.1 --port ${port}`;
  if (process.platform === "win32") {
    return spawn(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `npm ${args}`], {
      cwd: path.join(root, project),
      windowsHide: true,
      stdio: "ignore",
    });
  }
  return spawn("npm", args.split(" "), {
    cwd: path.join(root, project),
    stdio: "ignore",
  });
}

async function inspectContrast(page) {
  return page.evaluate(() => {
    const parseColor = (value) => {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
      return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
    };
    const luminance = ({ r, g, b }) => {
      const channels = [r, g, b].map((channel) => channel / 255).map((channel) => (
        channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      ));
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const getBackground = (element) => {
      let current = element;
      while (current) {
        const style = getComputedStyle(current);
        if (style.backgroundImage !== "none") return null;
        const color = parseColor(style.backgroundColor);
        if (color && color.a > 0) return color;
        current = current.parentElement;
      }
      return parseColor(getComputedStyle(document.documentElement).backgroundColor) ?? { r: 255, g: 255, b: 255, a: 1 };
    };
    const samples = [...document.querySelectorAll("h1,h2,h3,p,label,button,a,li,span")]
      .filter((element) => element.textContent?.trim() && element.getClientRects().length)
      .map((element) => {
        const foreground = parseColor(getComputedStyle(element).color);
        const background = getBackground(element);
        if (!foreground || !background) return null;
        const lighter = Math.max(luminance(foreground), luminance(background));
        const darker = Math.min(luminance(foreground), luminance(background));
        return { text: element.textContent.trim().slice(0, 60), ratio: (lighter + 0.05) / (darker + 0.05) };
      })
      .filter(Boolean);
    return {
      minimumRatio: samples.length ? Math.min(...samples.map((sample) => sample.ratio)) : null,
      lowContrast: samples.filter((sample) => sample.ratio < 4.5).slice(0, 10),
    };
  });
}

async function inspectPage(page, project, width, height, theme, screenshotPath) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => failedRequests.push(`${request.url()} — ${request.failure()?.errorText ?? "falló"}`));

  await page.goto(page.url(), { waitUntil: "networkidle" });
  const state = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    viewportWidth: window.innerWidth,
    title: document.title,
    elementOverflows: [...document.querySelectorAll("*")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => ({ tag: element.tagName, className: typeof element.className === "string" ? element.className : "", scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }))
      .slice(0, 20),
  }));
  const contrast = await inspectContrast(page);
  const interactiveCount = await page.locator("button,input,a,textarea,select").count();
  const focusTargets = [];
  for (let index = 0; index < Math.max(interactiveCount + 2, 3); index += 1) {
    await page.keyboard.press("Tab");
    focusTargets.push(await page.evaluate(() => {
      const element = document.activeElement;
      return element ? `${element.tagName.toLowerCase()}#${element.id || ""}.${element.className || ""}` : "none";
    }));
  }
  await page.screenshot({ path: screenshotPath, fullPage: true });
  return {
    project,
    viewport: `${width}x${height}`,
    theme,
    title: state.title,
    themeApplied: state.theme === theme,
    horizontalOverflow: state.scrollWidth > state.viewportWidth,
    scrollWidth: state.scrollWidth,
    viewportWidth: state.viewportWidth,
    elementOverflows: state.elementOverflows,
    contrast,
    interactiveCount,
    focusTargets,
    consoleErrors,
    pageErrors,
    failedRequests,
    screenshot: path.relative(root, screenshotPath),
  };
}

async function runFunctionalChecks(page, project) {
  await page.goto(page.url(), { waitUntil: "networkidle" });
  const checks = [];
  const themeButton = page.getByRole("button", { name: /Cambiar a modo/ });
  const scrollButton = page.locator(".scroll-to-top");
  const themeBox = await themeButton.boundingBox();
  const themeStyle = await themeButton.evaluate((element) => {
    const style = getComputedStyle(element);
    return { display: style.display, visibility: style.visibility, opacity: style.opacity, position: style.position };
  });
  const viewport = page.viewportSize();
  const themeInsideViewport = Boolean(themeBox && viewport && themeBox.width > 0 && themeBox.height > 0 && themeBox.x >= 0 && themeBox.x + themeBox.width <= viewport.width && themeBox.y >= 0 && themeBox.y + themeBox.height <= viewport.height);
  const themeBefore = await page.locator("html").getAttribute("data-theme");
  await themeButton.click();
  const themeAfterToggle = await page.locator("html").getAttribute("data-theme");
  await themeButton.click();
  const themeAfterRestore = await page.locator("html").getAttribute("data-theme");
  const canScroll = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 250);
  if (canScroll) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(50);
  }
  const scrollVisible = await scrollButton.getAttribute("aria-hidden") === "false";
  if (canScroll) await scrollButton.click();
  const scrollPosition = await page.evaluate(() => window.scrollY);
  checks.push({ name: "Tema manual y control volver arriba", passed: themeBefore === "light" && themeAfterToggle === "dark" && themeAfterRestore === "light" && themeStyle.position === "fixed" && themeStyle.display !== "none" && themeStyle.visibility !== "hidden" && themeStyle.opacity !== "0" && themeInsideViewport && scrollVisible === canScroll && (!canScroll || scrollPosition === 0) });
  if (project === "Punto1-HolaMundo") {
    const colorValues = ["#312e81", "#0f766e", "#9f1239"];
    const backgroundValues = ["#ede9fe", "#dbeafe", "#fef3c7"];
    const fontSizes = ["pequeno", "mediano", "grande"];
    const fontFamilies = ["sistema", "serif", "monoespaciada"];
    const alignments = ["left", "center", "right"];
    const visualStyles = ["clasico", "suave", "neon"];
    let responsiveFailures = 0;
    await page.setViewportSize({ width: 320, height: 568 });
    for (const color of colorValues) for (const background of backgroundValues) for (const size of fontSizes) for (const family of fontFamilies) for (const alignment of alignments) for (const visual of visualStyles) {
      await page.getByLabel("Color del texto (color)").selectOption(color);
      await page.getByLabel("Color del fondo (background-color)").selectOption(background);
      await page.getByLabel("Tamaño de fuente (font-size)").selectOption(size);
      await page.getByLabel("Familia tipográfica (font-family)").selectOption(family);
      await page.getByLabel("Alineación (text-align)").selectOption(alignment);
      await page.getByLabel("Estilo visual (border, shadow y espaciado)").selectOption(visual);
      const overflow = await page.evaluate(() => {
        const title = document.querySelector(".hola-mundo__titulo");
        const textNode = title?.firstChild;
        const wordRanges = textNode?.nodeType === Node.TEXT_NODE
          ? [
            [0, 5],
            [6, 12],
          ].map(([start, end]) => {
            const range = document.createRange();
            range.setStart(textNode, start);
            range.setEnd(textNode, end);
            return [...range.getClientRects()];
          })
          : [];
        return {
        document: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        elements: [...document.querySelectorAll("*")].some((element) => element.scrollWidth > element.clientWidth + 1),
        words: wordRanges.some((rects) => rects.length > 1),
        };
      });
      if (overflow.document || overflow.elements || overflow.words) responsiveFailures += 1;
    }
    let typographyFailures = 0;
    for (const desiredTheme of ["light", "dark"]) {
      const currentTheme = await page.locator("html").getAttribute("data-theme");
      if (currentTheme !== desiredTheme) await themeButton.click();
      for (const [width, height] of [[320, 568], [360, 640], [390, 844], [768, 1024], [1366, 768], [1920, 1080]]) {
        await page.setViewportSize({ width, height });
        for (const size of fontSizes) for (const family of fontFamilies) {
          await page.getByLabel("Tamaño de fuente (font-size)").selectOption(size);
          await page.getByLabel("Familia tipográfica (font-family)").selectOption(family);
          const typography = await page.evaluate(() => {
            const title = document.querySelector(".hola-mundo__titulo");
            const textNode = title?.firstChild;
            if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return { words: true, overflow: true };
            const wordRanges = [[0, 5], [6, 12]].map(([start, end]) => {
              const range = document.createRange();
              range.setStart(textNode, start);
              range.setEnd(textNode, end);
              return [...range.getClientRects()];
            });
            return {
              words: wordRanges.some((rects) => rects.length > 1),
              overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth || [...document.querySelectorAll("*")].some((element) => element.scrollWidth > element.clientWidth + 1),
            };
          });
          if (typography.words || typography.overflow) typographyFailures += 1;
        }
      }
    }
    if ((await page.locator("html").getAttribute("data-theme")) !== "light") await themeButton.click();
    const title = page.getByRole("heading", { name: "Hola, mundo!" });
    await page.getByLabel("Color del texto (color)").selectOption("#0f766e");
    await page.getByLabel("Tamaño de fuente (font-size)").selectOption("grande");
    await page.waitForTimeout(300);
    checks.push({ name: "Hola Mundo con experimentación CSS", passed: (await title.count()) === 1 && (await page.getByLabel("Color del texto (color)").inputValue()) === "#0f766e" && (await title.evaluate((element) => getComputedStyle(element).color)) === "rgb(15, 118, 110)" });
    checks.push({ name: "Hola Mundo responsive en combinaciones permitidas", passed: responsiveFailures === 0 });
    checks.push({ name: "Hola Mundo mantiene palabras completas", passed: typographyFailures === 0 });
  }
  if (project === "Punto2-TarjetaPresentacion") {
    const image = page.locator(".tarjeta__imagen").first();
    const initialCard = page.getByRole("heading", { name: "Matías Palomeque" });
    const propsVisible = (await initialCard.count()) === 1;
    const imageLoaded = await image.evaluate((element) => element.complete && element.naturalWidth > 0);
    const form = page.getByRole("form");
    await page.getByRole("button", { name: "Crear tarjeta" }).click();
    const emptyValidation = (await page.getByRole("alert").count()) === 4;
    await page.getByLabel("Nombre").fill("Ana");
    await page.getByLabel("Apellido").fill("Gómez");
    await page.getByLabel("Profesión").fill("Diseñadora");
    await page.getByLabel("URL de imagen segura").fill("javascript:alert(1)");
    await page.getByRole("button", { name: "Crear tarjeta" }).click();
    const unsafeImageRejected = (await page.getByRole("alert").count()) === 1;
    await page.getByLabel("URL de imagen segura").fill("/perfil-matias.png");
    await page.getByRole("button", { name: "Crear tarjeta" }).click();
    const created = await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1;
    await page.reload({ waitUntil: "networkidle" });
    const persisted = await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1;
    await page.getByRole("button", { name: "Editar Ana Gómez" }).click();
    await page.getByLabel("Profesión").fill("Diseñadora UX");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    const edited = await page.getByText("Diseñadora UX").count() === 1;
    await page.getByRole("button", { name: "Editar Ana Gómez" }).click();
    await page.getByLabel("Nombre").fill("Cambio cancelado");
    await page.getByRole("button", { name: "Cancelar" }).click();
    const editCancelled = await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1 && await page.getByRole("heading", { name: "Cambio cancelado Gómez" }).count() === 0;
    await page.getByRole("button", { name: "Eliminar Ana Gómez" }).click();
    const deleteDialog = await page.getByRole("dialog").count() === 1;
    await page.getByRole("button", { name: "Cancelar" }).click();
    const deleteCancelled = await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1;
    await page.getByRole("button", { name: "Eliminar Ana Gómez" }).click();
    await page.getByRole("button", { name: "Confirmar eliminación" }).click();
    const deleted = await page.getByRole("heading", { name: "Ana Gómez" }).count() === 0;
    checks.push({ name: "ABML, validación y Props", passed: propsVisible && imageLoaded && emptyValidation && unsafeImageRejected && created && persisted && edited && editCancelled && deleteDialog && deleteCancelled && deleted && await form.count() === 1 });
  }
  if (project === "Punto3-Contador") {
    await page.getByRole("button", { name: "Decrementar contador" }).click();
    const negative = await page.locator(".contador__valor").textContent();
    await page.getByRole("button", { name: "Incrementar contador" }).click();
    checks.push({ name: "Contador negativo sin reinicio", passed: negative?.trim() === "-1" && (await page.getByRole("button", { name: /reiniciar/i }).count()) === 0 });
  }
  if (project === "Punto4-ListaTareas") {
    await page.getByRole("button", { name: "Agregar" }).click();
    const emptyError = (await page.getByRole("alert").count()) === 1;
    const input = page.getByLabel("Nueva tarea");
    await input.fill("Primera tarea");
    await page.getByRole("button", { name: "Agregar" }).click();
    await input.fill("Segunda tarea");
    await page.getByRole("button", { name: "Agregar" }).click();
    const markButton = page.getByRole("button", { name: /Marcar Primera tarea/ });
    await markButton.click();
    const marked = await page.locator(".tareas__item--completada").count();
    await page.getByRole("button", { name: /Desmarcar Primera tarea/ }).click();
    const unmarked = await page.locator(".tareas__item--completada").count();
    checks.push({ name: "Lista sin eliminación ni estadísticas", passed: emptyError && marked === 1 && unmarked === 0 && (await page.getByRole("button", { name: /eliminar/i }).count()) === 0 && (await page.getByText(/completadas|en total/i).count()) === 0 });
  }
  if (project === "Punto5-Formulario") {
    const input = page.getByLabel("Nombre");
    await page.locator("form button[type='submit']").click();
    const emptyError = (await page.getByRole("alert").count()) === 1;
    await input.fill("   ");
    await page.locator("form button[type='submit']").click();
    const spacesError = (await page.getByRole("alert").count()) === 1;
    await input.fill("Matias");
    await page.locator("form button[type='submit']").click();
    const welcome = await page.getByRole("status").textContent();
    checks.push({ name: "Formulario controlado y validado", passed: emptyError && spacesError && welcome?.includes("¡Bienvenido, Matias!") });
  }
  return checks;
}

async function main() {
  await mkdir(evidenceRoot, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const results = [];
  const functional = [];
  const servers = [];
  try {
    for (const [project, port] of projects) {
      const server = startServer(project, port);
      servers.push(server);
      const url = `http://127.0.0.1:${port}/`;
      await waitForServer(url);
      const functionContext = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const functionPage = await functionContext.newPage();
      await functionPage.emulateMedia({ reducedMotion: "reduce" });
      await functionPage.goto(url, { waitUntil: "networkidle" });
      const pointNumber = project.match(/Punto(\d)/)?.[1];
      const pageText = await functionPage.locator("body").innerText();
      if (!pointNumber || !pageText.includes(`PUNTO ${pointNumber}`)) {
        throw new Error(`El puerto ${port} no entregó ${project}`);
      }
      try {
        functional.push({ project, checks: await runFunctionalChecks(functionPage, project) });
      } catch (error) {
        functional.push({ project, checks: [{ name: "Ejecución del auditor funcional", passed: false, error: error.message }] });
      }
      await functionContext.close();

      for (const [width, height] of viewports) {
        for (const theme of ["light", "dark"]) {
          const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
          const page = await context.newPage();
          await page.goto(url, { waitUntil: "networkidle" });
          const screenshotPath = path.join(evidenceRoot, project, `${width}x${height}-${theme}.png`);
          await mkdir(path.dirname(screenshotPath), { recursive: true });
          results.push(await inspectPage(page, project, width, height, theme, screenshotPath));
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
    for (const server of servers) server.kill();
  }
  const report = { generatedAt: new Date().toISOString(), results, functional };
  await writeFile(path.join(evidenceRoot, "audit-results.json"), JSON.stringify(report, null, 2));
  const overflow = results.filter((result) => result.horizontalOverflow || result.elementOverflows.length);
  const errors = results.filter((result) => result.consoleErrors.length || result.pageErrors.length || result.failedRequests.length);
  const contrast = results.filter((result) => result.contrast.lowContrast.length);
  const failedFunctional = functional.flatMap((item) => item.checks.filter((check) => !check.passed).map((check) => `${item.project}: ${check.name}`));
  console.log(JSON.stringify({
    screenshots: results.length,
    overflow: overflow.length,
    browserErrors: errors.length,
    lowContrast: contrast.length,
    failedFunctional,
    report: path.relative(root, path.join(evidenceRoot, "audit-results.json")),
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
