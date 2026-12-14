/**
 * Archivo: auditoria-contador-punto3.mjs.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto3-Contador.
 * Propósito: Ejecuta una comprobación o tarea auxiliar reproducible del proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/* global document, window, innerWidth, innerHeight, getComputedStyle, localStorage, console, process */

import { chromium } from "../../.audit-playwright/node_modules/playwright/index.mjs";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const evidenceRoot = process.env.R1_CONTADOR_EVIDENCIAS ?? path.join(projectRoot, "evidencias", "contador-punto3-actual");
const baseUrl = "http://localhost:5203/";
const themeStorageKey = "r1-punto3-theme";
const viewports = [[320, 568], [360, 800], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1440]];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function clickBurst(button, amount) {
  await button.evaluate((element, count) => {
    for (let index = 0; index < count; index += 1) element.click();
  }, amount);
}

async function repeat(action, amount) {
  for (let index = 0; index < amount; index += 1) await action(index);
}

async function inspectLayout(page) {
  return page.evaluate(() => {
    const viewport = { width: innerWidth, height: innerHeight };
    const box = (element) => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return { width: rect.width, height: rect.height, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, visibility: style.visibility, opacity: style.opacity, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth };
    };
    const inside = (item) => item && item.width > 0 && item.height > 0 && item.left >= 0 && item.top >= 0 && item.right <= viewport.width + 1 && item.bottom <= viewport.height + 1;
    const elementOverflows = [...document.querySelectorAll("*")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => ({ tag: element.tagName, className: typeof element.className === "string" ? element.className : "", scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }))
      .slice(0, 20);
    const parseColor = (value) => value.match(/rgba?\(([^)]+)\)/)?.[1].split(",").map(Number).slice(0, 3) ?? null;
    const luminance = (rgb) => rgb.map((value) => value / 255).map((value) => value <= .03928 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + [.2126, .7152, .0722][index] * value, 0);
    const contrast = (foreground, background) => {
      const first = luminance(foreground);
      const second = luminance(background);
      return (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
    };
    const getBackground = (element) => {
      let current = element;
      while (current) {
        const background = parseColor(getComputedStyle(current).backgroundColor);
        if (background && getComputedStyle(current).backgroundColor !== "rgba(0, 0, 0, 0)") return background;
        current = current.parentElement;
      }
      return [255, 255, 255];
    };
    const samples = [...document.querySelectorAll("h1,h2,p,button")].filter((element) => element.textContent?.trim());
    const ratios = samples.map((element) => {
      const foreground = parseColor(getComputedStyle(element).color);
      return foreground ? contrast(foreground, getBackground(element)) : null;
    }).filter((value) => value !== null);
    const value = box(document.querySelector(".contador__valor"));
    const buttons = [...document.querySelectorAll(".contador__acciones button")].map(box);
    const reset = box(document.querySelector(".contador__reiniciar"));
    const valueColor = getComputedStyle(document.querySelector(".contador__valor")).color;
    const theme = box(document.querySelector(".theme-toggle"));
    const scrollTop = box(document.querySelector(".scroll-to-top"));
    return {
      viewport,
      documentOverflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > viewport.width + 1,
      elementOverflows,
      value,
      valueInside: inside(value),
      valueFits: Boolean(value && value.scrollWidth <= value.clientWidth + 1),
      actionButtons: buttons,
      actionButtonsUsable: buttons.length === 2 && buttons.every((button) => button.width >= 44 && button.height >= 44 && inside(button)),
      themeInside: inside(theme),
      resetInside: inside(reset) && reset.height >= 44,
      valueColor,
      scrollTopHidden: Boolean(scrollTop && scrollTop.visibility === "hidden" && scrollTop.opacity === "0"),
      minContrast: ratios.length ? Math.min(...ratios) : null,
    };
  });
}

async function createContext(browser, viewport = { width: 1366, height: 768 }) {
  const context = await browser.newContext({ viewport, colorScheme: "light" });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: "reduce" });
  return { context, page };
}

