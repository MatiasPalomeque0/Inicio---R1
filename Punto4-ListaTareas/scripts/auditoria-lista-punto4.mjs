/**
 * Archivo: auditoria-lista-punto4.mjs.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto4-ListaTareas.
 * Propósito: Ejecuta una comprobación o tarea auxiliar reproducible del proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/* global Storage, DOMException */
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { chromium } from "../../.audit-playwright/node_modules/playwright/index.mjs";

const URL = process.env.R1_TABLERO_URL ?? "http://localhost:5204/";
const CLAVE = "r1-punto4-tablero-v1";
const ANTERIOR = "r1-punto4-tareas";
const results = [];
const errores = [];
const tarea = (id, titulo, extras = {}) => ({
  id, titulo, descripcion: "", prioridad: "media", estado: "pendiente", entrega: "",
  creadaEn: null, modificadaEn: null, ...extras,
});
const json = (tareas, version = 1) => JSON.stringify({ version, exportadoEn: "2026-12-09T15:00:00.000Z", tareas });

function vigilar(page) {
  page.on("pageerror", (error) => errores.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) errores.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errores.push(response.status() + " " + response.url());
  });
}

const boton = (page, name) => page.getByRole("button", { name, exact: true });
const campo = (page, name) => page.getByRole("dialog").getByLabel(name);
const foto = (page, name) => page.getByRole("article", { name, exact: true });
const estado = (page, name) => page.getByRole("combobox", { name: "Estado de " + name, exact: true });
const guardado = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{"tareas":[]}').tareas, CLAVE);
const activos = async (page) => await page.getByRole("region", { name: "Estadísticas generales" }).getByRole("definition").allTextContents();
const archivo = (page, texto) => page.locator('input[type="file"]').setInputFiles({
  name: "tareas.json", mimeType: "application/json", buffer: Buffer.from(texto, "utf8"),
});

async function registrar(page, titulo, datos = {}) {
  await boton(page, "Nueva tarea").click();
  await campo(page, "Título").fill(titulo);
  if (datos.descripcion) await campo(page, /Descripción/).fill(datos.descripcion);
  if (datos.prioridad) await campo(page, "Prioridad").selectOption(datos.prioridad);
  if (datos.entrega) await campo(page, /Fecha de entrega/).fill(datos.entrega);
  if (datos.estado) await campo(page, "Estado").selectOption(datos.estado);
  await boton(page, "Crear tarea").click();
  await page.waitForFunction(() => !document.querySelector("dialog[open]") || document.querySelector("dialog[open] [role=alert]"));
}

async function mover(page, nombre, destino) {
  await estado(page, nombre).selectOption(destino);
  await page.waitForFunction(({ clave, nombre, destino }) => JSON.parse(localStorage.getItem(clave)).tareas.some((tarea) => tarea.titulo === nombre && tarea.estado === destino), { clave: CLAVE, nombre, destino });
}

async function enNavegador(browser) {
  const contexto = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    timezoneId: "America/Los_Angeles",
    colorScheme: "light",
  });
  try {
    const page = await contexto.newPage();
    page.setDefaultTimeout(6500);
    vigilar(page);
    await page.clock.setFixedTime(new Date("2026-12-10T02:30:00.000Z"));
    await page.goto(URL, { waitUntil: "networkidle" });

    await boton(page, "Nueva tarea").click();
    assert(await campo(page, "Título").evaluate((el) => el === document.activeElement));
    assert.equal(await campo(page, "Prioridad").inputValue(), "media");
    assert.equal(await campo(page, "Estado").inputValue(), "pendiente");
    await boton(page, "Crear tarea").click();
    assert.match(await page.getByRole("dialog").getByRole("alert").textContent(), /Escribí un título/);
    await campo(page, "Título").fill("###");
    await boton(page, "Crear tarea").click();
    assert.match(await page.getByRole("dialog").getByRole("alert").textContent(), /letra o un número/);
    await campo(page, "Título").fill("A".repeat(101));
    await campo(page, /Descripción/).fill("x".repeat(501));
    await boton(page, "Crear tarea").click();
    assert.equal(await page.getByRole("dialog").getByRole("alert").count(), 2);
    await page.keyboard.press("Escape");
    await boton(page, "Descartar cambios").click();
    assert(await boton(page, "Nueva tarea").evaluate((el) => el === document.activeElement));
    assert.equal((await guardado(page)).length, 0);
    results.push("Formulario, validación de límites, Escape y foco inicial");

    await registrar(page, "Álgebra", { descripcion: "Árbol\nEjercicio 3", prioridad: "alta", entrega: "2026-12-08" });
    await registrar(page, "Hoy", { estado: "en-proceso", prioridad: "baja", entrega: "2026-12-09" });
    await registrar(page, "Proyecto", { entrega: "2026-12-11" });
    await registrar(page, "Terminada", { entrega: "2026-11-01", estado: "completada" });
    assert.deepEqual(await activos(page), ["2", "1", "1"]);
    const entregas = page.getByRole("region", { name: "Próximas entregas" });
    assert.deepEqual(await entregas.getByRole("button").allTextContents(), ["Álgebra", "Hoy", "Proyecto"]);
    assert.match(await entregas.textContent(), /Vencida.*Vence hoy.*Faltan 2 días/);
    assert.equal(await entregas.getByText("Terminada").count(), 0);
    assert(await foto(page, "Álgebra").getByText("Prioridad alta").isVisible());
    results.push("Altas, prioridades, estadísticas y fechas locales cerca del cambio de día UTC");

    await page.getByLabel("Buscar tareas").fill("ARBOL");
    assert.equal(await page.getByRole("article").count(), 1);
    await page.getByLabel("Filtrar por prioridad").selectOption("baja");
    assert(await page.getByText("Ninguna tarea coincide con la búsqueda.").isVisible());
    assert.deepEqual(await activos(page), ["2", "1", "1"]);
    await boton(page, "Localizar Proyecto").click();
    assert(await foto(page, "Proyecto").evaluate((el) => el === document.activeElement));
    await page.getByLabel("Filtrar por estado").selectOption("pendiente");
    assert.equal(await page.getByRole("article").count(), 2);
    await boton(page, "Limpiar filtros").click();

    await mover(page, "Proyecto", "en-proceso");
    assert(await page.getByRole("region", { name: /^En proceso/ }).getByRole("article", { name: "Proyecto" }).isVisible());
    await mover(page, "Proyecto", "completada");
    await boton(page, "Contraer").click();
    assert.equal(await foto(page, "Proyecto").count(), 0);
    await boton(page, "Expandir").click();
    assert(await foto(page, "Proyecto").isVisible());
    await mover(page, "Proyecto", "pendiente");
    assert.deepEqual(await activos(page), ["2", "1", "1"]);
    results.push("Filtros, estadísticas independientes, localización y tres estados");

    const inicial = (await guardado(page)).find((item) => item.titulo === "Proyecto");
    await boton(page, "Editar Proyecto").click();
    await campo(page, "Título").fill("Cambio descartado");
    await boton(page, "Cancelar").click();
    await boton(page, "Descartar cambios").click();
    assert(await foto(page, "Proyecto").isVisible());
    await boton(page, "Editar Proyecto").click();
    await campo(page, "Título").fill("Proyecto final");
    await campo(page, /Descripción/).fill("Revisión");
    await campo(page, "Prioridad").selectOption("alta");
    await campo(page, "Estado").selectOption("en-proceso");
    await campo(page, /Fecha de entrega/).fill("2026-12-12");
    await boton(page, "Guardar cambios").click();
    await foto(page, "Proyecto final").waitFor();
    assert.equal((await guardado(page)).find((item) => item.titulo === "Proyecto final").id, inicial.id);

    await registrar(page, "   ALGEBRA  ", { descripcion: " arbol   EJERCICIO 3 ", entrega: "2026-12-08" });
    assert.match(await page.getByRole("dialog").getByRole("alert").textContent(), /tarea activa/);
    await boton(page, "Cancelar").click();
    await boton(page, "Descartar cambios").click();
    await registrar(page, "ÁLGEBRA", { descripcion: "Árbol\nEjercicio 3", entrega: "2026-12-08", estado: "completada" });
    await estado(page, "ÁLGEBRA").selectOption("pendiente");
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").textContent(), /tarea activa/);
    assert.equal(await estado(page, "ÁLGEBRA").inputValue(), "completada");
    results.push("Edición, cancelación, duplicados y rechazo de reapertura duplicada");

    await boton(page, "Nueva tarea").click();
    await campo(page, "Título").fill("Solo una vez");
    await page.getByRole("form").evaluate((el) => { el.requestSubmit(); el.requestSubmit(); });
    await foto(page, "Solo una vez").waitFor();
    assert.equal((await guardado(page)).filter((t) => t.titulo === "Solo una vez").length, 1);
    await boton(page, "Eliminar Solo una vez").click();
    const modal = page.getByRole("dialog");
    assert.match(await modal.textContent(), /Solo una vez/);
    assert(await boton(page, "Cancelar").evaluate((el) => el === document.activeElement));
    await page.keyboard.press("Tab");
    assert(await boton(page, "Confirmar eliminación").evaluate((el) => el === document.activeElement));
    await page.mouse.click(2, 2);
    assert(await modal.isVisible());
    await page.keyboard.press("Escape");
    assert(await boton(page, "Eliminar Solo una vez").evaluate((el) => el === document.activeElement));
    await boton(page, "Eliminar Solo una vez").click();
    await boton(page, "Confirmar eliminación").click();
    await foto(page, "Solo una vez").waitFor({ state: "hidden" });
    assert.equal(await foto(page, "Solo una vez").count(), 0);
    assert(await page.getByRole("heading", { name: "Tablero" }).evaluate((el) => el === document.activeElement));
    results.push("Envíos rápidos, confirmación, teclado, clic fuera y devolución del foco");

    const anteriores = await guardado(page);
    await page.getByLabel("Buscar tareas").fill("Hoy");
    const descarga = page.waitForEvent("download");
    await boton(page, "Descargar").click();
    const descargaReal = await descarga;
    assert.equal(descargaReal.suggestedFilename(), "tareas.json");
    const exportadas = JSON.parse(await readFile(await descargaReal.path(), "utf8"));
    assert.equal(exportadas.version, 1);
    assert.deepEqual(exportadas.tareas, anteriores);
    await boton(page, "Limpiar filtros").click();
    await archivo(page, "{json");
    await page.getByRole("alert").filter({ hasText: "JSON válido" }).waitFor();
    await archivo(page, json([], 88));
    await page.getByRole("alert").filter({ hasText: "versión" }).waitFor();
    assert.deepEqual(await guardado(page), anteriores);

    const repetida = anteriores.find((t) => t.titulo === "Álgebra");
    await archivo(page, json([
      tarea(repetida.id, "Colisión"),
      { ...repetida, id: "otro-id" },
      tarea("z", "Importada"),
    ]));
    await page.getByRole("dialog").waitFor();
    assert.match(await page.getByRole("dialog").textContent(), /3 tareas detectadas.*2 y se omitirán 1/);
    await boton(page, "Combinar").click();
    await page.getByText("Importadas: 2. Omitidas: 1.", { exact: true }).waitFor();
    const combinadas = await guardado(page);
    assert.equal(combinadas.length, anteriores.length + 2);
    assert.equal(new Set(combinadas.map((item) => item.id)).size, combinadas.length);

    await archivo(page, json([tarea("nueva", "Reemplazo")]));
    await page.getByRole("dialog").waitFor();
    await boton(page, "Cancelar").click();
    assert.deepEqual(await guardado(page), combinadas);
    await archivo(page, json([tarea("nueva", "Reemplazo")]));
    await page.getByRole("dialog").waitFor();
    await boton(page, "Confirmar reemplazo").click();
    await foto(page, "Reemplazo").waitFor();
    assert.equal((await guardado(page))[0].titulo, "Reemplazo");
    const copia = await page.evaluate(() => {
      const key = Object.keys(localStorage).find((item) => item.startsWith("r1-punto4-respaldo-"));
      return JSON.parse(localStorage.getItem(key)).tareas;
    });
    assert.deepEqual(copia, combinadas);
    await page.reload({ waitUntil: "networkidle" });
    assert(await foto(page, "Reemplazo").isVisible());
    results.push("Exportación completa, importaciones inválidas, combinación, reemplazo, respaldo y recarga");

    await page.evaluate((key) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, value) {
        if (k === key || k.startsWith("r1-punto4-respaldo-")) throw new DOMException("Cuota", "QuotaExceededError");
        return original.call(this, k, value);
      };
    }, CLAVE);
    await registrar(page, "Sin espacio", { descripcion: "Un borrador" });
    assert.match(await page.getByRole("dialog").getByRole("alert").textContent(), /está lleno/);
    assert.equal(await campo(page, "Título").inputValue(), "Sin espacio");
    assert.equal((await guardado(page)).length, 1);
    await boton(page, "Cancelar").click();
    await boton(page, "Descartar cambios").click();
    await archivo(page, json([tarea("otra", "Sin respaldo")]));
    await page.getByRole("dialog").waitFor();
    await boton(page, "Confirmar reemplazo").click();
    assert.match(await page.getByRole("dialog").getByRole("alert").textContent(), /está lleno/);
    assert.equal((await guardado(page))[0].titulo, "Reemplazo");
    await page.keyboard.press("Escape");
    results.push("Errores de cuota con borrador y tareas originales intactos");
  } finally {
    await contexto.close();
  }
}

async function migracionYDiseno(browser) {
  const context = await browser.newContext({ viewport: { width: 320, height: 700 }, colorScheme: "light" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    vigilar(page);
    const texto = "L".repeat(115);
    const legacy = JSON.stringify([{ id: "original", texto, completada: true }, { id: "pendiente", texto: "Anterior", completada: false }]);
    await page.addInitScript(({ key, legacy }) => localStorage.setItem(key, legacy), { key: ANTERIOR, legacy });
    await page.goto(URL, { waitUntil: "networkidle" });
    assert.deepEqual(await activos(page), ["1", "0", "1"]);
    await registrar(page, "Diseño", { descripcion: "A".repeat(500), entrega: "1999-12-01" });
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), ANTERIOR), legacy);
    const migrada = (await guardado(page)).find((item) => item.id === "original");
    assert.equal(migrada.descripcion, texto);
    assert.equal(migrada.creadaEn, null);
    results.push("Migración de tareas anteriores sin sobrescribir su clave ni perder texto");

    const pantallas = [[320, 568], [390, 844], [768, 900], [1024, 768], [1440, 900]];
    for (const tema of ["light", "dark"]) {
      if (tema === "dark") await boton(page, "Cambiar a modo oscuro").click();
      for (const [width, height] of pantallas) {
        await page.setViewportSize({ width, height });
        assert.equal(await page.locator("html").getAttribute("data-theme"), tema);
        const dimensiones = await page.locator(".columnas-tareas").evaluate((el) => ({
          columnas: getComputedStyle(el).gridTemplateColumns.split(" ").length,
          desborde: document.documentElement.scrollWidth > innerWidth,
        }));
        assert.equal(dimensiones.columnas, width >= 896 ? 3 : 1);
        assert.equal(dimensiones.desborde, false);
        await boton(page, "Eliminar Diseño").click();
        const dialogo = page.getByRole("dialog");
        assert(await dialogo.evaluate((el) => el.getBoundingClientRect().width <= innerWidth));
        const colores = await boton(page, "Confirmar eliminación").evaluate((el) => {
          const css = getComputedStyle(el);
          return [css.backgroundColor, css.color].map((c) => c.match(/\d+/g).slice(0, 3).map(Number));
        });
        assert(colores[0][0] > colores[0][1] && colores[0][0] > colores[0][2]);
        const lum = (rgb) => rgb.map((n) => n / 255)
          .map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
          .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
        assert((lum(colores[1]) + 0.05) / (lum(colores[0]) + 0.05) >= 4.5);
        await page.keyboard.press("Escape");
      }
    }
    results.push("Cinco tamaños en ambos temas, textos largos y contraste del botón destructivo");
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ headless: true });
try {
  await enNavegador(browser);
  await migracionYDiseno(browser);
  assert.deepEqual(errores, []);
  console.log(JSON.stringify({ aprobadas: results, erroresDeNavegador: errores.length }, null, 2));
} catch (error) {
  console.error(error);
  console.error(JSON.stringify({ completadas: results, errores }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}


