/**
 * Archivo: AuditoriaPunto4.test.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./Aplicacion";
import { combinarTareas, leerArchivo, prepararExportacion } from "./componentes/ListaTareas/archivosTareas";
import { diasHasta, esFechaValida } from "./componentes/ListaTareas/fechas";
import { CLAVE_ANTERIOR, cargarTareas, PREFIJO_RESPALDO, TAREAS_STORAGE_KEY } from "./componentes/ListaTareas/almacenamiento";
import { ESTADOS, PRIORIDADES, TAREA_NUEVA, type Tarea } from "./componentes/ListaTareas/tipos";
import { esDuplicada, leerTarea, normalizarTarea, validarTarea } from "./componentes/ListaTareas/validacion";

const base = { ...TAREA_NUEVA, titulo: "Ejercicio 4" };
const tarea = (id: string, cambios: Partial<Tarea> = {}): Tarea => ({
  id, ...base, creadaEn: "2024-01-01T00:00:00.000Z", modificadaEn: "2024-01-01T00:00:00.000Z", ...cambios,
});
const archivo = (texto: string, nombre = "tareas.json") =>
  ({ name: nombre, size: texto.length, text: async () => texto }) as File;
const titulo = () => within(screen.getByRole("dialog")).getByLabelText("Título");
const clic = async (name: string) => { await act(async () => { fireEvent.click(screen.getByRole("button", { name })); }); };
const campo = async (el: HTMLElement, value: string) => { await act(async () => { fireEvent.change(el, { target: { value } }); }); };
const guardar = (tareas: Tarea[]) => localStorage.setItem(TAREAS_STORAGE_KEY, JSON.stringify({ version: 1, tareas }));
const actual = (): Tarea[] => cargarTareas().tareas;

describe("Entradas y calendario", () => {
  it.each(["\t", "T\u200barea", "\ufeffTarea", "T\u202earea", "\u00adTarea", "⚠️⚠️", "x".repeat(5000)])(
    "rechaza entradas de título vacías, invisibles, simbólicas o excesivas %s",
    (titulo) => expect(validarTarea({ ...base, titulo }).titulo).toBeTruthy(),
  );
  it.each(["Ejercicio 4", "Niñez y diseño", "東京 你好", "Строка", "Tarea 👩‍💻", "<script>void 0</script>", "é".repeat(100)])(
    "acepta texto legítimo %s",
    (titulo) => expect(validarTarea({ ...base, titulo }).titulo).toBeUndefined(),
  );
  it.each(ESTADOS.flatMap((estado) => PRIORIDADES.map((prioridad) => ({ estado, prioridad }))))(
    "acepta $estado con prioridad $prioridad y sin fecha",
    (datos) => expect(validarTarea({ ...base, ...datos })).toEqual({}),
  );
  it("acepta 500 caracteres en la descripción y conserva líneas y tabulaciones", () => {
    const texto = "A".repeat(495) + "\r\n\tOtro";
    const normalizada = normalizarTarea({ ...base, descripcion: texto });
    expect(normalizada.descripcion).toBe("A".repeat(495) + "\n\tOtro");
    expect(validarTarea({ ...base, descripcion: "á".repeat(500) })).toEqual({});
    expect(validarTarea({ ...base, descripcion: "á".repeat(501) }).descripcion).toBeTruthy();
  });
  it.each(["2024-02-29", "2000-02-29", "2026-12-31", "2027-01-01", "2027-04-30", "0001-01-01", "9999-12-31"])(
    "valida la fecha de calendario %s", (valor) => expect(esFechaValida(valor)).toBe(true),
  );
  it.each(["1900-02-29", "2025-02-29", "2028-02-30", "2026-04-31", "2026-02-02T00:00:00Z", "31/12/2026", "2026-1-10", "0000-01-01"])(
    "rechaza la fecha inválida %s", (valor) => expect(esFechaValida(valor)).toBe(false),
  );
  it.each([
    ["2026-12-31", "2027-01-01", -1], ["2027-01-01", "2026-12-31", 1],
    ["2024-03-01", "2024-02-28", 2], ["2026-04-01", "2026-03-25", 7],
    ["2026-04-01", "2026-04-01", 0], ["2026-07-01", "2026-04-01", 91],
  ] as const)("calcula %s respecto de %s en días de calendario", (a, b, dias) => {
    expect(diasHasta(a, b)).toBe(dias);
  });
  it("prioridad, espacios, acentos y Unicode equivalente no separan duplicados", () => {
    const guardada = tarea("a", { titulo: "Información", descripcion: "", entrega: "" });
    const nueva = { ...base, titulo: " INFORMAcIO\u0301N ", descripcion: "  ", prioridad: "alta" as const };
    expect(esDuplicada(nueva, [guardada])).toBe(true);
    expect(esDuplicada({ ...nueva, descripcion: "Otro" }, [guardada])).toBe(false);
    expect(esDuplicada({ ...nueva, entrega: "2026-12-10" }, [guardada])).toBe(false);
  });
});

describe("JSON y migración adversariales", () => {
  const ejemplo = tarea("a");
  const fecha = "2026-12-09T12:00:00.000Z";
  const datos = (tareas: unknown) => JSON.stringify({ version: 1, exportadoEn: fecha, tareas });

  it.each([
    "{}", "[]", '{"version":1}', '{"version":88,"tareas":[]}', datos(null), datos("tareas"), datos({}),
    datos([null]), datos([42]), datos(["cadena"]), datos([{ id: "a" }]), datos([{ ...ejemplo, id: "   " }]),
    datos([{ ...ejemplo, id: 34 }]), datos([{ ...ejemplo, id: "\u200b" }]), datos([{ ...ejemplo, titulo: "!!" }]),
    datos([{ ...ejemplo, descripcion: "á".repeat(501) }]), datos([{ ...ejemplo, estado: "otro" }]),
    datos([{ ...ejemplo, prioridad: "urgente" }]), datos([{ ...ejemplo, entrega: "2026-04-31" }]),
    datos([{ ...ejemplo, otra: 1 }]), datos([ejemplo, { ...ejemplo, titulo: "Distinta" }]),
    datos([ejemplo, { id: "b" }]),
    JSON.stringify({ version: 1, exportadoEn: fecha, "constructor": "intruso" }),
    datos([JSON.parse(JSON.stringify(ejemplo).replace('"prioridad":"media"', '"__proto__":{"prioridad":"media"}'))]),
    datos([JSON.parse(JSON.stringify(ejemplo).replace('"prioridad":"media"', '"prototype":{"prioridad":"media"}'))]),
    "\u0089PNG", "",
  ])("rechaza un archivo externo completo incompatible", async (entrada) => {
    await expect(leerArchivo(archivo(entrada))).rejects.toThrow();
  });

  it("conserva HTML literal y caracteres internacionales al exportar e importar", async () => {
    const fixtures = ESTADOS.map((estado, i) => tarea(String(i), {
      estado, titulo: "Informe <b>" + estado + "</b>", descripcion: "東京\n<script>void 0</script>",
      prioridad: PRIORIDADES[i], entrega: i === 0 ? "2026-01-01" : "",
    }));
    const json = prepararExportacion(fixtures);
    await expect(leerArchivo(archivo(json))).resolves.toEqual(fixtures);
    expect(Object.keys(JSON.parse(json))).toEqual(["version", "exportadoEn", "tareas"]);
  });

  it("combina cientos, preserva completadas realmente distintas e ignora reimportaciones con colisión", () => {
    const anteriores = [tarea("1", { titulo: "Local" })];
    const nuevas = Array.from({ length: 501 }, (_, i) => tarea(String(i + 1), {
      titulo: "Importada " + i, estado: i === 0 ? "completada" : "pendiente",
    }));
    const primero = combinarTareas(anteriores, nuevas);
    const segundo = combinarTareas(primero.tareas, nuevas);
    expect(primero.importadas).toBe(501);
    expect(primero.tareas[1].id).toBe("1:importada:1");
    expect(segundo.importadas).toBe(0);
    expect(segundo.omitidas).toBe(501);
    expect(segundo.tareas).toEqual(primero.tareas);
    const sinOriginal = primero.tareas.filter((t) => t.id !== "1");
    expect(combinarTareas(sinOriginal, nuevas).importadas).toBe(0);
    expect(combinarTareas(anteriores, nuevas)).toEqual(primero);
  });

  it("preserva tareas históricas cuyo título visible coincide después de acortarlo", () => {
    const largo = "A".repeat(100);
    const legado = JSON.stringify([{ id: "a", texto: largo + " primera", completada: false },
      { id: "b", texto: largo + " segunda", completada: false }, { id: "c", texto: "Plan\u0000", completada: false }]);
    const entrada = { getItem: (key: string) => key === CLAVE_ANTERIOR ? legado : null } as Storage;
    const inicial = cargarTareas(entrada);
    expect(cargarTareas(entrada)).toEqual(inicial);
    expect(inicial.tareas.map((t) => t.titulo)).toEqual([largo, largo, "Plan\\u0000"]);
    expect(inicial.tareas[0].descripcion).toBe(largo + " primera");
    expect(inicial.tareas[1].descripcion).toBe(largo + " segunda");
    expect(inicial.tareas.every((t) => leerTarea(t) !== null)).toBe(true);
    expect(inicial.legado).toBe(legado);
  });

  it("migra un separador invisible a una representación visible sin alterar el original", () => {
    const legacy = JSON.stringify([{ id: "a", texto: "Plan\u200b A", completada: true }]);
    const entrada = { getItem: (key: string) => key === CLAVE_ANTERIOR ? legacy : null } as Storage;
    const carga = cargarTareas(entrada);
    expect(carga.tareas[0].titulo).toBe("Plan\\u200b A");
    expect(entrada.getItem(CLAVE_ANTERIOR)).toBe(legacy);
  });
});

describe("Regresiones de interacción y guardado", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("permite cambiar de tema aunque las lecturas y escrituras fallen", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Bloqueado", "SecurityError"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Bloqueado", "SecurityError"); });
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("R1 - Lista de tareas");
    expect(screen.getByRole("alert")).toHaveTextContent(/suspendido/);
    await clic("Cambiar a modo oscuro");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("pide confirmación al descartar y conserva el borrador al seguir", async () => {
    render(<App />);
    await clic("Nueva tarea");
    await campo(titulo(), "Borrador");
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true, bubbles: true }));
    expect(screen.getByText(/cambios sin guardar/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Seguir editando" })).toHaveFocus();
    await clic("Seguir editando");
    expect(titulo()).toHaveValue("Borrador");
    await clic("Cancelar");
    await clic("Descartar cambios");
    await clic("Nueva tarea");
    expect(titulo()).toHaveValue("");
    expect(actual()).toHaveLength(0);
  });

  it("avisa si la tarea creada queda fuera del filtro y conserva las estadísticas", async () => {
    render(<App />);
    await campo(screen.getByLabelText("Buscar tareas"), "inexistente");
    await clic("Nueva tarea");
    await campo(titulo(), "Oculta");
    await clic("Crear tarea");
    expect(screen.getByText("Tarea creada. Los filtros activos ocultan esta tarea.")).toBeInTheDocument();
    expect(screen.getByText("1 tarea en total")).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    await clic("Limpiar filtros");
    expect(screen.getByRole("article", { name: "Oculta" })).toBeInTheDocument();
  });

  it("mantiene contraída la columna al completar y anuncia dónde queda la tarea", async () => {
    guardar([tarea("a")]);
    render(<App />);
    await clic("Contraer");
    await campo(screen.getByRole("combobox", { name: "Estado de Ejercicio 4" }), "completada");
    expect(screen.getByRole("button", { name: "Expandir" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(/Completadas está contraída/)).toBeInTheDocument();
    expect(actual()[0].estado).toBe("completada");
  });

  it("deja byte a byte intacta una edición sin cambios y una selección del mismo estado", async () => {
    guardar([tarea("a")]);
    const bytes = localStorage.getItem(TAREAS_STORAGE_KEY);
    render(<App />);
    await clic("Editar Ejercicio 4");
    await campo(titulo(), "   Ejercicio   4 ");
    await clic("Guardar cambios");
    expect(screen.getByText("No hubo cambios.")).toBeInTheDocument();
    await campo(screen.getByRole("combobox", { name: "Estado de Ejercicio 4" }), "pendiente");
    expect(localStorage.getItem(TAREAS_STORAGE_KEY)).toBe(bytes);
  });

  it("conserva el identificador y la fecha de creación al editar y al sacar campos opcionales", async () => {
    const original = tarea("a", { descripcion: "Descripción", entrega: "2026-12-08" });
    guardar([original]);
    render(<App />);
    await clic("Editar Ejercicio 4");
    await campo(within(screen.getByRole("dialog")).getByLabelText(/Descripción/), "");
    await campo(within(screen.getByRole("dialog")).getByLabelText(/Fecha de entrega/), "");
    await clic("Guardar cambios");
    expect(actual()).toMatchObject([{ id: "a", creadaEn: original.creadaEn, descripcion: "", entrega: "" }]);
    expect(actual()[0].modificadaEn).not.toBe(original.modificadaEn);
  });

  it("preserva borrador y filtros al cambiar de tema dentro del formulario", async () => {
    render(<App />);
    await campo(screen.getByLabelText("Buscar tareas"), "búsqueda");
    await clic("Nueva tarea");
    await campo(titulo(), "Borrador");
    const control = within(screen.getByRole("dialog")).getByRole("button", { name: "Cambiar a modo oscuro" });
    await act(async () => { fireEvent.click(control); });
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(titulo()).toHaveValue("Borrador");
    expect(screen.getByLabelText("Buscar tareas")).toHaveValue("búsqueda");
  });

  it("conserva la tarea si se abre el diálogo de eliminación y otra pestaña la edita", async () => {
    guardar([tarea("a")]);
    render(<App />);
    await clic("Eliminar Ejercicio 4");
    guardar([tarea("a", { titulo: "Modificada en otra pestaña" })]);
    await clic("Confirmar eliminación");
    expect(within(screen.getByRole("dialog")).getByRole("alert")).toHaveTextContent(/otra pestaña/);
    expect(actual()[0].titulo).toBe("Modificada en otra pestaña");
  });

  it("valida de nuevo la vista previa antes de importar y no crea respaldo prematuro", async () => {
    guardar([tarea("a")]);
    render(<App />);
    const texto = prepararExportacion([tarea("b", { titulo: "Nueva" })]);
    const input = screen.getByLabelText("Archivo de tareas");
    await act(async () => { fireEvent.change(input, { target: { files: [archivo(texto)] } }); });
    guardar([tarea("c", { titulo: "Modificación externa" })]);
    await clic("Confirmar reemplazo");
    expect(within(screen.getByRole("dialog")).getByRole("alert")).toHaveTextContent(/vista previa/);
    expect(Object.keys(localStorage).some((key) => key.startsWith(PREFIJO_RESPALDO))).toBe(false);
    expect(actual()[0].id).toBe("c");
    await clic("Confirmar reemplazo");
    expect(actual()[0].id).toBe("b");
  });
});

