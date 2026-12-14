/**
 * Archivo: auditoria-formulario-punto5.mjs.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto5-Formulario.
 * Propósito: Ejecuta una comprobación o tarea auxiliar reproducible del proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/* global document, window, localStorage, Storage, DOMException, ClipboardEvent, DataTransfer, console, process */
import assert from "node:assert/strict";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "../../.audit-playwright/node_modules/playwright/index.mjs";

const url = process.env.R1_FORMULARIO_URL ?? "http://localhost:5205/";
const browser = await chromium.launch();
const checks = [];
const errores = [];
const diseno = [];
const campo = (page) => page.getByRole("textbox", { name: "Nombre" });
const boton = (page, name) => page.getByRole("button", { name, exact: true });
const saludo = (page) => page.getByRole("status");
const enviar = (page) => boton(page, "Saludar").click();
const reiniciar = (page) => boton(page, "Reiniciar").click();

function observar(page) {
  page.setDefaultTimeout(6000);
  page.on("console", (mensaje) => {
    if (["warning", "error"].includes(mensaje.type())) errores.push(mensaje.text());
  });
  page.on("pageerror", (error) => errores.push(error.message));
  page.on("requestfailed", (peticion) => errores.push(peticion.url() + " " + peticion.failure()?.errorText));
  page.on("response", (respuesta) => {
    if (respuesta.status() >= 400) errores.push(respuesta.url() + " " + respuesta.status());
  });
}

async function registrar(nombre, probar) {
  try {
    await probar();
    checks.push({ nombre, resultado: "aprobado" });
  } catch (error) {
    checks.push({ nombre, resultado: "fallido", error: error.stack });
  }
}

async function aislado(probar, opciones = {}) {
  const contexto = await browser.newContext({
    colorScheme: "light", timezoneId: "America/Argentina/Buenos_Aires", ...opciones,
  });
  try {
    const page = await contexto.newPage();
    observar(page);
    await page.clock.setFixedTime(new Date("2026-12-09T12:00:00Z"));
    await page.goto(url);
    await probar(page);
  } finally {
    await contexto.close();
  }
}

async function afirmacionSaludo(page, esperado) {
  assert.equal((await saludo(page).innerText()).trim(), esperado);
}

async function pruebaDiseno(page) {
  return page.evaluate(() => {
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
    const ancho = window.innerWidth;
    const selectores = ["h1", ".r1-navbar .theme-toggle", ".formulario", "#nombre",
      ".formulario__saludar", ".formulario__acciones button:last-child", ".formulario__mensaje", "#nombre-error"];
    const cabe = selectores.every((selector) => {
      const caja = rect(selector);
      return caja.left >= -0.5 && caja.right <= ancho + 0.5;
    });
    const principal = rect(".formulario__saludar");
    const reiniciar = rect(".formulario__acciones button:last-child");
    const superpuestos = principal.right > reiniciar.left + 0.5 && principal.bottom > reiniciar.top + 0.5;
    const luminancia = (cadena) => cadena.match(/[\d.]+/g).slice(0, 3).map(Number)
      .map((valor) => valor / 255)
      .map((valor) => valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4)
      .reduce((suma, valor, indice) => suma + valor * [0.2126, 0.7152, 0.0722][indice], 0);
    function contraste(selector, pseudo) {
      const elemento = document.querySelector(selector);
      const tinta = luminancia(window.getComputedStyle(elemento, pseudo).color);
      let superficie = elemento;
      while (window.getComputedStyle(superficie).backgroundColor === "rgba(0, 0, 0, 0)") superficie = superficie.parentElement;
      const fondo = luminancia(window.getComputedStyle(superficie).backgroundColor);
      return (Math.max(tinta, fondo) + 0.05) / (Math.min(tinta, fondo) + 0.05);
    }
    const mensaje = document.querySelector(".formulario__mensaje span");
    return {
      ancho, cabe, superpuestos, documento: document.documentElement.scrollWidth,
      texto: mensaje.scrollWidth <= mensaje.clientWidth + 1,
      contraste: Math.min(contraste("h1"), contraste("#nombre", "::placeholder"), contraste("label"),
        contraste(".formulario__saludar"), contraste(".formulario__acciones button:last-child"),
        contraste(".formulario__mensaje span"), contraste("#nombre-error")),
    };
  });
}