async function runFunctionalAudit(browser) {
  const { context, page } = await createContext(browser);
  const checks = [];
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => failedRequests.push(request.url()));
  const value = () => page.getByRole("status");
  const increment = () => page.getByRole("button", { name: "Incrementar contador" });
  const decrement = () => page.getByRole("button", { name: "Decrementar contador" });
  const resetPage = async () => {
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "auto" }));
  };
  const check = async (number, requirement, callback) => {
    try {
      await resetPage();
      await callback();
      checks.push({ number, requirement, evidence: `Playwright functional check #${number}`, status: "APROBADO" });
    } catch (error) {
      checks.push({ number, requirement, evidence: `Playwright functional check #${number}`, status: "FALLIDO", error: error.message });
    }
  };

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await check(1, "Abrir la aplicación muestra 0", async () => assert(await value().textContent() === "0", "El contador no inicia en cero"));
  await check(2, "Incrementar una vez muestra 1", async () => {
    await increment().click();
    assert(await value().textContent() === "1", "El incremento no fue de una unidad");
  });
  await check(3, "Incrementar nuevamente muestra 2", async () => {
    await increment().click();
    await increment().click();
    assert(await value().textContent() === "2", "La segunda incrementación no produjo 2");
  });
  await check(4, "Decrementar desde 2 muestra 1", async () => {
    await increment().click();
    await increment().click();
    await decrement().click();
    assert(await value().textContent() === "1", "El decremento no restó una unidad");
  });
  await check(5, "Decrementar hasta cero", async () => {
    await increment().click();
    await decrement().click();
    assert(await value().textContent() === "0", "No se volvió correctamente a cero");
  });
  await check(6, "Decrementar desde cero muestra -1", async () => {
    await decrement().click();
    assert(await value().textContent() === "-1", "No se admitió el primer valor negativo");
  });
  await check(7, "Continuar decrementando produce -2, -3 y -4", async () => {
    await repeat(() => decrement().click(), 4);
    assert(await value().textContent() === "-4", "La secuencia negativa no fue correcta");
  });
  await check(8, "Incrementar desde negativos se aproxima a cero", async () => {
    await repeat(() => decrement().click(), 4);
    await repeat(() => increment().click(), 3);
    assert(await value().textContent() === "-1", "El incremento desde negativos no fue correcto");
  });
  await check(9, "Cruzar de negativo a positivo", async () => {
    await repeat(() => decrement().click(), 2);
    await repeat(() => increment().click(), 3);
    assert(await value().textContent() === "1", "No se cruzó correctamente a positivo");
  });
  await check(10, "Cruzar de positivo a negativo", async () => {
    await repeat(() => increment().click(), 2);
    await repeat(() => decrement().click(), 3);
    assert(await value().textContent() === "-1", "No se cruzó correctamente a negativo");
  });
  await check(11, "Realizar 100 incrementos produce 100", async () => {
    await clickBurst(increment(), 100);
    assert(await value().textContent() === "100", "100 incrementos no produjeron 100");
  });
  await check(12, "Realizar 100 decrementos produce -100", async () => {
    await clickBurst(decrement(), 100);
    assert(await value().textContent() === "-100", "100 decrementos no produjeron -100");
  });
  await check(13, "Realizar 100 incrementos y 100 decrementos produce 0", async () => {
    await clickBurst(increment(), 100);
    await clickBurst(decrement(), 100);
    assert(await value().textContent() === "0", "La operación compensada no produjo cero");
  });
  await check(14, "Alternar incrementar y decrementar respeta la matemática", async () => {
    for (const action of ["+", "+", "-", "+", "-", "-", "+"]) await (action === "+" ? increment() : decrement()).click();
    assert(await value().textContent() === "1", "La alternancia no produjo el resultado esperado");
  });
  await check(15, "Clics consecutivos rápidos no pierden actualizaciones", async () => {
    await clickBurst(increment(), 200);
    assert(await value().textContent() === "200", "Se perdieron actualizaciones rápidas");
  });
  await check(16, "Interacciones sostenidas mantienen el estado consistente", async () => {
    await clickBurst(decrement(), 600);
    await clickBurst(increment(), 600);
    assert(await value().textContent() === "0", "La secuencia sostenida terminó en un estado incorrecto");
  });
  await check(17, "Recargar la página reinicia el contador en 0", async () => {
    await repeat(() => increment().click(), 7);
    await page.reload({ waitUntil: "networkidle" });
    assert(await value().textContent() === "0", "El contador persistió después de recargar");
  });
  await check(18, "Abrir una nueva pestaña comienza en 0", async () => {
    await increment().click();
    const newPage = await context.newPage();
    await newPage.goto(baseUrl, { waitUntil: "networkidle" });
    assert(await newPage.getByRole("status").textContent() === "0", "La nueva pestaña heredó el contador");
    await newPage.close();
  });
  await check(19, "Utilizar exclusivamente teclado activa ambos botones", async () => {
    await increment().focus();
    await page.keyboard.press("Enter");
    await decrement().focus();
    await page.keyboard.press("Space");
    const focusStyle = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return { outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle };
    });
    assert(await value().textContent() === "0", "El teclado no activó ambos controles");
    assert(focusStyle.outlineStyle !== "none" && focusStyle.outlineWidth !== "0px", "El foco visible no está definido");
  });
  await check(20, "Interactuar no recarga ni navega la página", async () => {
    const initialUrl = page.url();
    let navigations = 0;
    page.on("framenavigated", () => { navigations += 1; });
    await increment().click();
    await decrement().click();
    await page.waitForTimeout(50);
    assert(page.url() === initialUrl && navigations === 0, "La interacción navegó o recargó la página");
    assert(await value().textContent() === "0", "La interacción dejó un estado incorrecto");
  });

  await check(21, "La tarjeta muestra sumar, restar y reiniciar", async () => {
    const card = page.getByRole("region", { name: "Valor actual" });
    assert(await card.getByRole("button").count() === 3, "Hay un número inesperado de botones");
    assert(await card.getByRole("combobox").count() === 0, "El selector sigue presente");
    assert(await card.getByRole("button", { name: "Reiniciar contador" }).count() === 1, "Falta el control de reinicio");
  });
  await check(22, "Reinicio por teclado desde valores positivos y negativos", async () => {
    const reset = page.getByRole("button", { name: "Reiniciar contador" });
    assert(await reset.isDisabled(), "El reinicio debe estar deshabilitado en cero");
    for (const action of [increment(), decrement()]) {
      await action.click();
      assert(await reset.isEnabled(), "El reinicio debe estar habilitado con un valor distinto de cero");
      await reset.press("Enter");
      assert(await value().textContent() === "0" && await reset.isDisabled(), "El reinicio no dejó el contador en cero");
    }
  });
  await check(23, "Animación breve que respeta la preferencia de movimiento", async () => {
    const animation = () => value().locator("span").evaluate((element) => getComputedStyle(element).animationName);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    try {
      assert(await animation() === "none", "La animación apareció antes de modificar el valor");
      await increment().click();
      assert(await animation() === "aparecer-valor", "El valor cambió sin animarse");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await decrement().click();
      assert(await animation() === "none", "El valor se animó con movimiento reducido");
    } finally {
      await page.emulateMedia({ reducedMotion: "reduce" });
    }
  });

  const supplementary = [];
  try {
    await resetPage();
    await decrement().click();
    await page.getByRole("button", { name: /Cambiar a modo oscuro/ }).click();
    assert(await value().textContent() === "-1", "El tema alteró el valor");
    assert(await page.locator("html").getAttribute("data-theme") === "dark", "No se activó el tema oscuro");
    assert(await page.evaluate((key) => localStorage.getItem(key), themeStorageKey) === "dark", "No se guardó el tema");
    await page.reload({ waitUntil: "networkidle" });
    assert(await page.locator("html").getAttribute("data-theme") === "dark", "El tema no persistió");
    supplementary.push({ name: "Tema claro/oscuro y persistencia", status: "APROBADO" });
  } catch (error) {
    supplementary.push({ name: "Tema claro/oscuro y persistencia", status: "FALLIDO", error: error.message });
  }
  try {
    await page.evaluate(() => {
      document.documentElement.style.minHeight = "2000px";
      document.querySelector("#root").style.minHeight = "2000px";
    });
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "auto" }));
    await page.waitForTimeout(100);
    const scrollTopButton = page.locator(".scroll-to-top");
    assert(await scrollTopButton.getAttribute("aria-hidden") === "false", "No apareció Volver arriba");
    await scrollTopButton.click();
    await page.waitForFunction(() => window.scrollY === 0);
    await page.evaluate(() => {
      document.documentElement.style.removeProperty("min-height");
      document.querySelector("#root").style.removeProperty("min-height");
    });
    supplementary.push({ name: "Volver arriba con desplazamiento de prueba", status: "APROBADO" });
  } catch (error) {
    supplementary.push({ name: "Volver arriba con desplazamiento de prueba", status: "FALLIDO", error: error.message });
  }

  await context.close();
  return { checks, supplementary, consoleErrors, pageErrors, failedRequests, expectedChecks: 23 };
}

