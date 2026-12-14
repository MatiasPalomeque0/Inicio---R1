import { chromium } from "../.audit-playwright/node_modules/playwright/index.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:5174/";
const storageKey = "r1-punto2-tarjetas";
const evidenceRoot = path.join(root, "evidencias", "abml-punto2");
const viewports = [[320, 568], [360, 640], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1440]];
const checks = [];
const robustness = [];
const pngBuffer = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

async function verify(number, name, callback) {
  try {
    await callback();
    checks.push({ number, name, status: "APROBADO" });
  } catch (error) {
    checks.push({ number, name, status: "FALLIDO", error: error.message });
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function createContext(browser, width = 1366, height = 768, colorScheme = "light") {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate((key) => {
    localStorage.removeItem(key);
    localStorage.removeItem("r1-punto2-theme");
  }, storageKey);
  await page.reload({ waitUntil: "networkidle" });
  return { context, page };
}

async function fillCard(page, datos, image = "/perfil-matias.png") {
  await page.getByLabel("Nombre", { exact: true }).fill(datos.nombre);
  await page.getByLabel("Apellido", { exact: true }).fill(datos.apellido);
  await page.getByLabel("Profesión", { exact: true }).fill(datos.profesion);
  await page.getByLabel("URL de imagen segura", { exact: true }).fill(image);
  await page.getByRole("button", { name: "Crear tarjeta" }).click();
  await page.getByRole("heading", { name: `${datos.nombre} ${datos.apellido}` }).last().waitFor();
}

async function resetForm(page) {
  await page.getByRole("button", { name: "Crear tarjeta" }).click();
}

async function noOverflow(page) {
  return page.evaluate(() => ({
    document: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) <= window.innerWidth,
    elements: [...document.querySelectorAll("*")].every((element) => element.scrollWidth <= element.clientWidth + 1),
  }));
}

async function createImageDataUrl(page, width, height, color) {
  return page.evaluate(({ imageWidth, imageHeight, imageColor }) => {
    const canvas = document.createElement("canvas");
    canvas.width = imageWidth;
    canvas.height = imageHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo crear el contexto de prueba de imagen");
    context.fillStyle = imageColor;
    context.fillRect(0, 0, imageWidth, imageHeight);
    return canvas.toDataURL("image/png");
  }, { imageWidth: width, imageHeight: height, imageColor: color });
}

async function run() {
  await mkdir(evidenceRoot, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await createContext(browser);

  try {
    await verify(1, "Crear tarjeta con los cuatro datos", async () => {
      await fillCard(page, { nombre: "Ana", apellido: "Gómez", profesion: "Diseñadora" });
      assert(await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1, "La tarjeta no fue creada");
    });
    await verify(2, "Alta visible inmediatamente", async () => assert(await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1, "El alta no apareció en el listado"));
    await verify(3, "Crear segunda tarjeta sin perder la primera", async () => {
      await fillCard(page, { nombre: "Bruno", apellido: "Paz", profesion: "Analista" });
      assert(await page.getByRole("heading", { name: "Ana Gómez" }).count() === 1 && await page.getByRole("heading", { name: "Bruno Paz" }).count() === 1, "No permanecen ambas tarjetas");
    });
    await verify(4, "Rechazar campos vacíos", async () => {
      await resetForm(page);
      assert(await page.getByRole("alert").count() === 4, "No se mostraron los cuatro errores obligatorios");
    });
    await verify(5, "Rechazar valores compuestos solo por espacios", async () => {
      for (const label of ["Nombre", "Apellido", "Profesión", "URL de imagen segura"]) await page.getByLabel(label, { exact: true }).fill("   ");
      await page.getByRole("button", { name: "Crear tarjeta" }).click();
      assert(await page.getByRole("alert").count() === 4, "Se aceptaron espacios como datos válidos");
    });
    await verify(6, "Aceptar imágenes válidas y rechazar imágenes inválidas", async () => {
      await page.getByLabel("Seleccionar imagen local").setInputFiles({ name: "nota.txt", mimeType: "text/plain", buffer: Buffer.from("no es una imagen") });
      assert((await page.getByRole("status").allTextContents()).some((texto) => /PNG|JPG|WEBP|GIF/i.test(texto)), "No se rechazó el archivo inválido");
      await page.getByLabel("Nombre", { exact: true }).fill("Clara");
      await page.getByLabel("Apellido", { exact: true }).fill("Ríos");
      await page.getByLabel("Profesión", { exact: true }).fill("Programadora");
      await page.getByLabel("URL de imagen segura", { exact: true }).fill("javascript:alert(1)");
      await page.getByRole("button", { name: "Crear tarjeta" }).click();
      assert(await page.getByRole("alert").count() === 1, "Se aceptó una URL insegura");
      await page.getByLabel("URL de imagen segura", { exact: true }).fill("/perfil-matias.png");
      await page.getByRole("button", { name: "Crear tarjeta" }).click();
      assert(await page.getByRole("heading", { name: "Clara Ríos" }).count() === 1, "No se aceptó una imagen válida");
    });

    await verify(7, "Visualizar todas las tarjetas creadas", async () => assert(await page.locator("article.tarjeta").count() === 4, "La cantidad de tarjetas no coincide"));
    await verify(8, "Cada tarjeta muestra datos e imagen", async () => {
      assert(await page.locator("article.tarjeta").evaluateAll((cards) => cards.every((card) => card.querySelector("img") || card.querySelector("[role='img']"))), "Hay tarjetas sin imagen");
      assert((await page.getByText("Diseñadora").count()) === 1 && (await page.getByText("Analista").count()) === 1, "Faltan datos visibles");
    });
    await verify(9, "Cada tarjeta tiene Editar y Eliminar", async () => assert(await page.locator("article.tarjeta").evaluateAll((cards) => cards.every((card) => card.querySelector("button[aria-label^='Editar']") && card.querySelector("button[aria-label^='Eliminar']"))), "Faltan acciones en una tarjeta"));
    await verify(10, "No hay tarjetas duplicadas accidentalmente", async () => {
      const nombres = await page.locator("article.tarjeta h2").allTextContents();
      assert(new Set(nombres).size === nombres.length, "Aparecieron nombres duplicados");
    });
    await verify(11, "Las imágenes conservan proporciones", async () => assert((await page.locator("img.tarjeta__imagen").evaluateAll((images) => images.every((image) => image.naturalWidth > 0 && Math.abs(image.getBoundingClientRect().width / image.getBoundingClientRect().height - 1) < .05))), "Una imagen no carga o se deforma"));

    await verify(12, "Editar abre el formulario correcto", async () => { await page.getByRole("button", { name: "Editar Ana Gómez" }).click(); assert(await page.getByRole("heading", { name: "Editar tarjeta" }).count() === 1, "No se abrió el formulario de edición"); });
    await verify(13, "Edición muestra los datos actuales", async () => assert(await page.getByLabel("Nombre", { exact: true }).inputValue() === "Ana" && await page.getByLabel("Apellido", { exact: true }).inputValue() === "Gómez" && await page.getByLabel("Profesión", { exact: true }).inputValue() === "Diseñadora", "Los datos actuales no fueron cargados"));
    await verify(14, "Modificar nombre", async () => { await page.getByLabel("Nombre", { exact: true }).fill("Ana Actualizada"); await page.getByRole("button", { name: "Guardar cambios" }).click(); assert(await page.getByRole("heading", { name: "Ana Actualizada Gómez" }).count() === 1, "El nombre no se actualizó"); });
    await verify(15, "Modificar profesión", async () => { await page.getByRole("button", { name: "Editar Ana Actualizada Gómez" }).click(); await page.getByLabel("Profesión", { exact: true }).fill("Diseñadora UX"); await page.getByRole("button", { name: "Guardar cambios" }).click(); assert(await page.getByText("Diseñadora UX").count() === 1, "La profesión no se actualizó"); });
    await verify(16, "Modificar imagen", async () => { await page.getByRole("button", { name: "Editar Ana Actualizada Gómez" }).click(); const dataUrl = `data:image/png;base64,${pngBuffer.toString("base64")}`; await page.getByLabel("URL de imagen segura", { exact: true }).fill(dataUrl); await page.getByRole("button", { name: "Guardar cambios" }).click(); assert(await page.getByRole("img", { name: "Foto de Ana Actualizada Gómez" }).getAttribute("src") === dataUrl, "La imagen no se actualizó"); });
    await verify(17, "Cancelar edición conserva datos originales", async () => { await page.getByRole("button", { name: "Editar Ana Actualizada Gómez" }).click(); await page.getByLabel("Nombre", { exact: true }).fill("Cambio descartado"); await page.getByRole("button", { name: "Cancelar" }).click(); assert(await page.getByRole("heading", { name: "Ana Actualizada Gómez" }).count() === 1 && await page.getByRole("heading", { name: "Cambio descartado Gómez" }).count() === 0, "Cancelar alteró los datos"); });
    await verify(18, "Editar una tarjeta no altera las demás", async () => assert(await page.getByRole("heading", { name: "Bruno Paz" }).count() === 1 && await page.getByText("Analista").count() === 1, "Se alteró otra tarjeta"));

    await verify(19, "Eliminar solicita confirmación", async () => { await page.getByRole("button", { name: "Eliminar Bruno Paz" }).click(); assert(await page.getByRole("dialog").count() === 1, "No apareció la confirmación"); });
    await verify(20, "Cancelar eliminación conserva la tarjeta", async () => { await page.getByRole("button", { name: "Cancelar" }).click(); assert(await page.getByRole("heading", { name: "Bruno Paz" }).count() === 1, "La tarjeta desapareció al cancelar"); });
    await verify(21, "Confirmar elimina solo la tarjeta elegida", async () => { await page.getByRole("button", { name: "Eliminar Bruno Paz" }).click(); await page.getByRole("button", { name: "Confirmar eliminación" }).click(); assert(await page.getByRole("heading", { name: "Bruno Paz" }).count() === 0, "La tarjeta seleccionada no se eliminó"); });
    await verify(22, "Las demás tarjetas permanecen", async () => assert(await page.getByRole("heading", { name: "Ana Actualizada Gómez" }).count() === 1 && await page.getByRole("heading", { name: "Clara Ríos" }).count() === 1, "Se eliminaron tarjetas no seleccionadas"));
    await verify(23, "Eliminar todas muestra estado vacío", async () => { for (const nombre of ["Ana Actualizada Gómez", "Clara Ríos", "Matías Palomeque"]) { await page.getByRole("button", { name: `Eliminar ${nombre}` }).click(); await page.getByRole("button", { name: "Confirmar eliminación" }).click(); } assert(await page.getByText(/no hay tarjetas/i).count() === 1, "No apareció el estado vacío"); });

    await page.reload({ waitUntil: "networkidle" });
    await verify(24, "Persistir dos altas después de recargar", async () => { await fillCard(page, { nombre: "Persistida", apellido: "Uno", profesion: "Tester" }); await fillCard(page, { nombre: "Persistida", apellido: "Dos", profesion: "Tester" }); await page.reload({ waitUntil: "networkidle" }); assert(await page.getByRole("heading", { name: "Persistida Uno" }).count() === 1 && await page.getByRole("heading", { name: "Persistida Dos" }).count() === 1, "Las altas no persistieron"); });
    await verify(25, "Persistir una modificación después de recargar", async () => { await page.getByRole("button", { name: "Editar Persistida Uno" }).click(); await page.getByLabel("Profesión", { exact: true }).fill("Tester senior"); await page.getByRole("button", { name: "Guardar cambios" }).click(); await page.reload({ waitUntil: "networkidle" }); assert(await page.getByText("Tester senior").count() === 1, "La modificación no persistió"); });
    await verify(26, "Persistir una baja después de recargar", async () => { await page.getByRole("button", { name: "Eliminar Persistida Dos" }).click(); await page.getByRole("button", { name: "Confirmar eliminación" }).click(); await page.reload({ waitUntil: "networkidle" }); assert(await page.getByRole("heading", { name: "Persistida Dos" }).count() === 0 && await page.getByRole("heading", { name: "Persistida Uno" }).count() === 1, "La baja reapareció o eliminó otra tarjeta"); });
    await verify(27, "Persistir una imagen local después de recargar", async () => { const datos = { nombre: "Archivo", apellido: "Local", profesion: "Tester" }; await page.getByLabel("Nombre", { exact: true }).fill(datos.nombre); await page.getByLabel("Apellido", { exact: true }).fill(datos.apellido); await page.getByLabel("Profesión", { exact: true }).fill(datos.profesion); await page.getByLabel("Seleccionar imagen local", { exact: true }).setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: pngBuffer }); await page.getByText(/imagen local lista/i).waitFor(); await page.getByRole("button", { name: "Crear tarjeta" }).click(); await page.reload({ waitUntil: "networkidle" }); const image = page.getByRole("img", { name: "Foto de Archivo Local" }); assert(await image.getAttribute("src").then((src) => src?.startsWith("data:image/png;base64,")), "La imagen local no persistió"); assert(await image.evaluate((element) => element.complete && element.naturalWidth > 0), "La imagen local persistida no carga"); });

    await verify(28, "Diseño correcto en escritorio", async () => { const overflow = await noOverflow(page); assert(overflow.document && overflow.elements, "Hay overflow en escritorio"); });
    await verify(29, "Listado responsive sin overflow móvil", async () => { await page.setViewportSize({ width: 320, height: 568 }); const overflow = await noOverflow(page); assert(overflow.document && overflow.elements, "Hay overflow en móvil"); });
    await verify(30, "Formulario usable en móvil", async () => { assert(await page.getByLabel("Nombre", { exact: true }).isVisible() && await page.getByLabel("Seleccionar imagen local", { exact: true }).isVisible() && await page.getByRole("button", { name: "Crear tarjeta" }).isVisible(), "El formulario no es usable en móvil"); });
    await verify(31, "Botón de tema visible y funcional", async () => { await page.getByRole("button", { name: /Cambiar a modo/ }).click(); assert(await page.locator("html").getAttribute("data-theme") === "dark", "El tema no cambió"); });
    await verify(32, "Preferencia de tema persistente", async () => { await page.reload({ waitUntil: "networkidle" }); assert(await page.locator("html").getAttribute("data-theme") === "dark", "El tema no persistió"); });
    await verify(33, "Volver arriba aparece y funciona", async () => { await page.setViewportSize({ width: 390, height: 844 }); await page.emulateMedia({ reducedMotion: "reduce" }); await page.mouse.wheel(0, 700); await page.waitForTimeout(200); assert(await page.evaluate(() => window.scrollY > 250), "La página no pudo desplazarse"); assert(await page.locator(".scroll-to-top").getAttribute("aria-hidden") === "false", "El botón no apareció"); await page.locator(".scroll-to-top").click(); await page.waitForTimeout(100); assert(await page.evaluate(() => window.scrollY) === 0, "No volvió arriba"); });
    await verify(34, "Controles flotantes no se superponen con acciones", async () => { const floaters = await page.locator(".theme-toggle, .scroll-to-top").evaluateAll((elements) => elements.map((element) => { const box = element.getBoundingClientRect(); return { x: box.x, y: box.y, right: box.right, bottom: box.bottom, width: box.width, height: box.height }; })); const inside = await page.evaluate((boxes) => boxes.every((box) => box.width > 0 && box.height > 0 && box.x >= 0 && box.right <= window.innerWidth && box.y >= 0 && box.bottom <= window.innerHeight), floaters); assert(inside, "Un control flotante salió del viewport"); assert(!(floaters[0].x < floaters[1].right && floaters[0].right > floaters[1].x && floaters[0].y < floaters[1].bottom && floaters[0].bottom > floaters[1].y), "Los controles flotantes se superponen"); });

    async function robust(name, callback) { try { await callback(); robustness.push({ name, status: "APROBADO" }); } catch (error) { robustness.push({ name, status: "FALLIDO", error: error.message }); } }
    await robust("Nombres largos y caracteres especiales", async () => { await page.getByLabel("Nombre", { exact: true }).fill("Álvaro" + "A".repeat(180)); await page.getByLabel("Apellido", { exact: true }).fill("Ñandú & Paz"); await page.getByLabel("Profesión", { exact: true }).fill("Desarrollador" ); await page.getByLabel("URL de imagen segura", { exact: true }).fill("/perfil-matias.png"); await page.getByRole("button", { name: "Crear tarjeta" }).click(); const overflow = await noOverflow(page); assert(overflow.document && overflow.elements, "Los textos largos producen overflow"); });
    await robust("Imagen segura que no carga", async () => { await page.getByLabel("Nombre", { exact: true }).fill("Imagen"); await page.getByLabel("Apellido", { exact: true }).fill("Rota"); await page.getByLabel("Profesión", { exact: true }).fill("Prueba"); await page.getByLabel("URL de imagen segura", { exact: true }).fill("data:image/png;base64,aW52YWxpZA=="); await page.getByRole("button", { name: "Crear tarjeta" }).click(); await page.getByText("Imagen no disponible").waitFor(); });
    await robust("Datos corruptos en localStorage", async () => { await page.evaluate((key) => localStorage.setItem(key, "{corrupto"), storageKey); await page.reload({ waitUntil: "networkidle" }); assert(await page.getByRole("heading", { name: "Matías Palomeque" }).count() === 1 && await page.getByRole("alert").count() === 1, "No se recuperó el estado inicial"); });
    await robust("Identificadores únicos y doble confirmación", async () => { const datos = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "[]"), storageKey); assert(new Set(datos.map((tarjeta) => tarjeta.id)).size === datos.length, "Hay IDs duplicados"); await page.getByRole("button", { name: "Eliminar Matías Palomeque" }).click(); await page.getByRole("button", { name: "Confirmar eliminación" }).click(); assert(await page.getByRole("dialog").count() === 0, "El diálogo permaneció abierto"); });
  } finally {
    await context.close();
  }

  const visual = [];
  for (const [width, height] of viewports) {
    for (const colorScheme of ["light", "dark"]) {
      const visualContext = await browser.newContext({ viewport: { width, height }, colorScheme });
      const visualPage = await visualContext.newPage();
      const consoleErrors = [];
      const failedRequests = [];
      visualPage.on("pageerror", (error) => consoleErrors.push(error.message));
      visualPage.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
      visualPage.on("requestfailed", (request) => failedRequests.push(request.url()));
      await visualPage.goto(baseUrl, { waitUntil: "networkidle" });
      for (const datos of [
        { nombre: "Ana", apellido: "Paz", profesion: "Diseñadora" },
        { nombre: "Matías", apellido: "Palomeque", profesion: "Estudiante" },
        { nombre: "José", apellido: "Hernández", profesion: "Analista" },
        { nombre: "María Fernanda", apellido: "Rodríguez", profesion: "Programadora" },
        { nombre: "NombreExcepcionalmenteLargo", apellido: "ApellidoExcepcionalmenteLargo", profesion: "Profesión extensa" },
      ]) await fillCard(visualPage, datos);
      const imageCases = [
        [{ nombre: "Imagen", apellido: "Horizontal", profesion: "Formato ancho" }, 320, 120, "#7c3aed"],
        [{ nombre: "Imagen", apellido: "Vertical", profesion: "Formato alto" }, 120, 320, "#0f766e"],
        [{ nombre: "Imagen", apellido: "Cuadrada", profesion: "Formato cuadrado" }, 220, 220, "#be123c"],
      ];
      for (const [datos, imageWidth, imageHeight, imageColor] of imageCases) {
        const imageSource = await createImageDataUrl(visualPage, imageWidth, imageHeight, imageColor);
        await fillCard(visualPage, datos, imageSource);
      }
      const overflow = await noOverflow(visualPage);
      const cardLayout = await visualPage.evaluate(() => [...document.querySelectorAll("article.tarjeta")].map((card) => {
        const title = card.querySelector("h2");
        const image = card.querySelector("img.tarjeta__imagen");
        const titleStyle = title ? getComputedStyle(title) : null;
        const imageStyle = image ? getComputedStyle(image) : null;
        const titleBox = title?.getBoundingClientRect();
        const imageBox = image?.getBoundingClientRect();
        const buttonsInside = [...card.querySelectorAll("button")].every((button) => {
          const buttonBox = button.getBoundingClientRect();
          const cardBox = card.getBoundingClientRect();
          return buttonBox.left >= cardBox.left && buttonBox.right <= cardBox.right && buttonBox.top >= cardBox.top && buttonBox.bottom <= cardBox.bottom;
        });
        return {
          titleNotClipped: Boolean(title && title.scrollHeight <= title.clientHeight + 3 && title.scrollWidth <= title.clientWidth + 1),
          naturalWordWrapping: titleStyle?.wordBreak === "normal",
          imageProportioned: Boolean(image && image.complete && image.naturalWidth > 0 && imageBox && Math.abs(imageBox.width / imageBox.height - 1) < .05),
          imageUsesContain: imageStyle?.objectFit === "contain",
          buttonsInside,
          titleSize: titleBox?.height ?? 0,
        };
      }));
      const imageShapes = await visualPage.locator("img.tarjeta__imagen").evaluateAll((images) => ({
        horizontal: images.some((image) => image.naturalWidth > image.naturalHeight),
        vertical: images.some((image) => image.naturalHeight > image.naturalWidth),
        square: images.some((image) => image.naturalWidth === image.naturalHeight),
      }));
      const floating = await visualPage.locator(".theme-toggle").boundingBox();
      const interactiveCount = await visualPage.locator("button, input").count();
      let keyboardStops = 0;
      for (let index = 0; index < interactiveCount + 1; index += 1) {
        await visualPage.keyboard.press("Tab");
        if (await visualPage.evaluate(() => document.activeElement !== document.body)) keyboardStops += 1;
      }
      const keyboardNavigable = interactiveCount > 0 && keyboardStops > 0;
      const screenshot = path.join(evidenceRoot, `${width}x${height}-${colorScheme}.png`);
      await visualPage.screenshot({ path: screenshot, fullPage: true });
      visual.push({ width, height, colorScheme, overflow, cardLayout, imageShapes, floatingVisible: Boolean(floating && floating.width > 0 && floating.height > 0), keyboardNavigable, consoleErrors, failedRequests, screenshot: path.relative(root, screenshot) });
      await visualContext.close();
    }
  }
  await browser.close();

  const report = { generatedAt: new Date().toISOString(), baseUrl, checks, robustness, visual };
  await writeFile(path.join(evidenceRoot, "audit-results.json"), JSON.stringify(report, null, 2));
  const failed = [...checks, ...robustness].filter((check) => check.status === "FALLIDO");
  const visualFailures = visual.filter((item) => !item.overflow.document || !item.overflow.elements || !item.keyboardNavigable || !item.floatingVisible || !item.imageShapes.horizontal || !item.imageShapes.vertical || !item.imageShapes.square || item.consoleErrors.length > 0 || item.failedRequests.length > 0 || item.cardLayout.some((card) => !card.titleNotClipped || !card.naturalWordWrapping || !card.imageProportioned || !card.imageUsesContain || !card.buttonsInside));
  console.log(JSON.stringify({ checks: checks.length, approved: checks.filter((check) => check.status === "APROBADO").length, failed: failed.length, failedChecks: failed, robustness: robustness.length, visual: visual.length, visualFailures: visualFailures.length, browserErrors: visual.reduce((total, item) => total + item.consoleErrors.length + item.failedRequests.length, 0), report: path.relative(root, path.join(evidenceRoot, "audit-results.json")) }, null, 2));
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
