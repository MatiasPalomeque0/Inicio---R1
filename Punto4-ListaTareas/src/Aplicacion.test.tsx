/**
 * Archivo: Aplicacion.test.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./Aplicacion";
import { prepararExportacion } from "./componentes/ListaTareas/archivosTareas";
import { CLAVE_ANTERIOR, PREFIJO_RESPALDO, TAREAS_STORAGE_KEY } from "./componentes/ListaTareas/almacenamiento";
import { TAREA_NUEVA, type Tarea } from "./componentes/ListaTareas/tipos";

const clic = (elemento: HTMLElement) => act(async () => { fireEvent.click(elemento); });
const cambiar = (...args: Parameters<typeof fireEvent.change>) => act(async () => { fireEvent.change(...args); });

const boton = (name: string) => screen.getByRole("button", { name });
const dialogo = () => screen.getByRole("dialog");
const valor = (name: string | RegExp) => within(dialogo()).getByLabelText(name);
const lista = (): Tarea[] => JSON.parse(localStorage.getItem(TAREAS_STORAGE_KEY) ?? '{"tareas":[]}').tareas;
const columna = (name: RegExp) => screen.getByRole("region", { name });
const stats = () => within(screen.getByRole("region", { name: "Estadísticas generales" }))
  .getAllByRole("definition").map((item) => item.textContent);
const tarea = (id: string, titulo: string, cambios: Partial<Tarea> = {}): Tarea => ({
  id, ...TAREA_NUEVA, titulo, creadaEn: null, modificadaEn: null, ...cambios,
});
function guardarInicial(tareas: Tarea[]) {
  localStorage.setItem(TAREAS_STORAGE_KEY, JSON.stringify({ version: 1, tareas }));
}

async function crear(titulo: string, descripcion = "") {
  await clic(boton("Nueva tarea"));
  await cambiar(valor("Título"), { target: { value: titulo } });
  await cambiar(valor(/Descripción/), { target: { value: descripcion } });
  await clic(boton("Crear tarea"));
}

async function seleccionarArchivo(texto: string, nombre = "tareas.json", size = texto.length) {
  const file = { name: nombre, size, text: async () => texto };
  await cambiar(screen.getByLabelText("Archivo de tareas"), { target: { files: [file] } });
}

describe("Tablero de R1", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("crea con valores predeterminados y persiste texto normalizado e ID", async () => {
    const { unmount } = render(<App />);
    await clic(boton("Nueva tarea"));
    expect(valor("Título")).toHaveFocus();
    expect(valor("Prioridad")).toHaveValue("media");
    expect(valor("Estado")).toHaveValue("pendiente");
    expect(valor(/Fecha de entrega/)).toHaveValue("");
    await cambiar(valor("Título"), { target: { value: "  Estudiar   C++  " } });
    await cambiar(valor(/Descripción/), { target: { value: "Leer\nPracticar" } });
    await clic(boton("Crear tarea"));
    expect(within(columna(/^Pendientes/)).getByRole("heading", { name: "Estudiar C++" })).toBeInTheDocument();
    expect(stats()).toEqual(["1", "0", "0"]);
    expect(lista()[0]).toMatchObject({ id: expect.any(String), descripcion: "Leer\nPracticar", creadaEn: expect.any(String) });
    unmount();
    render(<App />);
    expect(screen.getByRole("heading", { name: "Estudiar C++" })).toBeInTheDocument();
    expect(screen.getByText("1 tarea en total")).toBeInTheDocument();
  });

  it("mantiene los datos ante errores y cancela sin cambios", async () => {
    render(<App />);
    await crear("   ", "borrador");
    expect(within(dialogo()).getByRole("alert")).toHaveTextContent("Escribí un título.");
    expect(valor("Título")).toHaveAccessibleDescription("Escribí un título.");
    expect(valor(/Descripción/)).toHaveValue("borrador");
    await clic(boton("Cancelar"));
    await clic(boton("Descartar cambios"));
    expect(boton("Nueva tarea")).toHaveFocus();
    expect(lista()).toHaveLength(0);
  });

  it("edita todos los datos y desplaza la tarjeta sin cambiar su identificador", async () => {
    guardarInicial([tarea("original", "Ejercicio 3")]);
    render(<App />);
    await clic(boton("Editar Ejercicio 3"));
    await cambiar(valor("Título"), { target: { value: "Ejercicio 4" } });
    await cambiar(valor(/Descripción/), { target: { value: "Prueba de edición" } });
    await cambiar(valor("Prioridad"), { target: { value: "alta" } });
    await cambiar(valor("Estado"), { target: { value: "en-proceso" } });
    await cambiar(valor(/Fecha de entrega/), { target: { value: "2100-12-01" } });
    await clic(boton("Guardar cambios"));
    expect(within(columna(/^En proceso/)).getByRole("heading", { name: "Ejercicio 4" })).toBeInTheDocument();
    expect(lista()[0]).toMatchObject({ id: "original", prioridad: "alta", estado: "en-proceso", entrega: "2100-12-01" });
    expect(stats()).toEqual(["0", "1", "0"]);
  });

  it("permite cambiar entre tres estados y mostrar u ocultar las completadas", async () => {
    guardarInicial([tarea("a", "Lectura")]);
    render(<App />);
    const estado = () => screen.getByRole("combobox", { name: "Estado de Lectura" });
    await cambiar(estado(), { target: { value: "en-proceso" } });
    expect(within(columna(/^En proceso/)).getByText("Lectura")).toBeInTheDocument();
    await cambiar(estado(), { target: { value: "completada" } });
    expect(stats()).toEqual(["0", "0", "1"]);
    await clic(boton("Contraer"));
    expect(boton("Expandir")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    await clic(boton("Expandir"));
    await cambiar(estado(), { target: { value: "pendiente" } });
    expect(stats()).toEqual(["1", "0", "0"]);
  });

  it("filtra por texto sin tildes, prioridad y estado sin modificar estadísticas", async () => {
    guardarInicial([tarea("a", "Diseño", { descripcion: "Árbol", prioridad: "alta" }),
      tarea("b", "Revisión", { estado: "en-proceso" })]);
    render(<App />);
    await cambiar(screen.getByLabelText("Buscar tareas"), { target: { value: "ARBOL" } });
    expect(screen.getByRole("article", { name: "Diseño" })).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: "Revisión" })).not.toBeInTheDocument();
    await cambiar(screen.getByLabelText("Filtrar por prioridad"), { target: { value: "baja" } });
    expect(screen.getByText("Ninguna tarea coincide con la búsqueda.")).toBeInTheDocument();
    expect(stats()).toEqual(["1", "1", "0"]);
    await clic(boton("Limpiar filtros"));
    await cambiar(screen.getByLabelText("Filtrar por estado"), { target: { value: "en-proceso" } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(lista()).toHaveLength(2);
  });

  it("muestra entregas activas por fecha y localiza tareas aunque haya filtros", async () => {
    guardarInicial([tarea("a", "Posterior", { entrega: "2090-01-20" }),
      tarea("b", "Atrasada", { entrega: "2000-01-01", estado: "en-proceso" }),
      tarea("c", "Terminada", { entrega: "1999-01-01", estado: "completada" })]);
    render(<App />);
    const entregas = within(screen.getByRole("region", { name: "Próximas entregas" }));
    expect(entregas.getAllByRole("button").map((item) => item.textContent)).toEqual(["Atrasada", "Posterior"]);
    expect(entregas.getByText(/Vencida/)).toBeInTheDocument();
    await cambiar(screen.getByLabelText("Buscar tareas"), { target: { value: "imposible" } });
    await clic(entregas.getByRole("button", { name: "Localizar Atrasada" }));
    expect(screen.getByLabelText("Buscar tareas")).toHaveValue("");
    expect(screen.getByRole("article", { name: "Atrasada" })).toHaveFocus();
  });

  it("rechaza duplicados al crear, editar y reabrir, pero admite una descripción diferente", async () => {
    guardarInicial([tarea("a", "Álgebra", { descripcion: "Tema uno" }),
      tarea("b", "Otra", { descripcion: "Tema uno" }),
      tarea("c", "ALGEBRA", { descripcion: "tema uno", estado: "completada" })]);
    render(<App />);
    await crear(" algebra ", "TEMA   UNO");
    expect(within(dialogo()).getByRole("alert")).toHaveTextContent(/tarea activa/);
    await clic(boton("Cancelar"));
    await clic(boton("Descartar cambios"));
    await clic(boton("Editar Otra"));
    await cambiar(valor("Título"), { target: { value: "Algebra" } });
    await clic(boton("Guardar cambios"));
    expect(within(dialogo()).getByRole("alert")).toHaveTextContent(/tarea activa/);
    await clic(boton("Cancelar"));
    await clic(boton("Descartar cambios"));
    await cambiar(screen.getByRole("combobox", { name: "Estado de ALGEBRA" }), { target: { value: "pendiente" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/tarea activa/);
    expect(lista().find((t) => t.id === "c")?.estado).toBe("completada");
    await crear("Álgebra", "Tema dos");
    expect(lista()).toHaveLength(4);
  });

  it("solo elimina tras confirmar y devuelve el foco", async () => {
    guardarInicial([tarea("a", "Primera"), tarea("b", "Segunda")]);
    render(<App />);
    const origen = boton("Eliminar Primera");
    await clic(origen);
    expect(dialogo()).toHaveAccessibleDescription(/Primera/);
    expect(boton("Cancelar")).toHaveFocus();
    fireEvent(dialogo(), new Event("cancel", { cancelable: true, bubbles: true }));
    expect(lista()).toHaveLength(2);
    expect(origen).toHaveFocus();
    await clic(origen);
    await clic(boton("Confirmar eliminación"));
    expect(lista().map((item) => item.id)).toEqual(["b"]);
    expect(screen.getByRole("heading", { name: "Tablero" })).toHaveFocus();
  });

  it("importa combinando, avisa los descartes y evita colisiones de ID", async () => {
    guardarInicial([tarea("a", "Actual")]);
    render(<App />);
    await seleccionarArchivo(prepararExportacion([tarea("d", "ACTUAL"), tarea("a", "Importada")]));
    await screen.findByRole("dialog");
    expect(dialogo()).toHaveTextContent("2 tareas detectadas.");
    expect(dialogo()).toHaveTextContent("se importarán 1 y se omitirán 1");
    await clic(boton("Combinar"));
    expect(screen.getByText("Importadas: 1. Omitidas: 1.")).toBeInTheDocument();
    expect(lista().map((item) => item.titulo)).toEqual(["Actual", "Importada"]);
    expect(lista()[1].id).not.toBe("a");
  });

  it("bloquea el reemplazo ante duplicados activos internos", async () => {
    guardarInicial([tarea("a", "Actual")]);
    render(<App />);
    await seleccionarArchivo(prepararExportacion([tarea("a", "Repetida"), tarea("b", "REPETIDA", { estado: "en-proceso" })]));
    await screen.findByRole("dialog");
    expect(boton("Confirmar reemplazo")).toBeDisabled();
    expect(lista()[0].titulo).toBe("Actual");
    await clic(boton("Combinar"));
    expect(lista()).toHaveLength(2);
  });

  it("cancela o reemplaza explícitamente y crea un respaldo previo", async () => {
    const previas = [tarea("a", "Original")];
    guardarInicial(previas);
    render(<App />);
    const exportacion = prepararExportacion([tarea("b", "Nueva")]);
    await seleccionarArchivo(exportacion);
    await screen.findByRole("dialog");
    await clic(boton("Cancelar"));
    expect(lista()).toEqual(previas);
    await seleccionarArchivo(exportacion);
    await screen.findByRole("dialog");
    await clic(boton("Confirmar reemplazo"));
    expect(lista()[0].titulo).toBe("Nueva");
    const clave = Object.keys(localStorage).find((key) => key.startsWith(PREFIJO_RESPALDO));
    expect(clave).toBeDefined();
    expect(JSON.parse(localStorage.getItem(clave!)!).tareas).toEqual(previas);
  });

  it("rechaza un archivo incompatible sin escribir en localStorage", async () => {
    guardarInicial([tarea("a", "Original")]);
    render(<App />);
    const estadoInicial = localStorage.getItem(TAREAS_STORAGE_KEY);
    await seleccionarArchivo('{"version":99}');
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/incompatible/));
    expect(localStorage.getItem(TAREAS_STORAGE_KEY)).toBe(estadoInicial);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("conserva el formulario y los datos ante fallos de cuota", async () => {
    guardarInicial([tarea("a", "Original")]);
    render(<App />);
    const fallar = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Cuota", "QuotaExceededError");
    });
    await crear("Pendiente", "Descripción");
    expect(within(dialogo()).getByRole("alert")).toHaveTextContent(/almacenamiento está lleno/);
    expect(valor("Título")).toHaveValue("Pendiente");
    expect(screen.queryByText("Tarea creada.")).not.toBeInTheDocument();
    expect(lista()).toHaveLength(1);
    fallar.mockRestore();
    await clic(boton("Crear tarea"));
    expect(lista()).toHaveLength(2);
  });

  it("protege el original corrupto o actualizado por otra pestaña", async () => {
    localStorage.setItem(TAREAS_STORAGE_KEY, "{rota");
    const { unmount } = render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent(/guardado está suspendido/);
    await crear("Intento");
    expect(localStorage.getItem(TAREAS_STORAGE_KEY)).toBe("{rota");
    unmount();

    guardarInicial([tarea("a", "Anterior")]);
    render(<App />);
    await clic(boton("Editar Anterior"));
    await cambiar(valor("Título"), { target: { value: "Intento" } });
    guardarInicial([tarea("a", "Actualización externa")]);
    await clic(boton("Guardar cambios"));
    expect(within(dialogo()).getByRole("alert")).toHaveTextContent(/otra pestaña/);
    expect(lista()[0].titulo).toBe("Actualización externa");
  });

  it("migra las tareas anteriores sin sobrescribir su clave y conserva títulos extensos", async () => {
    const titulo = "A".repeat(112);
    const legado = JSON.stringify([{ id: "a", texto: titulo, completada: true }, { id: "b", texto: "Pendiente", completada: false }]);
    localStorage.setItem(CLAVE_ANTERIOR, legado);
    render(<App />);
    expect(stats()).toEqual(["1", "0", "1"]);
    expect(screen.getByText(titulo)).toBeInTheDocument();
    expect(localStorage.getItem(TAREAS_STORAGE_KEY)).toBeNull();
    await crear("Una nueva");
    expect(localStorage.getItem(CLAVE_ANTERIOR)).toBe(legado);
    expect(lista()[0]).toMatchObject({ id: "a", estado: "completada", titulo: "A".repeat(100), descripcion: titulo, creadaEn: null });
  });

  it("protege de envíos rápidos y conserva datos al cambiar de tema", async () => {
    render(<App />);
    await clic(boton("Nueva tarea"));
    await cambiar(valor("Título"), { target: { value: "Una tarea" } });
    const form = screen.getByRole("form", { name: "Formulario de tarea" });
    await act(async () => {
      fireEvent.submit(form);
      fireEvent.submit(form);
    });
    expect(lista()).toHaveLength(1);
    await clic(boton("Cambiar a modo oscuro"));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getByRole("article", { name: "Una tarea" })).toBeInTheDocument();
  });
});