async function runBoundaryAudit(browser) {
  const { context, page } = await createContext(browser, { width: 1366, height: 768 });
  const checks = [];
  const value = () => page.getByRole("status");
  const increment = () => page.getByRole("button", { name: "Incrementar contador" });
  const decrement = () => page.getByRole("button", { name: "Decrementar contador" });
  const check = async (name, callback) => {
    try {
      await page.reload({ waitUntil: "networkidle" });
      await callback();
      checks.push({ name, status: "APROBADO" });
    } catch (error) {
      checks.push({ name, status: "FALLIDO", error: error.message });
    }
  };
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await check("1.000 incrementos", async () => {
    await clickBurst(increment(), 1000);
    assert(await value().textContent() === "1000", "El límite de 1.000 incrementos falló");
  });
  await check("1.000 decrementos", async () => {
    await clickBurst(decrement(), 1000);
    assert(await value().textContent() === "-1000", "El límite de 1.000 decrementos falló");
  });
  await check("Alternancia rápida balanceada", async () => {
    await clickBurst(increment(), 300);
    await clickBurst(decrement(), 300);
    assert(await value().textContent() === "0", "La alternancia rápida no fue balanceada");
  });
  await check("Valores positivos y negativos de varias cifras", async () => {
    await clickBurst(increment(), 1200);
    await clickBurst(decrement(), 2345);
    assert(await value().textContent() === "-1145", "Los valores de varias cifras no fueron correctos");
    const layout = await inspectLayout(page);
    assert(layout.valueFits && !layout.documentOverflow && layout.elementOverflows.length === 0, "El número largo desbordó el diseño");
  });
  await check("Recarga después de múltiples operaciones y ausencia de persistencia", async () => {
    await clickBurst(increment(), 250);
    await page.reload({ waitUntil: "networkidle" });
    assert(await value().textContent() === "0", "El contador no volvió a cero");
    const keys = await page.evaluate(() => Object.keys(localStorage));
    assert(!keys.some((key) => /contador/i.test(key)), "Se detectó persistencia del contador");
  });
  for (const direccion of [1, -1]) {
    const limite = direccion > 0 ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER;
    await check("Límite seguro " + limite + " en pantalla de 320 px", async () => {
      const modulo = "**/src/App.tsx*";
      const haciaLimite = direccion > 0 ? increment() : decrement();
      const haciaCentro = direccion > 0 ? decrement() : increment();
      await page.setViewportSize({ width: 320, height: 568 });
      await page.route(modulo, async (route) => {
        const response = await route.fetch();
        const source = await response.text();
        const body = source.replace("jsxDEV(Contador, {},", "jsxDEV(Contador, { valorInicial: " + (limite - direccion * 2) + " },");
        await route.fulfill({ response, body });
      });
      try {
        await page.reload({ waitUntil: "networkidle" });
        assert(await value().textContent() === String(limite - direccion * 2), "No se preparó el valor cercano al límite");
        assert(await haciaLimite.isEnabled() && await haciaCentro.isEnabled(), "Las dos operaciones deben estar habilitadas antes del límite");
        await clickBurst(haciaLimite, 50);
        assert(await value().textContent() === String(limite) && await haciaLimite.isDisabled(), "Se sobrepasó el límite");
        const layout = await inspectLayout(page);
        assert(layout.valueFits && !layout.documentOverflow && layout.elementOverflows.length === 0, "El entero máximo no cabe en pantalla");
        await haciaCentro.click();
        assert(await value().textContent() === String(limite - direccion) && await haciaLimite.isEnabled(), "No se pudo salir del límite");
      } finally {
        await page.unroute(modulo);
      }
    });
  }
  await context.close();
  return checks;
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
      page.on("requestfailed", (request) => failedRequests.push(request.url()));
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(50);
      const layout = await inspectLayout(page);
      const themeApplied = await page.locator("html").getAttribute("data-theme") === colorScheme;
      const screenshot = path.join(evidenceRoot, `${width}x${height}-${colorScheme}.png`);
      await mkdir(path.dirname(screenshot), { recursive: true });
      await page.screenshot({ path: screenshot, fullPage: true });
      const regionValor = page.getByRole("status");
      await page.getByRole("button", { name: "Incrementar contador" }).click();
      const positivo = await inspectLayout(page);
      const signoPositivo = await regionValor.getAttribute("data-signo");
      await page.getByRole("button", { name: "Reiniciar contador" }).click();
      await page.getByRole("button", { name: "Decrementar contador" }).click();
      const negativo = await inspectLayout(page);
      const signoNegativo = await regionValor.getAttribute("data-signo");
      const colorContrast = Math.min(layout.minContrast ?? 0, positivo.minContrast ?? 0, negativo.minContrast ?? 0);
      const signColorsOk = new Set([layout.valueColor, positivo.valueColor, negativo.valueColor]).size === 3 && signoPositivo === "positivo" && signoNegativo === "negativo";
      results.push({ colorContrast, signColorsOk, viewport: `${width}x${height}`, theme: colorScheme, themeApplied, layout, consoleErrors, pageErrors, failedRequests, screenshot: path.relative(projectRoot, screenshot) });
      await context.close();
    }
  }
  return results;
}

