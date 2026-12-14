/**
 * Archivo: Aplicacion.test.tsx.
 * Proyecto: Punto5-Formulario.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./Aplicacion";

const input = () => screen.getByRole("textbox", { name: "Nombre" });
const saludar = () => fireEvent.click(screen.getByRole("button", { name: "Saludar" }));
const reiniciar = () => fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
const escribir = (value: string) => fireEvent.change(input(), { target: { value } });
const respuesta = () => screen.getByRole("status");

describe("R1 - Formulario", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    vi.spyOn(Date.prototype, "getHours").mockReturnValue(9);
  });

  afterEach(() => vi.restoreAllMocks());

  it("inicia vacío, con un campo, dos acciones y una región de saludo sin contenido", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("R1 - Formulario");
    expect(input()).toHaveAttribute("placeholder", "Ingresá tu nombre");
    expect(input()).toHaveValue("");
    expect(input()).toBeRequired();
    expect(respuesta()).toBeEmptyDOMElement();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Saludar" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Reiniciar" })).toBeVisible();
  });

  it("normaliza el saludo sin reescribir el borrador ni la capitalización", () => {
    render(<App />);
    escribir("  mARÍA    José  ");
    expect(respuesta()).toBeEmptyDOMElement();
    saludar();
    expect(respuesta()).toHaveTextContent("¡Buenos días, mARÍA José!");
    expect(input()).toHaveValue("  mARÍA    José  ");
  });

  it("asocia el error de vacío, conserva su valor y vuelve a enfocar el campo", () => {
    render(<App />);
    saludar();
    expect(screen.getByRole("alert")).toHaveTextContent("Ingresá tu nombre.");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAccessibleDescription("Ingresá tu nombre.");
    expect(input()).toHaveFocus();
    escribir("  ");
    expect(input()).toHaveValue("  ");
    escribir("Matías2");
    expect(screen.getByRole("alert")).toHaveTextContent("El nombre no puede contener números.");
    escribir("Matías");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input()).not.toHaveAttribute("aria-invalid");
  });

  it("no actualiza el último saludo con un borrador o después de un envío inválido", () => {
    render(<App />);
    escribir("María");
    saludar();
    escribir("Juan");
    expect(respuesta()).toHaveTextContent("¡Buenos días, María!");
    escribir("Juan😂");
    saludar();
    expect(respuesta()).toHaveTextContent("¡Buenos días, María!");
    expect(input()).toHaveValue("Juan😂");
    expect(screen.getByRole("alert")).toHaveTextContent("El nombre contiene caracteres no permitidos.");
    escribir("Juan");
    saludar();
    expect(respuesta()).toHaveTextContent("¡Buenos días, Juan!");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("acepta 50 caracteres y conserva la respuesta al intentar enviar 51", () => {
    render(<App />);
    escribir("á".repeat(50));
    saludar();
    expect(respuesta()).toHaveTextContent("á".repeat(50));
    escribir("á".repeat(51));
    saludar();
    expect(screen.getByRole("alert")).toHaveTextContent("El nombre no puede superar los 50 caracteres.");
    expect(input()).toHaveValue("á".repeat(51));
  });

  it("maneja el evento submit y conserva una sola región al saludar repetidamente", () => {
    render(<App />);
    escribir("O’Connor");
    fireEvent.submit(input().closest("form")!);
    saludar();
    saludar();
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(respuesta()).toHaveTextContent("¡Buenos días, O’Connor!");
    expect(respuesta()).toHaveAttribute("aria-atomic", "true");
  });

  it("rechaza HTML y no crea nodos procedentes del valor ingresado", () => {
    render(<App />);
    const html = "<img src=x onerror=alert(1)>";
    escribir(html);
    saludar();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(input()).toHaveValue(html);
    expect(respuesta()).toBeEmptyDOMElement();
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("rechaza controles pegados que el input nativo podría quitar", () => {
    render(<App />);
    escribir("Ana");
    const pegar = fireEvent.paste(input(), { clipboardData: { getData: () => "María\nJosé" } });
    expect(pegar).toBe(false);
    expect(input()).toHaveValue("Ana");
    expect(screen.getByRole("alert")).toHaveTextContent("El nombre contiene caracteres no permitidos.");
  });

  it("reinicia vacío, con borrador, con error y después de un saludo", () => {
    render(<App />);
    reiniciar();
    expect(input()).toHaveFocus();
    escribir("Borrador");
    reiniciar();
    expect(input()).toHaveValue("");
    escribir("Müller");
    saludar();
    escribir("Müller3");
    saludar();
    reiniciar();
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
    expect(respuesta()).toBeEmptyDOMElement();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("aplica la hora al enviar y el tema puede cambiar sin perder nombre ni saludo", () => {
    render(<App />);
    escribir("Müller");
    saludar();
    vi.mocked(Date.prototype.getHours).mockReturnValue(23);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo oscuro" }));
    expect(input()).toHaveValue("Müller");
    expect(respuesta()).toHaveTextContent("¡Buenos días, Müller!");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    saludar();
    expect(respuesta()).toHaveTextContent("¡Buenas noches, Müller!");
    expect(Object.entries(localStorage)).toEqual([["r1-punto5-theme", "dark"]]);
  });

  it("permite usar y alternar el formulario si localStorage está bloqueado", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Bloqueado", "SecurityError"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Bloqueado", "SecurityError"); });
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo oscuro" }));
    escribir("Ana");
    saludar();
    expect(respuesta()).toHaveTextContent("¡Buenos días, Ana!");
  });
});
