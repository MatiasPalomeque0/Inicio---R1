/**
 * Archivo: Aplicacion.test.tsx.
 * Proyecto: Punto3-Contador.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./Aplicacion";
import Contador from "./componentes/Contador/Contador";

const valor = () => screen.getByRole("status");
const sumar = () => screen.getByRole("button", { name: "Incrementar contador" });
const restar = () => screen.getByRole("button", { name: "Decrementar contador" });
const reiniciar = () => screen.getByRole("button", { name: "Reiniciar contador" });

describe("Punto 3 - Contador", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("muestra el título y empieza en cero con los tres botones", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "R1 - Contador", level: 1 })).toBeInTheDocument();
    expect(screen.queryByText("Trabajo práctico R1 · Punto 3")).not.toBeInTheDocument();
    expect(screen.queryByText("El valor se mantiene en el estado de React.")).not.toBeInTheDocument();
    expect(valor()).toHaveTextContent(/^0$/);
    expect(valor()).toHaveAttribute("data-signo", "cero");
    expect(valor()).toHaveAttribute("aria-live", "polite");
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(sumar()).toBeEnabled();
    expect(restar()).toBeEnabled();
    expect(reiniciar()).toBeDisabled();
  });

  it("suma y resta una unidad, incluyendo valores negativos", () => {
    render(<App />);
    fireEvent.click(sumar());
    expect(valor()).toHaveTextContent(/^1$/);
    expect(valor()).toHaveAttribute("data-signo", "positivo");
    fireEvent.click(restar());
    expect(valor()).toHaveTextContent(/^0$/);
    fireEvent.click(restar());
    expect(valor()).toHaveTextContent(/^-1$/);
    expect(valor()).toHaveAttribute("data-signo", "negativo");
  });

  it.each(["Incrementar contador", "Decrementar contador"])("reinicia desde valores de %s", (accion) => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: accion }));
    expect(reiniciar()).toBeEnabled();
    fireEvent.click(reiniciar());
    expect(valor()).toHaveTextContent(/^0$/);
    expect(reiniciar()).toBeDisabled();
  });

  it("aplica pulsaciones agrupadas sin perder actualizaciones", () => {
    render(<App />);
    const aumentar = sumar();
    const disminuir = restar();
    act(() => {
      for (let i = 0; i < 100; i++) aumentar.click();
      for (let i = 0; i < 250; i++) disminuir.click();
    });
    expect(valor()).toHaveTextContent(/^-150$/);
  });

  it.each([
    { limite: Number.MAX_SAFE_INTEGER, accion: "Incrementar contador", opuesta: "Decrementar contador", direccion: 1 },
    { limite: Number.MIN_SAFE_INTEGER, accion: "Decrementar contador", opuesta: "Incrementar contador", direccion: -1 },
  ])("protege el límite $limite en el control y en una ráfaga de eventos", ({ limite, accion, opuesta, direccion }) => {
    render(<Contador valorInicial={limite - 2 * direccion} />);
    const haciaLimite = screen.getByRole("button", { name: accion });
    const haciaCentro = screen.getByRole("button", { name: opuesta });
    expect(haciaLimite).toBeEnabled();
    expect(haciaCentro).toBeEnabled();
    act(() => {
      for (let i = 0; i < 20; i++) haciaLimite.click();
    });
    expect(valor().textContent).toBe(String(limite));
    expect(haciaLimite).toBeDisabled();
    fireEvent.click(haciaLimite);
    expect(valor().textContent).toBe(String(limite));
    fireEvent.click(haciaCentro);
    expect(valor().textContent).toBe(String(limite - direccion));
    expect(haciaLimite).toBeEnabled();
  });

  it("mantiene el valor al alternar el tema", () => {
    render(<App />);
    fireEvent.click(restar());
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo oscuro" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem("r1-punto3-theme")).toBe("dark");
    expect(valor()).toHaveTextContent(/^-1$/);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo claro" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(valor()).toHaveTextContent(/^-1$/);
  });

  it("arranca de nuevo en cero al montar y mantiene oculto el retorno al inicio sin desplazamiento", () => {
    const { unmount } = render(<App />);
    fireEvent.click(sumar());
    unmount();
    render(<App />);
    expect(valor()).toHaveTextContent(/^0$/);
    expect(document.querySelector(".scroll-to-top")).toHaveAttribute("aria-hidden", "true");
  });
});
