import { chromium } from "../.audit-playwright/node_modules/playwright/index.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:5175/";
const storageKey = "r1-punto3-theme";
const evidenceRoot = path.join(root, "evidencias", "contador-punto3");
const viewports = [
  [320, 568],
  [360, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
  [2560, 1440],
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function inspectLayout(page) {
  return page.evaluate(() => {
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const box = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        position: style.position,
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      };
    };
    const inside = (item) => item && item.width > 0 && item.height > 0 && item.left >= 0 && item.top >= 0 && item.right <= viewport.width + 1 && item.bottom <= viewport.height + 1;
    const elementOverflows = [...document.querySelectorAll("*")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => ({
        tag: element.tagName,
        className: typeof element.className === "string" ? element.className : "",
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }))
      .slice(0, 20);
    const value = box(".contador__valor");
    const actions = box(".contador__acciones");
    const buttons = [...document.querySelectorAll(".contador__acciones button")].map((element) => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    });
    const theme = box(".theme-toggle");
    const scrollTop = box(".scroll-to-top");
    return {
      viewport,
      documentOverflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > viewport.width + 1,
      elementOverflows,
      value,
      valueInside: inside(value),
      actions,
      actionButtons: buttons,
      actionButtonsUsable: buttons.length === 2 && buttons.every((button) => button.width >= 44 && button.height >= 44 && inside(button)),
      valueFits: Boolean(value && value.scrollWidth <= value.clientWidth + 1),
      theme,
      themeInside: inside(theme),
      scrollTop,
      scrollTopHidden: scrollTop?.visibility === "hidden" && scrollTop?.opacity === "0",
      scrollHeight: document.documentElement.scrollHeight,
    };
  });
}