async function main() {
  await mkdir(evidenceRoot, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const functional = await runFunctionalAudit(browser);
    const limits = await runBoundaryAudit(browser);
    const visual = await runVisualAudit(browser);
    const report = { generatedAt: new Date().toISOString(), baseUrl, viewports, functional, limits, visual };
    const reportPath = path.join(evidenceRoot, "audit-results.json");
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    const visualFailures = visual.filter((item) => !item.themeApplied || item.layout.documentOverflow || item.layout.elementOverflows.length || !item.layout.valueInside || !item.layout.valueFits || !item.layout.actionButtonsUsable || !item.layout.themeInside || !item.layout.resetInside || !item.layout.scrollTopHidden || item.colorContrast < 4.5 || !item.signColorsOk || item.consoleErrors.length || item.pageErrors.length || item.failedRequests.length);
    const functionalFailures = functional.checks.filter((item) => item.status !== "APROBADO");
    const supplementaryFailures = functional.supplementary.filter((item) => item.status !== "APROBADO");
    const limitFailures = limits.filter((item) => item.status !== "APROBADO");
    console.log(JSON.stringify({ screenshots: visual.length, visualFailures: visualFailures.length, functionalChecks: functional.checks.length, expectedChecks: functional.expectedChecks, functionalFailures, supplementaryFailures, boundaryChecks: limits.length, boundaryFailures: limitFailures, browserErrors: functional.consoleErrors.length + functional.pageErrors.length + functional.failedRequests.length, report: path.relative(projectRoot, reportPath) }, null, 2));
    if (visualFailures.length) console.error(visualFailures.map((item) => ({ viewport: item.viewport, theme: item.theme, layout: item.layout, colorContrast: item.colorContrast, signColorsOk: item.signColorsOk })));
    if (visualFailures.length || functionalFailures.length || supplementaryFailures.length || limitFailures.length || functional.checks.length !== functional.expectedChecks || functional.consoleErrors.length || functional.pageErrors.length || functional.failedRequests.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });

