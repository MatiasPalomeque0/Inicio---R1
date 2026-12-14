/**
 * Archivo: auditoria-exhaustiva-punto4.mjs.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto4-ListaTareas.
 * Propósito: Ejecuta una comprobación o tarea auxiliar reproducible del proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/* global Storage, DOMException, window, sessionStorage */
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { chromium } from "../../.audit-playwright/node_modules/playwright/index.mjs";

const base = process.env.R1_TABLERO_URL ?? "http://localhost:5204/";
const clave = "r1-punto4-tablero-v1";
const antigua = "r1-punto4-tareas";
const casos = [];
const tiempos = [];
const errores = [];
const estados = ["pendiente", "en-proceso", "completada"];
const prioridades = ["baja", "media", "alta"];
const tarea = (id, titulo, otros = {}) => ({
  id, titulo, descripcion: "", prioridad: "media", estado: "pendiente", entrega: "",
  creadaEn: "2026-12-01T00:00:00.000Z", modificadaEn: "2026-12-01T00:00:00.000Z", ...otros,
});
const exportar = (tareas) => JSON.stringify({ version: 1, exportadoEn: "2026-12-09T12:00:00.000Z", tareas });
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const dlg = (p) => p.getByRole("dialog");
const campo = (p, name) => dlg(p).getByLabel(name);
const card = (p, name) => p.getByRole("article", { name, exact: true });
const estadoDe = (p, name) => p.getByRole("combobox", { name: "Estado de " + name, exact: true });
const snapshot = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{"tareas":[]}').tareas, clave);
const semilla = (p, tareas) => p.evaluate(({ k, tareas }) => localStorage.setItem(k, JSON.stringify({ version: 1, tareas })), { k: clave, tareas });
const archivo = (p, texto) => p.locator('input[type="file"]').setInputFiles({
  name: "tareas.json", mimeType: "application/json", buffer: Buffer.from(texto),
});
const browser = await chromium.launch({ headless: true });

function vigilar(p) {
  p.setDefaultTimeout(7000);
  p.on("pageerror", (error) => errores.push(error.message));
  p.on("console", (m) => { if (["error", "warning"].includes(m.type())) errores.push(m.text()); });
  p.on("response", (response) => { if (response.status() >= 400) errores.push(response.status() + " " + response.url()); });
}
async function caso(nombre, fn) {
  try { await fn(); casos.push({ nombre, resultado: "aprobado" }); }
  catch (error) { casos.push({ nombre, resultado: "fallido", error: error.stack }); }
  console.log(casos.at(-1).resultado + " " + nombre);
}
async function aislado(fn, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, ...options });
  try {
    const page = await context.newPage();
    vigilar(page);
    await page.goto(base, { waitUntil: "networkidle" });
    await fn(page, context);
  } finally { await context.close(); }
}
async function formulario(p, datos) {
  await btn(p, "Nueva tarea").click();
  await campo(p, "Título").fill(datos.titulo);
  if (datos.descripcion !== undefined) await campo(p, /Descripción/).fill(datos.descripcion);
  if (datos.prioridad) await campo(p, "Prioridad").selectOption(datos.prioridad);
  if (datos.estado) await campo(p, "Estado").selectOption(datos.estado);
  if (datos.entrega) await campo(p, /Fecha de entrega/).fill(datos.entrega);
}
async function crear(p, datos) {
  await formulario(p, datos);
  await campo(p, "Título").press("Enter");
  await dlg(p).waitFor({ state: "hidden" });
}
async function mover(p, name, destino) {
  await estadoDe(p, name).selectOption(destino);
  await p.waitForFunction(({ clave, name, destino }) =>
    JSON.parse(localStorage.getItem(clave)).tareas.some((t) => t.titulo === name && t.estado === destino),
    { clave, name, destino });
}
async function eliminar(p, name) {
  await btn(p, "Eliminar " + name).click();
  assert.match(await dlg(p).innerText(), /Se eliminará/);
  await btn(p, "Confirmar eliminación").click();
  await dlg(p).waitFor({state:"hidden"});
}
async function descargar(p, duplicadosHistoricos = false) {
  const evento = p.waitForEvent("download");
  await btn(p, "Descargar").click();
  const archivo = await evento;
  assert.equal(archivo.suggestedFilename(), "tareas.json");
  const datos = JSON.parse(await readFile(await archivo.path(), "utf8"));
  const campos = ["version", "exportadoEn", "tareas"];
  if (duplicadosHistoricos) campos.push("duplicadosHistoricos");
  assert.deepEqual(Object.keys(datos), campos);
  if (duplicadosHistoricos) assert.equal(datos.duplicadosHistoricos, true);
  assert.equal(datos.version, 1);
  return datos;
}
async function importar(p, texto, accion = "Combinar") {
  await archivo(p, texto);
  await dlg(p).waitFor();
  await btn(p, accion).click();
  await dlg(p).waitFor({state:"hidden"});
}
async function invariantes(p, esperado) {
  const tareas = await snapshot(p);
  assert.equal(new Set(tareas.map((t) => t.id)).size, tareas.length);
  const definiciones = p.getByRole("region", { name: "Estadísticas generales" }).getByRole("definition");
  const esperados = estados.map((est) => String(tareas.filter((t) => t.estado === est).length));
  await p.waitForFunction((valores) =>
    JSON.stringify([...document.querySelectorAll(".estadistica dd")].map((el) => el.textContent)) === JSON.stringify(valores), esperados);
  assert.deepEqual(await definiciones.allTextContents(), esperados);
  assert.equal(esperados.map(Number).reduce((a, b) => a + b, 0), tareas.length);
  if (esperado !== undefined) assert.equal(tareas.length, esperado);
}

try {
  await caso("Creación, pegado masivo, teclado, descarte, Unicode y contenido literal", () => aislado(async (p) => {
    await formulario(p, { titulo: "" });
    await btn(p, "Crear tarea").click();
    assert.match(await dlg(p).getByRole("alert").textContent(), /Escribí un título/);
    for (const [texto, error] of [["   ", /Escribí/], ["\t", /invisibles|control/], ["Plan\u200b", /invisibles/], ["!!!", /letra/], ["a".repeat(4000), /100/]]) {
      await campo(p, "Título").fill(texto);
      await campo(p, "Título").press("Enter");
      assert.match(await dlg(p).getByRole("alert").textContent(), error);
    }
    await p.keyboard.press("Escape");
    assert(await btn(p, "Seguir editando").evaluate((el) => el === document.activeElement));
    await btn(p, "Seguir editando").press("Space");
    assert.equal((await campo(p, "Título").inputValue()).length, 4000);
    await p.keyboard.press("Escape");
    await btn(p, "Descartar cambios").press("Enter");
    await btn(p, "Nueva tarea").press("Space");
    assert.equal(await campo(p, "Título").inputValue(), "");
    await campo(p, "Título").fill("Á".repeat(100));
    await campo(p, /Descripción/).fill("d".repeat(500));
    await p.getByRole("form").evaluate((form) => { form.requestSubmit(); form.requestSubmit(); form.requestSubmit(); });
    await dlg(p).waitFor({state:"hidden"});
    await crear(p, { titulo: "東京 👩‍💻 <b>Ejercicio 4</b>", descripcion: "Una\n<em>Dos</em>\n<script>void 0</script>" });
    const literal = card(p, "東京 👩‍💻 <b>Ejercicio 4</b>");
    const contenido = await literal.locator(".tarjeta-tarea-descripcion").textContent();
    assert.match(contenido, /<script>void 0<\/script>/);
    assert.equal(await literal.locator("script,em,b").count(), 0);
    await invariantes(p, 2);
  }));

  await caso("Seis transiciones, filtros combinados, completadas contraídas y edición sin cambios", () => aislado(async (p) => {
    await crear(p, { titulo: "Plan", descripcion: "Diseño Ñandú", prioridad: "alta" });
    for (const destino of ["en-proceso", "pendiente", "completada", "en-proceso", "completada", "pendiente"]) {
      await mover(p, "Plan", destino);
      await invariantes(p, 1);
      assert.equal(await card(p, "Plan").count(), 1);
    }
    const previo = (await snapshot(p))[0];
    await btn(p, "Editar Plan").click();
    await btn(p, "Guardar cambios").click();
    await dlg(p).waitFor({state:"hidden"});
    assert.deepEqual((await snapshot(p))[0], previo);
    await p.getByLabel("Buscar tareas").fill("  nandu ");
    await p.getByLabel("Filtrar por prioridad").selectOption("alta");
    await p.getByLabel("Filtrar por estado").selectOption("pendiente");
    await mover(p, "Plan", "en-proceso");
    await p.getByText(/filtros activos ocultan/).waitFor();
    await crear(p, { titulo: "Oculta" });
    await p.getByText("Tarea creada. Los filtros activos ocultan esta tarea.").waitFor();
    await btn(p, "Limpiar filtros").click();
    await btn(p, "Contraer").click();
    await mover(p, "Plan", "completada");
    await btn(p, "Expandir").waitFor();
    assert.equal(await card(p, "Plan").count(), 0);
    await btn(p, "Expandir").click();
    await btn(p, "Editar Plan").click();
    await campo(p, /Descripción/).fill("");
    await btn(p, "Guardar cambios").click();
    await dlg(p).waitFor({state:"hidden"});
    const editada = (await snapshot(p)).find((t) => t.titulo === "Plan");
    assert.equal(editada.id, previo.id);
    assert.equal(editada.creadaEn, previo.creadaEn);
    assert.equal(editada.descripcion, "");
    await eliminar(p, "Plan");
    await eliminar(p, "Oculta");
    await invariantes(p, 0);
  }));

  for (const [zona, instante] of [
    ["America/Argentina/Buenos_Aires", "2026-12-10T02:59:58.000Z"],
    ["America/Los_Angeles", "2026-12-10T07:59:58.000Z"],
  ]) {
    await caso("Medianoche abierta y fechas de entrega en " + zona, () => aislado(async (p) => {
      await p.clock.install({ time: new Date(new Date(instante).getTime() - 1000) });
      await p.clock.pauseAt(new Date(instante));
      await semilla(p, [
        tarea("1", "Ayer", { entrega: "2026-12-08" }),
        tarea("2", "Hoy", { entrega: "2026-12-09", estado: "en-proceso" }),
        tarea("3", "Mañana", { entrega: "2026-12-10" }),
        tarea("4", "Semana", { entrega: "2026-12-16" }),
        tarea("5", "Otra hoy", { entrega: "2026-12-09" }),
        tarea("6", "Terminada", { entrega: "2026-12-08", estado: "completada" }),
        tarea("7", "Sin fecha"),
      ]);
      await p.reload();
      const entregas = p.getByRole("region", { name: "Próximas entregas" });
      assert.deepEqual(await entregas.getByRole("button").allTextContents(), ["Ayer", "Hoy", "Otra hoy", "Mañana", "Semana"]);
      assert.match(await entregas.getByRole("listitem").filter({hasText:"Mañana"}).textContent(), /Falta 1 día/);
      await p.clock.runFor(3500);
      assert.match(await entregas.getByRole("listitem").filter({hasText:"Mañana"}).textContent(), /Vence hoy/);
      assert.match(await entregas.getByRole("listitem").filter({hasText:"Otra hoy"}).textContent(), /Vencida/);
      await mover(p, "Ayer", "completada");
      assert.equal(await entregas.getByRole("button", {name:"Localizar Ayer"}).count(), 0);
      await mover(p, "Ayer", "pendiente");
      await btn(p, "Editar Ayer").click();
      await campo(p, /Fecha de entrega/).fill("2026-12-12");
      await btn(p, "Guardar cambios").click();
      await dlg(p).waitFor({state:"hidden"});
      assert.match(await entregas.getByRole("listitem").filter({hasText:"Ayer"}).textContent(), /Faltan 2 días/);
    }, { timezoneId: zona }));
  }

  await caso("Dos pestañas, altas simultáneas, edición independiente y rechazo de borradores vencidos", () => aislado(async (a, context) => {
    const b = await context.newPage();
    vigilar(b);
    await b.goto(base);
    assert(await a.evaluate(() => Boolean(document.defaultView.navigator.locks)));
    await Promise.all([formulario(a, {titulo:"Desde A"}), formulario(b, {titulo:"Desde B"})]);
    await Promise.all([btn(a,"Crear tarea").click(),btn(b,"Crear tarea").click()]);
    await Promise.all([dlg(a).waitFor({state:"hidden"}),dlg(b).waitFor({state:"hidden"})]);
    await Promise.all([invariantes(a,2),invariantes(b,2)]);
    assert.deepEqual((await snapshot(a)).map((t) => t.titulo).sort(), ["Desde A", "Desde B"]);
    await Promise.all([btn(a,"Editar Desde A").click(),btn(b,"Editar Desde A").click()]);
    await campo(a,"Título").fill("Editada en A");
    await campo(b,"Título").fill("Borrador de B");
    await btn(a,"Guardar cambios").click();
    await dlg(a).waitFor({state:"hidden"});
    await btn(b,"Guardar cambios").click();
    await dlg(b).getByRole("alert").filter({hasText:"otra pestaña"}).waitFor();
    assert.equal(await campo(b,"Título").inputValue(),"Borrador de B");
    await pCerrarBorrador(b);
    await btn(b,"Editar Desde B").click();
    await campo(b,"Título").fill("Editada en B");
    await btn(b,"Guardar cambios").click();
    await dlg(b).waitFor({state:"hidden"});
    await card(a, "Editada en B").waitFor();
    await btn(b,"Editar Editada en A").click();
    await eliminar(a,"Editada en A");
    await campo(b,"Título").fill("Intento reabrir");
    await btn(b,"Guardar cambios").click();
    await dlg(b).getByRole("alert").filter({hasText:"ya no está disponible"}).waitFor();
    assert.deepEqual((await snapshot(a)).map((t) => t.titulo),["Editada en B"]);
  }));

  await caso("Exportación vacía y filtrada, ida y vuelta, reemplazo vacío y recuperación del respaldo", () => aislado(async (p) => {
    assert.deepEqual((await descargar(p)).tareas, []);
    const original = [
      tarea("a", "Lógica Ñ", {descripcion:"Línea 1\nLínea 2", entrega:"2020-01-01"}),
      tarea("b", "Procesar", {estado:"en-proceso"}),
      tarea("c", "Lista", {estado:"completada"}),
    ];
    await semilla(p, original);
    await p.reload();
    await btn(p, "Contraer").click();
    await p.getByLabel("Buscar tareas").fill("LÓGICA");
    const copia = await descargar(p);
    assert.deepEqual(copia.tareas, original);
    assert.deepEqual((await descargar(p)).tareas, original);
    await importar(p, exportar([]), "Confirmar reemplazo");
    await invariantes(p, 0);
    const respaldo = await p.evaluate(() => {
      const llave = Object.keys(localStorage).find((k) => k.startsWith("r1-punto4-respaldo-"));
      return localStorage.getItem(llave);
    });
    assert.deepEqual(JSON.parse(respaldo).tareas, original);
    await importar(p, respaldo);
    assert.deepEqual(await snapshot(p), original);
    await eliminar(p,"Lógica Ñ");
    assert.equal((await snapshot(p)).length,2);
    await importar(p, JSON.stringify(copia), "Confirmar reemplazo");
    assert.deepEqual(await snapshot(p),original);
    await p.reload();
    await invariantes(p, 3);
  }));

  await caso("Un respaldo local restaura los duplicados históricos exactos; un archivo distinto no los introduce", () => aislado(async (p) => {
    await p.evaluate((key) => localStorage.setItem(key, JSON.stringify([
      { id: "legado-a", texto: "Igual", completada: false },
      { id: "legado-b", texto: "Igual", completada: false },
    ])), antigua);
    await p.reload();
    await p.getByText("2 tareas en total", { exact: true }).waitFor();
    const original = (await descargar(p, true)).tareas;
    await importar(p, exportar([]), "Confirmar reemplazo");
    await invariantes(p, 0);
    await archivo(p, exportar(original.map((t, i) => i ? { ...t, id: "externa" } : t)));
    assert(await btn(p, "Confirmar reemplazo").isDisabled());
    await p.keyboard.press("Escape");
    const respaldo = await p.evaluate(() => {
      const clave = Object.keys(localStorage).find((key) => key.startsWith("r1-punto4-respaldo-"));
      return localStorage.getItem(clave);
    });
    await importar(p, respaldo, "Confirmar reemplazo");
    assert.deepEqual(await snapshot(p), original);
    await p.reload();
    await invariantes(p, 2);
  }));

  await caso("Colisiones, reimportación idéntica, duplicados y descarte de archivos en el navegador", () => aislado(async (p) => {
    await crear(p,{titulo:"Original"});
    const [existente]=await snapshot(p);
    const archivoValido=exportar([
      tarea(existente.id, "Completada importada", {estado:"completada"}),
      tarea("dup", " ORIGINAL "),
      tarea("activa", "Nueva"),
    ]);
    await importar(p,archivoValido);
    assert.deepEqual((await snapshot(p)).map((t)=>t.titulo),["Original","Completada importada","Nueva"]);
    await importar(p,archivoValido);
    assert.equal((await snapshot(p)).length,3);
    await p.getByText("Importadas: 0. Omitidas: 3.").waitFor();
    await archivo(p,exportar([tarea("c","Cancelada")]));
    await dlg(p).waitFor();
    await p.keyboard.press("Escape");
    assert.equal((await snapshot(p)).length,3);
    await archivo(p,exportar([tarea("v","Válida"),tarea("i","Inválida",{entrega:"2026-04-31"})]));
    await p.getByRole("alert").filter({hasText:"tarea 2"}).waitFor();
    assert.equal((await snapshot(p)).length,3);
  }));

  await caso("Lectura bloqueada, escritura fallida, restauración del servicio y falla de reemplazo", () => aislado(async (p) => {
    await p.addInitScript(() => {
      const get = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) {
        if (sessionStorage["bloquearLectura"] === "1") throw new DOMException("Lectura no disponible","SecurityError");
        return get.call(this,key);
      };
    });
    await semilla(p,[tarea("a","Guardada")]);
    await p.evaluate(()=>{sessionStorage.setItem("bloquearLectura","1");});
    await p.reload();
    await p.getByRole("alert").filter({hasText:"suspendido"}).waitFor();
    assert(await p.getByRole("heading",{level:1}).isVisible());
    await btn(p,"Cambiar a modo oscuro").click();
    assert.equal(await p.locator("html").getAttribute("data-theme"),"dark");
    await p.evaluate(()=>sessionStorage.removeItem("bloquearLectura"));
    await p.reload();
    await p.evaluate((k)=>{
      const set=Storage.prototype.setItem;
      Object.assign(window,{escrituraOriginal:set});
      Storage.prototype.setItem=function(key,value){
        if(key===k) throw new DOMException("Cuota","QuotaExceededError");
        return set.call(this,key,value);
      };
    },clave);
    await btn(p,"Editar Guardada").click();
    await campo(p,"Título").fill("Cambio");
    await btn(p,"Guardar cambios").click();
    await dlg(p).getByRole("alert").filter({hasText:"está lleno"}).waitFor();
    assert.equal(await campo(p,"Título").inputValue(),"Cambio");
    assert.equal((await snapshot(p))[0].titulo,"Guardada");
    await pCerrarBorrador(p);
    await btn(p,"Eliminar Guardada").click();
    await btn(p,"Confirmar eliminación").click();
    await dlg(p).getByRole("alert").filter({hasText:"está lleno"}).waitFor();
    await p.keyboard.press("Escape");
    await archivo(p,exportar([tarea("b","Reemplazo")]));
    await btn(p,"Confirmar reemplazo").click();
    await dlg(p).getByRole("alert").filter({hasText:"está lleno"}).waitFor();
    assert.equal((await snapshot(p))[0].titulo,"Guardada");
    assert(await p.evaluate(()=>Object.keys(localStorage).some((k)=>k.startsWith("r1-punto4-respaldo-"))));
    await p.keyboard.press("Escape");
    await p.evaluate(()=>{Storage.prototype.setItem=window.escrituraOriginal;});
    await eliminar(p,"Guardada");
    await invariantes(p,0);
  }));

  await caso("Cambiar de tema dentro de creación, edición e importación sin perder estado", () => aislado(async (p) => {
    await p.getByLabel("Buscar tareas").fill("activa");
    await formulario(p,{titulo:"Activa",descripcion:"Borrador"});
    await dlg(p).getByRole("button",{name:"Cambiar a modo oscuro"}).click();
    assert.equal(await campo(p,"Título").inputValue(),"Activa");
    await btn(p,"Crear tarea").click();
    await dlg(p).waitFor({state:"hidden"});
    await btn(p,"Editar Activa").click();
    await campo(p,/Descripción/).fill("Edición");
    await dlg(p).getByRole("button",{name:"Cambiar a modo claro"}).click();
    assert.equal(await campo(p,/Descripción/).inputValue(),"Edición");
    await btn(p,"Guardar cambios").click();
    await dlg(p).waitFor({state:"hidden"});
    await archivo(p,exportar([tarea("n","Activa importada")]));
    await dlg(p).getByRole("button",{name:"Cambiar a modo oscuro"}).click();
    assert.match(await dlg(p).textContent(),/1 tarea detectada/);
    await btn(p,"Combinar").click();
    await dlg(p).waitFor({state:"hidden"});
    assert.equal(await p.getByLabel("Buscar tareas").inputValue(),"activa");
    assert.equal(await p.locator("html").getAttribute("data-theme"),"dark");
    await invariantes(p,2);
  }));

  await caso("Flujo móvil con teclado y ciclo de importación y eliminación", () => aislado(async (p) => {
    await p.emulateMedia({reducedMotion:"reduce"});
    await btn(p,"Nueva tarea").focus();
    await p.keyboard.press("Space");
    assert(await campo(p,"Título").evaluate((el)=>el===document.activeElement));
    await p.keyboard.insertText("Flujo móvil");
    await p.keyboard.press("Enter");
    await dlg(p).waitFor({state:"hidden"});
    await btn(p,"Editar Flujo móvil").focus();
    await p.keyboard.press("Enter");
    await campo(p,"Título").fill("Móvil editada");
    await p.keyboard.press("Enter");
    await dlg(p).waitFor({state:"hidden"});
    await estadoDe(p,"Móvil editada").focus();
    await p.keyboard.press("ArrowDown");
    await p.waitForFunction((k)=>JSON.parse(localStorage.getItem(k)).tareas[0].estado==="en-proceso",clave);
    const respaldo=await descargar(p);
    await eliminar(p,"Móvil editada");
    await importar(p,JSON.stringify(respaldo));
    assert.deepEqual(await snapshot(p),respaldo.tareas);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
    await btn(p,"Eliminar Móvil editada").focus();
    await p.keyboard.press("Space");
    await p.keyboard.press("Tab");
    assert(await btn(p,"Confirmar eliminación").evaluate((el)=>el===document.activeElement));
    await p.keyboard.press("Space");
    await dlg(p).waitFor({state:"hidden"});
    await invariantes(p,0);
  }, { viewport:{width:320,height:568}, hasTouch:true, isMobile:true }));

  await caso("Siete anchos, dos temas, zoom emulado y modales desplazables", () => aislado(async (p) => {
    await semilla(p,[tarea("larga","A".repeat(100),{descripcion:"Q".repeat(500),entrega:"2020-01-01"})]);
    await p.reload();
    for(const tema of ["light","dark"]){
      if(tema==="dark") await btn(p,"Cambiar a modo oscuro").click();
      for(const ancho of [320,360,390,768,1024,1366,1920]){
        await p.setViewportSize({width:ancho,height:780});
        await revisarAncho(p);
      }
      for(const zoom of [1.25,1.5,2]){
        await p.setViewportSize({width:1366,height:850});
        await p.evaluate((escala)=>{document.documentElement.style.zoom=String(escala);},zoom);
        await revisarAncho(p);
        await p.evaluate(()=>document.documentElement.style.removeProperty("zoom"));
      }
    }
  }));

  await caso("Mismo perfil persistente después de cerrar y volver a abrir Chromium", async () => {
    const raiz = await realpath(tmpdir());
    const dir = await mkdtemp(path.join(raiz, "R1-Punto4-auditoria-"));
    try {
      let contexto = await chromium.launchPersistentContext(dir,{headless:true});
      try {
        const p = await contexto.newPage();
        vigilar(p);
        await p.goto(base);
        await crear(p,{titulo:"Conservar al cerrar",descripcion:"Perfil aislado"});
        await mover(p,"Conservar al cerrar","en-proceso");
      } finally { await contexto.close(); }
      contexto = await chromium.launchPersistentContext(dir,{headless:true});
      try {
        const p = await contexto.newPage();
        vigilar(p);
        await p.goto(base);
        await card(p,"Conservar al cerrar").waitFor();
        assert.equal((await snapshot(p))[0].estado,"en-proceso");
        assert.equal((await snapshot(p))[0].descripcion,"Perfil aislado");
      } finally { await contexto.close(); }
    } finally {
      const verificado=await realpath(dir);
      assert.equal(path.dirname(verificado).toLowerCase(),raiz.toLowerCase());
      assert(path.basename(verificado).startsWith("R1-Punto4-auditoria-"));
      await rm(verificado,{recursive:true,force:true});
    }
  });

  await caso("Ciclos con 0, 1, 10, 100, 500 y 1000 tareas", () => aislado(async (p) => {
    for(const n of [0,1,10,100,500,1000]){
      const inicial=Array.from({length:n},(_,i)=>tarea("c"+i,"Tarea "+String(i).padStart(4,"0"),{
        estado:estados[i%3],prioridad:prioridades[i%3],descripcion:"Descripción "+i,
      }));
      const registro={tareas:n};
      const medir=async (nombre, fn)=>{
        const antes=performance.now();
        await fn();
        registro[nombre]=Math.round(performance.now()-antes);
      };
      await semilla(p,inicial);
      await medir("recarga",async()=>{await p.reload({waitUntil:"load"});await invariantes(p,n);});
      await medir("buscar",async()=>{await p.getByLabel("Buscar tareas").fill("Tarea 0000");});
      assert.equal(await p.getByRole("article").count(),Math.min(n,1));
      await medir("filtrar",async()=>{await p.getByLabel("Filtrar por prioridad").selectOption("alta");});
      assert.equal(await p.getByRole("article").count(),0);
      await btn(p,"Limpiar filtros").click();
      await medir("contraer",async()=>{await btn(p,"Contraer").click();});
      assert(await btn(p,"Expandir").isVisible());
      if(n){
        await medir("mover",async()=>{await mover(p,"Tarea 0000","en-proceso");});
        await medir("editar",async()=>{
          await btn(p,"Editar Tarea 0000").click();
          await campo(p,"Título").fill("Tarea medida");
          await btn(p,"Guardar cambios").click();
          await dlg(p).waitFor({state:"hidden"});
        });
        await medir("eliminar",async()=>{await eliminar(p,"Tarea medida");});
      }
      let descargada;
      await medir("exportar",async()=>{descargada=await descargar(p);});
      assert.equal(descargada.tareas.length,Math.max(0,n-1));
      await medir("importar",async()=>{await importar(p,exportar(inicial),"Confirmar reemplazo");});
      await invariantes(p,n);
      tiempos.push(registro);
    }
  }));

  await caso("Liberación de URLs temporales tras descargas repetidas", () => aislado(async (p) => {
    await p.evaluate(()=>{
      let creadas=0;
      let revocadas=0;
      const crear=window.URL.createObjectURL;
      const revocar=window.URL.revokeObjectURL;
      window.URL.createObjectURL=function(...args){creadas++;return crear.apply(this,args);};
      window.URL.revokeObjectURL=function(...args){revocadas++;return revocar.apply(this,args);};
      Object.assign(window,{urlsAuditoria:()=>({creadas,revocadas})});
    });
    await descargar(p);
    await descargar(p);
    await p.waitForFunction(()=>window.urlsAuditoria().revocadas===2);
    assert.deepEqual(await p.evaluate(()=>window.urlsAuditoria()),{creadas:2,revocadas:2});
  }));
} finally {
  await browser.close();
  const reporte={base, casos, tiempos, errores};
  if(process.env.R1_TABLERO_REPORTE) await writeFile(process.env.R1_TABLERO_REPORTE,JSON.stringify(reporte,null,2),"utf8");
  console.log(JSON.stringify(reporte,null,2));
  if(errores.length || casos.some((item)=>item.resultado==="fallido")) process.exitCode=1;
}

async function pCerrarBorrador(p){
  await btn(p,"Cancelar").click();
  await btn(p,"Descartar cambios").click();
}

async function revisarAncho(p){
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await btn(p,"Nueva tarea").click();
  const caja=await dlg(p).boundingBox();
  assert(caja.width<=await p.evaluate(()=>innerWidth));
  assert(caja.height<=await p.evaluate(()=>innerHeight));
  await p.keyboard.press("Escape");
  assert(await btn(p,"Nueva tarea").evaluate((el)=>el===document.activeElement));
}


