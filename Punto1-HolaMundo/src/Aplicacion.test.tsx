/**
 * Archivo: Aplicacion.test.tsx.
 * Proyecto: Punto1-HolaMundo.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import Aplicacion from "./Aplicacion";

describe("Punto 1 - Hola Mundo", () => {
  beforeEach(() => window.localStorage.clear());

  it("muestra el título, el saludo y un solo control para cambiar el estilo", () => {
    render(<Aplicacion />);
    expect(screen.getAllByRole("heading")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "R1 - Hola Mundo", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¡Hola, mundo!", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Clásico · 1 de 5");
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("recorre los cinco estilos y vuelve al primero", () => {
    render(<Aplicacion />);
    const boton = screen.getByRole("button", { name: "Cambiar estilo" });
    const tarjeta = screen.getByRole("heading", { name: "¡Hola, mundo!" }).parentElement;

    const ciclo = [
      ["Clásico", "clasico", 1],
      ["Moderno", "moderno", 2],
      ["Minimalista", "minimalista", 3],
      ["Retro", "retro", 4],
      ["Creativo", "creativo", 5],
      ["Clásico", "clasico", 1],
    ] as const;

    for (const [paso, [nombre, clase, orden]] of ciclo.entries()) {
      if (paso > 0) fireEvent.click(boton);
      expect(tarjeta).toHaveAttribute("class", `hola-mundo__tarjeta hola-mundo__tarjeta--${clase}`);
      expect(screen.getByRole("status")).toHaveTextContent(`${nombre} · ${orden} de 5`);
    }
  });

  it("mantiene el estilo al alternar el tema y restaura la preferencia al volver", () => {
    window.localStorage.setItem("r1-punto1-theme", "light");
    const { unmount } = render(<Aplicacion />);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar estilo" }));
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo oscuro" }));

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getByRole("status")).toHaveTextContent("Moderno · 2 de 5");
    expect(window.localStorage.getItem("r1-punto1-theme")).toBe("dark");

    unmount();
    render(<Aplicacion />);
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a modo claro" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(window.localStorage.getItem("r1-punto1-theme")).toBe("light");
  });
});