try {
  await registrar("Inicio vacío, controles exactos, foco con Tab y Shift+Tab, Enter y Espacio", () => aislado(async (page) => {
    assert.equal(await page.locator("h1").textContent(), "R1 - Formulario");
    assert.equal(await campo(page).getAttribute("placeholder"), "Ingresá tu nombre");
    assert.equal(await page.getByRole("alert").count(), 0);
    await afirmacionSaludo(page, "");
    await page.keyboard.press("Tab");
    assert((await page.locator(":focus").getAttribute("class")).includes("theme-toggle"));
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").getAttribute("id"), "nombre");
    assert.notEqual(await campo(page).evaluate((elemento) => window.getComputedStyle(elemento).outlineStyle), "none");
    await page.keyboard.type("Ana");
    await page.keyboard.press("Enter");
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    assert.equal(await page.locator(":focus").innerText(), "Saludar");
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").innerText(), "Reiniciar");
    await page.keyboard.press("Space");
    assert.equal(await page.locator(":focus").getAttribute("id"), "nombre");
    await afirmacionSaludo(page, "");
  }));

  const entradas = [
    ["vacío", "", /Ingresá tu nombre/],
    ["espacios", "  ", /Ingresá tu nombre/],
    ["tabulación", "Ana\tMaría", /caracteres no permitidos/],
    ["invisible", "Ana\u200b", /caracteres no permitidos/],
    ["números latinos", "Ana123", /no puede contener números/],
    ["números Unicode", "Ana٢", /no puede contener números/],
    ["solo números", "123456", /no puede contener números/],
    ["símbolos", "@Ana!!!", /caracteres no permitidos/],
    ["emoji", "Ana 😂", /caracteres no permitidos/],
    ["separadores repetidos", "Ana--María", /caracteres no permitidos/],
    ["51 caracteres", "Á".repeat(51), /50 caracteres/],
    ["HTML", "<img src=x onerror=alert(1)>", /nombre no puede contener números|caracteres no permitidos/],
    ["JavaScript como texto", "alert('Ana')", /caracteres no permitidos/],
  ];
  await aislado(async (page) => {
    for (const [etiqueta, texto, esperado] of entradas) {
      await registrar("Rechaza " + etiqueta + " y conserva la entrada", async () => {
        await reiniciar(page);
        await campo(page).fill(texto);
        assert.equal(await page.getByRole("alert").count(), 0);
        await enviar(page);
        assert.match(await page.getByRole("alert").innerText(), esperado);
        assert.equal(await campo(page).getAttribute("aria-describedby"), "nombre-error");
        assert.equal(await campo(page).getAttribute("aria-invalid"), "true");
        assert.equal(await campo(page).inputValue(), texto);
        await afirmacionSaludo(page, "");
      });
    }
    assert.equal(await page.locator(".formulario img, .formulario script").count(), 0);
  });

  await registrar("Pegado con controles y pegado masivo simulado con 3000 caracteres", () => aislado(async (page) => {
    await campo(page).fill("Borrador");
    const aceptado = await campo(page).evaluate((elemento) => {
      const portapapeles = new DataTransfer();
      portapapeles.setData("text/plain", "Ana\nMaría\t");
      return elemento.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: portapapeles }));
    });
    assert.equal(aceptado, false);
    assert.equal(await campo(page).inputValue(), "Borrador");
    assert.match(await page.getByRole("alert").innerText(), /caracteres no permitidos/);
    await campo(page).press("Control+a");
    await page.keyboard.insertText("á".repeat(3000));
    await enviar(page);
    assert.equal((await campo(page).inputValue()).length, 3000);
    assert.match(await page.getByRole("alert").innerText(), /50 caracteres/);
    await afirmacionSaludo(page, "");
  }));

  await registrar("Acepta compuestos, Unicode, tildes, guiones, apóstrofes y longitud 50", () => aislado(async (page) => {
    for (const [texto, limpio] of [
      ["  María   José  ", "María José"], ["Juan Pablo", "Juan Pablo"], ["Müller", "Müller"],
      ["Ana-María", "Ana-María"], ["O'Connor", "O'Connor"], ["O’Connor", "O’Connor"],
      ["张伟", "张伟"], ["София", "София"], ["Jose\u0301 Luis", "José Luis"],
      ["ñ".repeat(50), "ñ".repeat(50)],
    ]) {
      await campo(page).fill(texto);
      await enviar(page);
      await afirmacionSaludo(page, "¡Buenos días, " + limpio + "!");
      assert.equal(await page.getByRole("alert").count(), 0);
    }
  }));

  await registrar("Dos temas, reenvío, saludo anterior, borrador, errores y reinicio completo", () => aislado(async (page) => {
    await reiniciar(page);
    await campo(page).fill("Ana");
    await boton(page, "Cambiar a modo oscuro").click();
    assert.equal(await campo(page).inputValue(), "Ana");
    await enviar(page);
    await boton(page, "Saludar").dblclick();
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
    assert.equal(await saludo(page).count(), 1);
    await boton(page, "Cambiar a modo claro").click();
    await campo(page).fill("María");
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
    await campo(page).fill("María!");
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
    assert.equal(await campo(page).inputValue(), "María!");
    await campo(page).fill("María");
    assert.equal(await page.getByRole("alert").count(), 0);
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenos días, María!");
    await campo(page).fill("1234");
    await enviar(page);
    await reiniciar(page);
    await afirmacionSaludo(page, "");
    assert.equal(await campo(page).inputValue(), "");
    assert.equal(await page.getByRole("alert").count(), 0);
    assert.equal(await page.locator(":focus").getAttribute("id"), "nombre");
    await campo(page).fill("O’Connor");
    await reiniciar(page);
    assert.equal(await campo(page).inputValue(), "");
  }));

  const limites = [
    ["00:00", "Buenas noches"], ["05:59", "Buenas noches"], ["06:00", "Buenos días"], ["11:59", "Buenos días"],
    ["12:00", "Buenas tardes"], ["19:59", "Buenas tardes"], ["20:00", "Buenas noches"], ["23:59", "Buenas noches"],
  ];
  await aislado(async (page) => {
    await campo(page).fill("Matías");
    const rutas = new Map();
    for (const [hora, mensaje] of limites) {
      await registrar("Límite local " + hora, async () => {
        await page.clock.setFixedTime(new Date("2026-12-09T" + hora + ":00-03:00"));
        await enviar(page);
        await afirmacionSaludo(page, "¡" + mensaje + ", Matías!");
        const icono = await saludo(page).locator("svg").getAttribute("aria-hidden");
        assert.equal(icono, "true");
        rutas.set(mensaje, await saludo(page).locator("svg path").getAttribute("d"));
        assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
      });
    }
    await registrar("Tres iconos distintos, ocultos para lectores de pantalla", async () => {
      assert.equal(new Set(rutas.values()).size, 3);
    });
  });

  await registrar("Cambio de hora y de día sin recarga, con el tema elegido intacto", () => aislado(async (page) => {
    await boton(page, "Cambiar a modo oscuro").click();
    await campo(page).fill("Ana");
    await page.clock.setFixedTime(new Date("2026-12-09T19:59:00-03:00"));
    await enviar(page);
    await page.clock.setFixedTime(new Date("2026-12-09T20:00:00-03:00"));
    await afirmacionSaludo(page, "¡Buenas tardes, Ana!");
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenas noches, Ana!");
    await page.clock.setFixedTime(new Date("2026-12-10T00:00:00-03:00"));
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenas noches, Ana!");
    await page.clock.setFixedTime(new Date("2026-12-10T06:00:00-03:00"));
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  }));

  for (const [timezoneId, esperado] of [["America/Argentina/Buenos_Aires", "Buenas tardes"], ["America/Los_Angeles", "Buenos días"], ["Asia/Tokyo", "Buenas noches"]]) {
    await registrar("Mismo instante UTC en " + timezoneId, () => aislado(async (page) => {
      await page.clock.setFixedTime(new Date("2026-12-09T15:00:00Z"));
      await campo(page).fill("Ana");
      await enviar(page);
      await afirmacionSaludo(page, "¡" + esperado + ", Ana!");
    }, { timezoneId }));
  }

  for (const width of [320, 360, 390, 768, 1024, 1366, 1920]) {
    for (const tema of ["light", "dark"]) {
      await registrar("Diseño y contraste " + width + " px " + tema, () => aislado(async (page) => {
        if (tema === "dark") await boton(page, "Cambiar a modo oscuro").click();
        await page.emulateMedia({ reducedMotion: "reduce" });
        await campo(page).fill("Á".repeat(50));
        await enviar(page);
        await campo(page).fill("Á".repeat(51));
        await enviar(page);
        const medida = await pruebaDiseno(page);
        diseno.push({ tema, ...medida });
        assert(medida.cabe && medida.texto && !medida.superpuestos && medida.documento <= width);
        assert(medida.contraste >= 4.5);
      }, { viewport: { width, height: width <= 390 ? 568 : 900 } }));
    }
  }

  await registrar("Recarga, cierre y reapertura conservan solo el tema", async () => {
    const temporal = await realpath(tmpdir());
    const perfil = await mkdtemp(path.join(temporal, "R1-Punto5-Perfil-"));
    let contexto;
    try {
      contexto = await chromium.launchPersistentContext(perfil, { colorScheme: "light" });
      const page = contexto.pages()[0];
      observar(page);
      await page.goto(url);
      await boton(page, "Cambiar a modo oscuro").click();
      await campo(page).fill("Prueba");
      await enviar(page);
      assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), [["r1-punto5-theme", "dark"]]);
      await page.reload();
      assert.equal(await campo(page).inputValue(), "");
      await afirmacionSaludo(page, "");
      assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
      await contexto.close();
      contexto = await chromium.launchPersistentContext(perfil, { colorScheme: "light" });
      const nueva = contexto.pages()[0];
      observar(nueva);
      await nueva.goto(url);
      assert.deepEqual(await nueva.evaluate(() => Object.entries(localStorage)), [["r1-punto5-theme", "dark"]]);
      assert.equal(await nueva.locator("html").getAttribute("data-theme"), "dark");
      assert.equal(await campo(nueva).inputValue(), "");
      await afirmacionSaludo(nueva, "");
    } finally {
      await contexto?.close();
      const verificado = await realpath(perfil);
      if (path.dirname(verificado) === temporal && path.basename(verificado).startsWith("R1-Punto5-Perfil-")) {
        await rm(verificado, { recursive: true, force: true, maxRetries: 3 });
      }
    }
  });

  await registrar("El formulario y el tema funcionan sin acceso a localStorage", () => aislado(async (page) => {
    await page.addInitScript(() => {
      for (const metodo of ["getItem", "setItem"]) {
        Storage.prototype[metodo] = () => { throw new DOMException("Bloqueado", "SecurityError"); };
      }
    });
    await page.reload();
    await boton(page, "Cambiar a modo oscuro").click();
    await campo(page).fill("Ana");
    await enviar(page);
    await afirmacionSaludo(page, "¡Buenos días, Ana!");
  }));

  const informe = { url, checks, diseno, errores };
  if (process.env.R1_FORMULARIO_REPORTE) await writeFile(process.env.R1_FORMULARIO_REPORTE, JSON.stringify(informe, null, 2), "utf8");
  for (const prueba of checks) {
    console.log(prueba.resultado + " " + prueba.nombre);
    if (prueba.error) console.error(prueba.error);
  }
  if (errores.length) console.error(errores);
  console.log(JSON.stringify({ ejecutadas: checks.length, fallidas: checks.filter((prueba) => prueba.error).length, errores: errores.length }));
  if (checks.some((prueba) => prueba.error) || errores.length) process.exitCode = 1;
} finally {
  await browser.close();
}

