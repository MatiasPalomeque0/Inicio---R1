/**
 * Archivo: regresion-r1.mjs.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto5-Formulario.
 * Propósito: Ejecuta una comprobación o tarea auxiliar reproducible del proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/* global document, window, console, process */
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { chromium } from "../../.audit-playwright/node_modules/playwright/index.mjs";

const proyectos = [
  [5201, "R1 - Hola Mundo"], [5202, "R1 - Tarjeta de presentación"],
  [5203, "R1 - Contador"], [5204, "R1 - Lista de tareas"], [5205, "R1 - Formulario"],
];
const browser = await chromium.launch();
const pruebas = [];
const errores = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function comprobar(puerto, nombre, probar, opciones = {}) {
  const contexto = await browser.newContext({ colorScheme: "light", ...opciones });
  try {
    const pagina = await contexto.newPage();
    pagina.setDefaultTimeout(6000);
    pagina.on("console", (evento) => {
      if (["error", "warning"].includes(evento.type())) errores.push({ puerto, error: evento.text() });
    });
    pagina.on("pageerror", (error) => errores.push({ puerto, error: error.message }));
    pagina.on("requestfailed", (request) => errores.push({ puerto, error: request.url() + " " + request.failure()?.errorText }));
    pagina.on("response", (respuesta) => {
      if (respuesta.status() >= 400) errores.push({ puerto, error: respuesta.status() + " " + respuesta.url() });
    });
    await pagina.goto("http://localhost:" + puerto + "/");
    await probar(pagina);
    pruebas.push({ puerto, nombre, resultado: "aprobado" });
  } catch (error) {
    pruebas.push({ puerto, nombre, resultado: "fallido", error: error.stack });
  } finally {
    await contexto.close();
  }
}

async function aplicarTema(page, tema) {
  if (tema === "dark") await button(page, "Cambiar a modo oscuro").click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), tema);
}

const pintar = (localizador, propiedad) => localizador.evaluate((elemento, atributo) =>
  window.getComputedStyle(elemento)[atributo], propiedad);

function esRojo(color) {
  const [r, g, b] = color.match(/\d+/g).map(Number);
  return r > g + 25 && r > b + 25;
}

try {
  for (const tema of ["light", "dark"]) {
    await comprobar(5201, "Cinco estilos verdes y regreso al primero · " + tema, async (page) => {
      await aplicarTema(page, tema);
      assert.equal(await page.getByRole("combobox").count(), 0);
      assert.equal(await page.getByRole("button").count(), 2);
      const estilos = ["Clásico", "Moderno", "Minimalista", "Retro", "Creativo", "Clásico"];
      for (const [indice, estilo] of estilos.entries()) {
        assert.match(await page.getByRole("status").innerText(), new RegExp(estilo + ".*" + (indice % 5 + 1) + " de 5", "s"));
        const fondo = await page.locator(".hola-mundo__tarjeta").evaluate((el) =>
          window.getComputedStyle(el).getPropertyValue("--tarjeta-fondo"));
        const verdes = fondo.match(/#[a-f0-9]{6}/gi);
        assert(verdes?.every((hex) => {
          const [r, g, b] = hex.slice(1).match(/../g).map((s) => parseInt(s, 16));
          return g > r && g > b;
        }));
        if (indice < 5) await button(page, "Cambiar estilo").click();
      }
    });

    await comprobar(5203, "Unidad fija, colores de signo, reinicio y tema · " + tema, async (page) => {
      await aplicarTema(page, tema);
      assert.equal(await page.locator("select").count(), 0);
      const valor = page.getByRole("status");
      const neutro = await pintar(valor, "color");
      const reset = button(page, "Reiniciar contador");
      assert(await reset.isDisabled());
      await button(page, "Incrementar contador").click();
      assert.equal(await valor.innerText(), "1");
      assert.equal(await valor.getAttribute("data-signo"), "positivo");
      const positivo = await pintar(valor, "color");
      const [r, g, b] = positivo.match(/\d+/g).map(Number);
      assert(g > r && g > b);
      await button(page, "Decrementar contador").click();
      assert.equal(await valor.innerText(), "0");
      assert.equal(await pintar(valor, "color"), neutro);
      await button(page, "Decrementar contador").click();
      assert.equal(await valor.innerText(), "-1");
      assert(esRojo(await pintar(valor, "color")));
      await reset.click();
      assert.equal(await valor.innerText(), "0");
      assert(await reset.isDisabled());
    });

    await comprobar(5202, "Guardar, editar, duplicado, avatar y eliminación roja · " + tema, async (page) => {
      await aplicarTema(page, tema);
      const campo = (nombre) => page.getByRole("textbox", { name: nombre, exact: true });
      const crear = button(page, "Crear tarjeta");
      await crear.click();
      await page.getByRole("alert").first().waitFor();
      await campo("Nombre").fill("Ana12");
      await campo("Apellido").fill("Prueba");
      await campo("Profesión").fill("Diseñadora 3D");
      await crear.click();
      assert.match(await page.locator("#error-nombre").innerText(), /números/);
      await campo("Nombre").fill("Ána");
      await campo("URL de imagen (opcional)").fill("http://ejemplo.test/a.png");
      await crear.click();
      assert.match(await page.locator("#error-imagen").innerText(), /HTTPS/);
      await campo("URL de imagen (opcional)").fill("");
      await crear.click();
      await page.getByRole("img", { name: "Avatar de Ána Prueba" }).waitFor();
      await page.reload();
      await page.getByRole("img", { name: "Avatar de Ána Prueba" }).waitFor();
      await campo("Nombre").fill("  ANA   ");
      await campo("Apellido").fill("pruéba");
      await campo("Profesión").fill("DISEÑADORA 3D");
      await crear.click();
      await page.getByText("Ya existe una tarjeta con estos datos", { exact: false }).waitFor();
      await button(page, "Editar Ána Prueba").click();
      await campo("Profesión").fill("Ingeniera");
      await button(page, "Guardar cambios").click();
      assert.match(await page.getByRole("article", { name: "Ána Prueba" }).innerText(), /Ingeniera/);
      await button(page, "Eliminar Ána Prueba").click();
      const confirmacion = button(page, "Confirmar eliminación");
      assert(esRojo(await pintar(confirmacion, "backgroundColor")));
      await page.keyboard.press("Escape");
      assert.equal(await page.getByRole("article", { name: "Ána Prueba" }).count(), 1);
      await button(page, "Eliminar Ána Prueba").click();
      await confirmacion.click();
      await page.getByRole("article", { name: "Ána Prueba" }).waitFor({ state: "hidden" });
      await page.reload();
      assert.equal(await page.getByRole("article", { name: "Ána Prueba" }).count(), 0);
    });

    await comprobar(5204, "Confirmación roja con filtros, cancelación y baja persistida · " + tema, async (page) => {
      await aplicarTema(page, tema);
      await button(page, "Nueva tarea").click();
      const dialogo = page.getByRole("dialog");
      await dialogo.getByLabel("Título").fill("Ensayo de R1");
      await dialogo.getByLabel("Prioridad").selectOption("alta");
      await button(page, "Crear tarea").click();
      await dialogo.waitFor({ state: "hidden" });
      await page.getByLabel("Filtrar por prioridad").selectOption("alta");
      const eliminar = button(page, "Eliminar Ensayo de R1");
      await eliminar.click();
      const confirmar = button(page, "Confirmar eliminación");
      assert(esRojo(await pintar(confirmar, "backgroundColor")));
      await page.keyboard.press("Escape");
      assert.equal(await page.getByRole("article", { name: "Ensayo de R1" }).count(), 1);
      await eliminar.click();
      await confirmar.click();
      await dialogo.waitFor({ state: "hidden" });
      await page.reload();
      assert.equal(await page.getByRole("article", { name: "Ensayo de R1" }).count(), 0);
    });
  }

  const referencias = new Map();
  for (const [puerto, titulo] of proyectos) {
    for (const tema of ["light", "dark"]) {
      for (const width of [320, 390, 1366]) {
        await comprobar(puerto, "Navbar, paleta y diseño común · " + tema + " · " + width + " px", async (page) => {
          await aplicarTema(page, tema);
          assert.equal(await page.locator("h1").innerText(), titulo);
          const m = await page.evaluate(() => {
            const nodo = (s) => document.querySelector(s);
            const medidas = (s) => {
              const r = nodo(s).getBoundingClientRect();
              return [r.left, r.top, r.width, r.height];
            };
            const estilo = (s, k) => window.getComputedStyle(nodo(s))[k];
            const navbar = ".r1-navbar";
            const logo = navbar + "__logo";
            const toggle = navbar + " .theme-toggle";
            return {
              documento: document.documentElement.scrollWidth,
              firma: {
                componentes: [medidas(navbar + "__inner"), medidas(logo), medidas(toggle)],
                fondo: estilo("body", "backgroundColor"),
                navbar: estilo(navbar, "backgroundColor"),
                divisor: estilo(navbar, "borderBottomColor"),
                grosor: estilo(navbar, "borderBottomWidth"),
                tinta: estilo(navbar, "color"),
                logo: estilo(logo, "color"),
                tipografia: estilo("body", "fontFamily"),
                simbolo: nodo(logo).innerHTML,
                texto: nodo(navbar + "__brand").textContent.trim(),
                favicon: nodo("link[rel=icon]").getAttribute("href"),
              },
            };
          });
          const clave = tema + width;
          assert.equal(m.firma.texto, "R1");
          assert.equal(m.firma.grosor, "1px");
          assert.equal(m.firma.favicon, "/r1.svg");
          assert.equal(m.firma.fondo, tema === "dark" ? "rgb(21, 35, 27)" : "rgb(237, 245, 237)");
          assert(m.documento <= width);
          if (!referencias.has(clave)) referencias.set(clave, m.firma);
          else assert.deepEqual(m.firma, referencias.get(clave));
        }, { viewport: { width, height: 850 } });
      }
    }
  }

  const informe = { pruebas, errores };
  if (process.env.R1_REGRESION_REPORTE) {
    await writeFile(process.env.R1_REGRESION_REPORTE, JSON.stringify(informe, null, 2), "utf8");
  }
  for (const [puerto] of proyectos) {
    const delPuerto = pruebas.filter((prueba) => prueba.puerto === puerto);
    console.log(JSON.stringify({ puerto, ejecutadas: delPuerto.length, fallidas: delPuerto.filter((prueba) => prueba.error).length }));
  }
  for (const prueba of pruebas.filter((prueba) => prueba.error)) console.error(prueba.puerto, prueba.nombre, prueba.error);
  if (errores.length) console.error(errores);
  if (pruebas.some((prueba) => prueba.error) || errores.length) process.exitCode = 1;
} finally {
  await browser.close();
}

