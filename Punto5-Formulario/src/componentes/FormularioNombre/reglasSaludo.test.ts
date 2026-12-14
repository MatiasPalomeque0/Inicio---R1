/**
 * Archivo: reglasSaludo.test.ts.
 * Proyecto: Punto5-Formulario.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { describe, expect, it } from "vitest";
import { momentoDelDia, validarNombre } from "./reglasSaludo";

describe("Nombres del formulario", () => {
  it.each([
    ["A", "A"], ["Matías", "Matías"], ["  María    José  ", "María José"],
    ["Juan Pablo", "Juan Pablo"], ["Ana-María", "Ana-María"], ["O'Connor", "O'Connor"],
    ["O’Connor", "O’Connor"], ["Müller", "Müller"], ["Jose\u0301 Luis", "José Luis"],
    ["Íñigo", "Íñigo"], ["张伟", "张伟"], ["София", "София"], ["هند", "هند"],
    ["Jean‑Luc", "Jean‑Luc"], ["Ana\u00a0\u2002María", "Ana María"],
    ["Á".repeat(50), "Á".repeat(50)], ["𠮷".repeat(50), "𠮷".repeat(50)],
  ])("acepta y normaliza %s", (entrada, nombre) => {
    expect(validarNombre(entrada)).toEqual({ nombre, error: "" });
  });

  it.each([
    ["", /Ingresá/], ["    ", /Ingresá/], ["\t\t", /caracteres/], ["María\tJosé", /caracteres/],
    ["Ana\nMaría", /caracteres/], ["Ana\u0000", /caracteres/], ["Ana\u200b", /caracteres/],
    ["Ana\ufeff", /caracteres/], ["Ana\u202e", /caracteres/], ["Ana\ufe0f", /caracteres/],
    ["Ana12", /números/], ["123456", /números/], ["Ana٢", /números/], ["AnaⅣ", /números/],
    ["@Ana", /caracteres/], ["Ana!!!", /caracteres/], ["Ana 😂", /caracteres/],
    ["-Ana", /caracteres/], ["Ana-", /caracteres/], ["Ana--María", /caracteres/],
    ["O''Connor", /caracteres/], ["Ana -María", /caracteres/], ["Ana-'María", /caracteres/],
    ["<b>Ana</b>", /caracteres/], ["alert('Ana')", /caracteres/],
    ["A".repeat(51), /50 caracteres/], ["A".repeat(3000), /50 caracteres/],
  ])("rechaza %s con un motivo específico", (entrada, motivo) => {
    expect(validarNombre(entrada).error).toMatch(motivo);
  });
});

describe("Límites del saludo", () => {
  it.each([[0, "noche"], [5, "noche"], [6, "manana"], [11, "manana"], [12, "tarde"], [19, "tarde"], [20, "noche"], [23, "noche"]])(
    "elige el saludo de las %s",
    (hora, momento) => expect(momentoDelDia(hora)).toBe(momento),
  );
});
