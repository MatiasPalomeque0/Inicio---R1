/**
 * Archivo: Aplicacion.test.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./Aplicacion";

const ejecutar = async (accion: () => void) => { await act(async () => { accion(); }); };

const STORAGE_KEY = "r1-punto2-tarjetas";

describe("Punto 2 - ABML de tarjetas", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    vi.restoreAllMocks();
  });

  it("renderiza los datos iniciales mediante Props y la imagen", async () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Matías Palomeque" })).toBeInTheDocument();
    expect(screen.getByAltText("Foto de Matías Palomeque")).toHaveAttribute("src", "/perfil-matias.png");
    expect(screen.getByText("Estudiante de informática")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Editar Matías Palomeque" })).toBeInTheDocument();
  });

  it("valida campos vacíos y rechaza imágenes inseguras", async () => {
    render(<App />);
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });
    expect(screen.getAllByRole("alert")).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "Gómez" } });
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Diseñadora" } });
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "javascript:alert(1)" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });
    expect(screen.getByRole("alert")).toHaveTextContent(/HTTPS/);
  });

  it("crea una tarjeta y la guarda en el estado y localStorage", async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "Gómez" } });
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Diseñadora" } });
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "https://example.com/ana.png" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });
    expect(screen.getByAltText("Foto de Ana Gómez")).toHaveAttribute("src", "https://example.com/ana.png");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")).toHaveLength(2);
  });

  it("crea una tarjeta sin imagen y conserva su avatar al volver a abrirla", async () => {
    const { unmount } = render(<App />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "Sin Foto" } });
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Diseñadora" } });
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "   " } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });

    const avatar = screen.getByRole("img", { name: "Avatar de Ana Sin Foto" });
    expect(avatar.tagName).toBe("svg");
    expect(avatar).not.toHaveAttribute("src");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")).toEqual(
      expect.arrayContaining([expect.objectContaining({ nombre: "Ana", imagen: "" })]),
    );

    unmount();
    render(<App />);
    expect(screen.getByRole("img", { name: "Avatar de Ana Sin Foto" })).toBeInTheDocument();
    expect(screen.getByAltText("Foto de Matías Palomeque")).toHaveAttribute("src", "/perfil-matias.png");
  });

  it("permite borrar una imagen al editar una tarjeta existente", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Editar Matías Palomeque" }));
    fireEvent.click(screen.getByRole("button", { name: "Quitar imagen" }));
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });

    expect(screen.getByRole("img", { name: "Avatar de Matías Palomeque" })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")[0]).toMatchObject({
      id: "tarjeta-matias", nombre: "Matías", apellido: "Palomeque", imagen: "",
    });
  });

  it("reemplaza una imagen fallida y vuelve a mostrar la foto si se corrige su URL", async () => {
    const anterior = { id: "ana", nombre: "Ana", apellido: "Prueba", profesion: "Diseñadora", imagen: "https://example.test/foto-ausente" };
    const guardado = JSON.stringify([anterior], null, 2);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    fireEvent.error(screen.getByAltText("Foto de Ana Prueba"));

    expect(screen.getByRole("img", { name: "Avatar de Ana Prueba" })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);
    fireEvent.click(screen.getByRole("button", { name: "Editar Ana Prueba" }));
    expect(screen.getByLabelText("URL de imagen (opcional)")).toHaveValue("https://example.test/foto-ausente");
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "https://example.test/perfil" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });

    expect(screen.getByAltText("Foto de Ana Prueba")).toHaveAttribute("src", "https://example.test/perfil");
    expect(screen.queryByRole("img", { name: "Avatar de Ana Prueba" })).not.toBeInTheDocument();
  });

  it("evita duplicar una tarjeta por doble envío inmediato", async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Doble" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "Envío" } });
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Prueba" } });
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "https://example.test/perfil" } });
    await ejecutar(() => {
      fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" }));
      fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" }));
    });
    expect(screen.getAllByRole("heading", { name: "Doble Envío" })).toHaveLength(1);
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  function completarTarjeta(nombre: string, apellido: string, profesion: string, imagen = "") {
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: nombre } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: apellido } });
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: profesion } });
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: imagen } });
  }

  const referencia = {
    id: "referencia",
    nombre: "María José",
    apellido: "Pérez",
    profesion: "Diseñadora gráfica",
    imagen: "",
  };
  const otraTarjeta = {
    id: "otra",
    nombre: "Ana",
    apellido: "Paz",
    profesion: "Profesora",
    imagen: "",
  };
  const errorDuplicado = "Ya existe una tarjeta con estos datos";

  it("rechaza un duplicado por nombre, apellido y profesión y conserva lo ingresado", async () => {
    const guardado = JSON.stringify([referencia]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);

    completarTarjeta("  MARIA   JOSE  ", "pe\u0301rez", "  DISEÑADORA  GRAFICA ", "https://example.test/perfil");
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });

    expect(screen.getByRole("alert")).toHaveTextContent(errorDuplicado);
    expect(screen.getByLabelText("Nombre")).toHaveValue("  MARIA   JOSE  ");
    expect(screen.getByLabelText("Apellido")).toHaveValue("pe\u0301rez");
    expect(screen.getByLabelText("Profesión")).toHaveValue("  DISEÑADORA  GRAFICA ");
    expect(screen.getByLabelText("URL de imagen (opcional)")).toHaveValue("https://example.test/perfil");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);
  });

  it.each([
    ["otro nombre", "Laura", referencia.apellido, referencia.profesion],
    ["otro apellido", referencia.nombre, "Paz", referencia.profesion],
    ["otra profesión", referencia.nombre, referencia.apellido, "Docente"],
  ])("acepta una tarjeta con %s aunque coincidan los otros campos", async (_, nombre, apellido, profesion) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([referencia]));
    render(<App />);
    completarTarjeta(nombre, apellido, profesion);
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")).toHaveLength(2);
  });

  it("rechaza que una edición duplique otra tarjeta y permite corregirla", async () => {
    const guardado = JSON.stringify([referencia, otraTarjeta]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Editar Ana Paz" }));

    completarTarjeta("maria  JOSE", "PEREZ ", "Disenadora Grafica", "https://example.test/perfil");
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });
    expect(screen.getByRole("alert")).toHaveTextContent(errorDuplicado);
    expect(screen.getByLabelText("Nombre")).toHaveValue("maria  JOSE");
    expect(screen.getByLabelText("URL de imagen (opcional)")).toHaveValue("https://example.test/perfil");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);

    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Editora" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")).toEqual([
      referencia, { id: "otra", nombre: "maria JOSE", apellido: "PEREZ", profesion: "Editora", imagen: "https://example.test/perfil" },
    ]);
  });

  it("conserva duplicados previos y permite actualizar solo la imagen de uno", async () => {
    const anterior = { ...referencia, id: "previa", nombre: "MARIA JOSE" };
    const guardado = JSON.stringify([referencia, anterior]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);

    fireEvent.click(screen.getByRole("button", { name: "Editar MARIA JOSE Pérez" }));
    fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "https://example.test/perfil" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")).toEqual([
      referencia, { ...anterior, imagen: "https://example.test/perfil" },
    ]);
  });

  it("permite editar y cancelar sin perder los datos originales", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Editar Matías Palomeque" }));
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Matías actualizado" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("heading", { name: "Matías Palomeque" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Matías actualizado Palomeque" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Editar Matías Palomeque" }));
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Programador" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });
    expect(screen.getByText("Programador")).toBeInTheDocument();
  });

  it("confirma o cancela la baja de la tarjeta seleccionada", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar Matías Palomeque" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("heading", { name: "Matías Palomeque" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar Matías Palomeque" }));
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Confirmar eliminación" })); });
    expect(screen.getByText("Todavía no hay tarjetas")).toBeInTheDocument();
  });

  it("carga solo tarjetas válidas que ya estaban persistidas", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: "guardada", nombre: "Lucía", apellido: "Paz", profesion: "Analista", imagen: "https://example.com/lucia.png" }]));
    render(<App />);
    expect(screen.getByRole("heading", { name: "Lucía Paz" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Matías Palomeque" })).not.toBeInTheDocument();
  });

  it("bloquea una URL insegura guardada sin borrar la tarjeta", async () => {
    const guardado = JSON.stringify([{ id: "insegura", nombre: "Eva", apellido: "Riesgo", profesion: "Prueba", imagen: "javascript:alert(1)" }]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    expect(screen.getByRole("heading", { name: "Eva Riesgo" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Avatar de Eva Riesgo" })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);
  });

  it("mantiene el foco en el diálogo y lo devuelve al cancelar o eliminar", async () => {
    render(<App />);
    const origen = screen.getByRole("button", { name: "Eliminar Matías Palomeque" });
    origen.focus();
    fireEvent.click(origen);
    const dialogo = screen.getByRole("dialog");
    const cancelar = screen.getByRole("button", { name: "Cancelar" });
    const confirmar = screen.getByRole("button", { name: "Confirmar eliminación" });

    expect(dialogo).toHaveAccessibleDescription(/Matías Palomeque/);
    expect(cancelar).toHaveFocus();
    fireEvent.keyDown(dialogo, { key: "Tab" });
    expect(confirmar).toHaveFocus();
    fireEvent.keyDown(dialogo, { key: "Tab", shiftKey: true });
    expect(cancelar).toHaveFocus();
    fireEvent(dialogo, new Event("cancel", { cancelable: true, bubbles: true }));
    expect(origen).toHaveFocus();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    fireEvent.click(origen);
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Confirmar eliminación" })); });
    expect(screen.getByRole("heading", { name: "Tarjetas" })).toHaveFocus();
    expect(screen.getByText("Tarjeta eliminada.")).toBeInTheDocument();
  });

  it("conserva el formulario y los datos guardados si falla una creación por cuota", async () => {
    const guardado = JSON.stringify([referencia]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    const escritura = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Sin espacio", "QuotaExceededError");
    });

    completarTarjeta("Ana", "Paz", "Profesora", "https://example.test/foto");
    const formulario = screen.getByRole("form", { name: "Formulario de tarjeta" });
    await ejecutar(() => { fireEvent.submit(formulario); });
    expect(screen.getByRole("alert")).toHaveTextContent(/no hay espacio/i);
    expect(screen.getByLabelText("Nombre")).toHaveValue("Ana");
    expect(screen.getByLabelText("URL de imagen (opcional)")).toHaveValue("https://example.test/foto");
    expect(screen.queryByText("Tarjeta creada.")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);

    escritura.mockRestore();
    await ejecutar(() => { fireEvent.submit(formulario); });
    expect(screen.getByText("Tarjeta creada.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("conserva los datos cuando fallan la edición o la eliminación", async () => {
    const guardado = JSON.stringify([referencia]);
    window.localStorage.setItem(STORAGE_KEY, guardado);
    render(<App />);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Sin permiso", "SecurityError");
    });
    fireEvent.click(screen.getByRole("button", { name: "Editar María José Pérez" }));
    fireEvent.change(screen.getByLabelText("Profesión"), { target: { value: "Analista" } });
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });
    expect(screen.getByRole("alert")).toHaveTextContent(/no se pudieron guardar/i);
    expect(screen.getByLabelText("Profesión")).toHaveValue("Analista");
    expect(screen.queryByText("Cambios guardados.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    fireEvent.click(screen.getByRole("button", { name: "Eliminar María José Pérez" }));
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Confirmar eliminación" })); });
    expect(screen.getByRole("dialog")).toHaveTextContent(/no se pudieron guardar/i);
    expect(screen.queryByText("Tarjeta eliminada.")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);
  });

  it.each(["{json incompleto", JSON.stringify([referencia, { id: "inválido" }])])(
    "mantiene intacto el almacenamiento incompatible y avisa al intentar guardar",
    async (guardado) => {
      window.localStorage.setItem(STORAGE_KEY, guardado);
      render(<App />);
      expect(screen.getByRole("alert")).toHaveTextContent(/suspendió el guardado/i);
      completarTarjeta("Ana", "Paz", "Profesora");
      fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" }));
      expect(window.localStorage.getItem(STORAGE_KEY)).toBe(guardado);
      expect(screen.queryByText("Tarjeta creada.")).not.toBeInTheDocument();
    },
  );

  it("avisa si localStorage no puede leerse", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation((clave) => {
      if (clave === STORAGE_KEY) throw new DOMException("Sin permiso", "SecurityError");
      return null;
    });
    render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent(/no se pudieron leer/i);
    expect(screen.getByRole("heading", { name: "Matías Palomeque" })).toBeInTheDocument();
  });

  it("detecta cambios en otra pestaña antes de escribir", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([referencia]));
    render(<App />);
    const nuevo = JSON.stringify([referencia, otraTarjeta]);
    window.localStorage.setItem(STORAGE_KEY, nuevo);
    completarTarjeta("Lucía", "Gómez", "Desarrolladora");
    await ejecutar(() => { fireEvent.click(screen.getByRole("button", { name: "Crear tarjeta" })); });
    expect(screen.getByRole("alert")).toHaveTextContent(/otra pestaña/i);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(nuevo);
  });

  it("alterna el tema y mantiene oculto el retorno al inicio al comenzar", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Cambiar a modo/ }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.querySelector(".scroll-to-top")).toHaveAttribute("aria-hidden", "true");
  });
});
