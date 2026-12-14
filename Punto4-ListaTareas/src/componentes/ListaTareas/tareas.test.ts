/**
 * Archivo: tareas.test.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { describe, expect, it, vi } from "vitest";
import { combinarTareas, contarDuplicadosActivos, leerArchivo, MAX_ARCHIVO, prepararExportacion } from "./archivosTareas";
import { diasHasta, esFechaValida, fechaLocal } from "./fechas";
import { cargarTareas, CLAVE_ANTERIOR, persistirTareas, PREFIJO_RESPALDO, TAREAS_STORAGE_KEY } from "./almacenamiento";
import { TAREA_NUEVA, type DatosTarea, type Tarea } from "./tipos";
import { esDuplicada, normalizarTarea, validarTarea } from "./validacion";

const base = { ...TAREA_NUEVA, titulo: "Ejercicio 3" };
const tarea = (id: string, cambios: Partial<Tarea> = {}): Tarea => ({
  id, ...base, creadaEn: null, modificadaEn: null, ...cambios,
});
const archivo = (texto: string, name = "tareas.json", size = texto.length) =>
  ({ name, size, text: async () => texto }) as File;

describe("Reglas de tareas", () => {
  it.each(["", "   ", "+++ ¿?!", "a".repeat(101), "título\u0000"])("rechaza un título inválido", (titulo) => expect(validarTarea({ ...base, titulo }).titulo).toBeDefined());

  it.each(["A", "123", "Estudiar C++", "Árbol 🌳", "A".repeat(100)])("acepta %s", (titulo) => expect(validarTarea({ ...base, titulo }).titulo).toBeUndefined());

  it("normaliza espacios de título y conserva saltos de línea de la descripción", () => {
    expect(normalizarTarea({ ...base, titulo: "  Estudiar   C++  ", descripcion: "Uno\r\nDos" }))
      .toMatchObject({ titulo: "Estudiar C++", descripcion: "Uno\nDos" });
    expect(validarTarea({ ...base, descripcion: "a".repeat(500) }).descripcion).toBeUndefined();
    expect(validarTarea({ ...base, descripcion: "a".repeat(501) }).descripcion).toBeDefined();
    expect(validarTarea({ ...base, descripcion: "Una\u0000dos" }).descripcion).toBeDefined();
  });

  it("rechaza estado, prioridad y fecha manipulados", () => {
    const datos = { ...base, estado: "oculta", prioridad: "urgente", entrega: "2026-02-29" } as unknown as DatosTarea;
    expect(Object.keys(validarTarea(datos))).toEqual(["prioridad", "estado", "entrega"]);
    expect(validarTarea({ ...base, entrega: "1999-02-03" })).toEqual({});
  });

  it.each(["2024-02-29", "0001-01-01", "9999-12-31"])("acepta la fecha real %s", (dia) => expect(esFechaValida(dia)).toBe(true));
  it.each(["2026-02-29", "2024-02-30", "2026-13-01", "2026-11-31", "0000-01-01", "2026-1-07", "2026-00-12"])("rechaza la fecha imposible %s", (dia) => expect(esFechaValida(dia)).toBe(false));

  it("usa calendario local y diferencia de días sin sumar horas de zona horaria", () => {
    expect(fechaLocal(new Date(2026, 11, 9, 23, 55))).toBe("2026-12-09");
    expect(diasHasta("2026-03-09", "2026-03-07")).toBe(2);
    expect(diasHasta("2026-03-06", "2026-03-07")).toBe(-1);
  });

  it("detecta duplicados por tres campos normalizados y conserva las repeticiones completadas", () => {
    const anterior = tarea("a", { titulo: "Matemática", descripcion: "Leer y\nevaluar", entrega: "2026-11-01" });
    const candidata = { ...anterior, titulo: "  MATEMATICA  ", descripcion: " leer   Y evaluar " };
    expect(esDuplicada(candidata, [anterior])).toBe(true);
    expect(esDuplicada({ ...candidata, entrega: "" }, [anterior])).toBe(false);
    expect(esDuplicada(candidata, [anterior], anterior)).toBe(false);
    expect(esDuplicada(candidata, [{ ...anterior, estado: "completada" }])).toBe(false);
    expect(esDuplicada({ ...candidata, estado: "completada" }, [anterior])).toBe(false);
  });
});

describe("Importación y respaldo", () => {
  it("exporta formato versionado con todas las propiedades y vuelve a cargarlo", async () => {
    const tareas = [tarea("1"), tarea("2", { estado: "en-proceso", entrega: "2026-12-10", descripcion: "Segundo" })];
    const texto = prepararExportacion(tareas);
    expect(JSON.parse(texto)).toMatchObject({ version: 1, exportadoEn: expect.any(String), tareas });
    await expect(leerArchivo(archivo(texto))).resolves.toEqual(tareas);
  });

  it.each([
    [archivo("", "vacio.json", 0), /vacío/],
    [archivo("{}", "archivo.txt"), /archivo JSON/],
    [archivo("{}", "grande.json", MAX_ARCHIVO + 1), /5 MB/],
    [archivo("{roto"), /JSON válido/],
    [archivo(JSON.stringify({ version: 2, exportadoEn: "2026-12-09T12:00:00.000Z", tareas: [] })), /incompatible/],
    [archivo(prepararExportacion([tarea("a"), tarea("a", { titulo: "Otra" })])), /identificadores repetidos/],
    [archivo(prepararExportacion([tarea("a", { entrega: "2026-11-31" })])), /tarea 1/],
    [archivo(prepararExportacion([tarea("a", { modificadaEn: "2026-02-31T00:00:00.000Z" })])), /tarea 1/],
  ])("rechaza archivos incompatibles", async (file, error) => {
    await expect(leerArchivo(file)).rejects.toThrow(error);
  });

  it("omite coincidencias activas y conserva IDs únicos al combinar", () => {
    const anterior = tarea("a");
    const nuevas = [tarea("b"), tarea("a", { titulo: "Diferente" }), tarea("c", { estado: "completada" })];
    expect(contarDuplicadosActivos([anterior, ...nuevas])).toBe(1);
    const resultado = combinarTareas([anterior], nuevas);
    expect(resultado).toMatchObject({ importadas: 2, omitidas: 1 });
    expect(new Set(resultado.tareas.map((item) => item.id)).size).toBe(3);
  });

  it("no sobrescribe datos si no pudo escribir el respaldo", () => {
    const anterior = JSON.stringify({ version: 1, tareas: [tarea("a")] });
    const valores = new Map([[TAREAS_STORAGE_KEY, anterior]]);
    const almacenamiento = {
      getItem: (clave: string) => valores.get(clave) ?? null,
      setItem: vi.fn((clave: string, valor: string) => {
        if (clave.startsWith(PREFIJO_RESPALDO)) throw new DOMException("Cuota", "QuotaExceededError");
        valores.set(clave, valor);
      }),
    } as unknown as Storage;
    const carga = cargarTareas(almacenamiento);
    expect(() => persistirTareas(carga, [], true, almacenamiento)).toThrow();
    expect(valores.get(TAREAS_STORAGE_KEY)).toBe(anterior);
  });

  it("lee de modo seguro si hay errores o registros incompatibles en la clave anterior", () => {
    const datos = JSON.stringify([{ id: "a", texto: "Válida", completada: false }, { id: 1, texto: "Inválida" }]);
    const almacen = { getItem: (clave: string) => clave === CLAVE_ANTERIOR ? datos : null } as Storage;
    expect(cargarTareas(almacen)).toMatchObject({ tareas: [expect.objectContaining({ id: "a" })], bloqueo: expect.stringMatching(/incompatibles/) });
    const fallido = { getItem: () => { throw new DOMException("Bloqueado", "SecurityError"); } } as unknown as Storage;
    expect(cargarTareas(fallido).bloqueo).toMatch(/no se pudieron leer/i);
  });
});