async function runVisualAudit(browser) {
  const results = [];
  for (const [width, height] of viewports) {
    for (const colorScheme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width, height }, colorScheme });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
      page.on("pageerror", (error) => pageErrors.push(error.message));
      page.on("requestfailed", (request) => failedRequests.push(`${request.url()} — ${request.failure()?.errorText ?? "falló"}`));
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(50);
      const themeApplied = await page.locator("html").getAttribute("data-theme") === colorScheme;
      const layout = await inspectLayout(page);
      const screenshot = path.join(evidenceRoot, `${width}x${height}-${colorScheme}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      results.push({
        viewport: `${width}x${height}`,
        theme: colorScheme,
        themeApplied,
        layout,
        consoleErrors,
        pageErrors,
        failedRequests,
        screenshot: path.relative(root, screenshot),
      });
      await context.close();
    }
  }
  return results;
}

async function runFunctionalAudit(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, colorScheme: "light" });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => failedRequests.push(request.url()));
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate((key) => localStorage.removeItem(key), storageKey);
  await page.reload({ waitUntil: "networkidle" });

  const checks = [];
  const check = async (name, callback) => {
    try {
      await callback();
      checks.push({ name, status: "APROBADO" });
    } catch (error) {
      checks.push({ name, status: "FALLIDO", error: error.message });
    }
  };
  const value = () => page.getByRole("status");
  const increment = () => page.getByRole("button", { name: "Incrementar contador" });
  const decrement = () => page.getByRole("button", { name: "Decrementar contador" });

  await check("Valor inicial cero y solo dos acciones del contador", async () => {
    assert(await value().textContent() === "0", "El contador no inicia en cero");
    assert(await page.locator(".contador__acciones button").count() === 2, "Hay botones adicionales en el contador");
    assert(await page.getByRole("button", { name: /reiniciar/i }).count() === 0, "Apareció un botón de reinicio");
  });
  await check("Incrementar y decrementar una unidad", async () => {
    await increment().click();
    assert(await value().textContent() === "1", "El incremento no fue de una unidad");
    await decrement().click();
    assert(await value().textContent() === "0", "El decremento no fue de una unidad");
  });
  await check("Valores negativos y pulsaciones consecutivas", async () => {
    await decrement().click({ clickCount: 250 });
    assert(await value().textContent() === "-250", "No se conservaron los valores negativos");
    await increment().click({ clickCount: 120 });
    assert(await value().textContent() === "-130", "Se perdieron actualizaciones rápidas");
  });
  await check("Valores grandes sin corte ni overflow", async () => {
    await increment().click({ clickCount: 1130 });
    assert(await value().textContent() === "1000", "El valor grande no coincide");
    const layout = await inspectLayout(page);
    assert(layout.valueFits && !layout.documentOverflow && layout.elementOverflows.length === 0, "El valor grande produce overflow o corte");
  });
  await check("Tema manual y persistencia", async () => {
    const button = page.getByRole("button", { name: /Cambiar a modo oscuro/ });
    await button.click();
    assert(await page.locator("html").getAttribute("data-theme") === "dark", "No se activó el modo oscuro");
    assert(await page.evaluate((key) => localStorage.getItem(key), storageKey) === "dark", "El tema no se guardó");
    await page.reload({ waitUntil: "networkidle" });
    assert(await page.locator("html").getAttribute("data-theme") === "dark", "El tema no persistió al recargar");
    await page.getByRole("button", { name: /Cambiar a modo claro/ }).click();
    assert(await page.locator("html").getAttribute("data-theme") === "light", "No se restauró el modo claro");
  });
  await check("Teclado y foco visible", async () => {
    await page.locator("html").evaluate((element) => element.removeAttribute("data-theme"));
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    const focused = [];
    for (let index = 0; index < 3; index += 1) {
      await page.keyboard.press("Tab");
      focused.push(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")));
    }
    assert(focused.includes("Incrementar contador") && focused.includes("Decrementar contador") && focused.some((label) => label?.startsWith("Cambiar a modo")), "No se recorrieron los controles con Tab");
    await increment().press("Enter");
    await page.waitForFunction(() => document.querySelector(".contador__valor")?.textContent === "1");
    await decrement().press("Space");
    await page.waitForFunction(() => document.querySelector(".contador__valor")?.textContent === "0");
  });
  await check("Volver arriba aparece y devuelve al inicio", async () => {
    await page.evaluate(() => { document.body.dataset.auditHeight = "true"; document.body.style.minHeight = "2000px"; });
    try {
      await page.evaluate(() => window.scrollTo({ top: 400, behavior: "auto" }));
      await page.waitForTimeout(100);
      const scrolled = await page.evaluate(() => ({ y: window.scrollY, ariaHidden: document.querySelector(".scroll-to-top")?.getAttribute("aria-hidden") }));
      assert(scrolled.y > 250, `El contexto de prueba no pudo desplazarse: ${scrolled.y}`);
      assert(scrolled.ariaHidden === "false", "El botón no apareció después del desplazamiento");
      await page.locator(".scroll-to-top").click();
      await page.waitForFunction(() => window.scrollY === 0);
    } finally {
      await page.evaluate(() => { document.body.style.removeProperty("min-height"); delete document.body.dataset.auditHeight; window.scrollTo({ top: 0, behavior: "auto" }); });
    }
  });
  await check("Volver arriba permanece oculto sin desplazamiento suficiente", async () => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "auto" }));
    await page.waitForTimeout(50);
    const layout = await inspectLayout(page);
    assert(layout.scrollHeight <= layout.viewport.height + 250 && layout.scrollTopHidden, "El botón apareció sin desplazamiento suficiente");
  });

  await context.close();
  return { checks, consoleErrors, pageErrors, failedRequests };
}

async function main() {
  await mkdir(evidenceRoot, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const [visual, functional] = await Promise.all([
      runVisualAudit(browser),
      runFunctionalAudit(browser),
    ]);
    const report = { generatedAt: new Date().toISOString(), baseUrl, viewports, visual, functional };
    const reportPath = path.join(evidenceRoot, "audit-results.json");
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    const visualFailures = visual.filter((item) => !item.themeApplied || item.layout.documentOverflow || item.layout.elementOverflows.length || !item.layout.valueInside || !item.layout.valueFits || !item.layout.actionButtonsUsable || !item.layout.themeInside || item.consoleErrors.length || item.pageErrors.length || item.failedRequests.length);
    const functionalFailures = functional.checks.filter((item) => item.status !== "APROBADO");
    console.log(JSON.stringify({
      screenshots: visual.length,
      visualFailures: visualFailures.length,
      functionalChecks: functional.checks.length,
      functionalFailures,
      browserErrors: functional.consoleErrors.length + functional.pageErrors.length + functional.failedRequests.length,
      report: path.relative(root, reportPath),
    }, null, 2));
    if (visualFailures.length || functionalFailures.length || functional.consoleErrors.length || functional.pageErrors.length || functional.failedRequests.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
