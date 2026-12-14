/**
 * Archivo: validacionTarjetas.test.ts.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { describe, expect, it } from "vitest";
import { normalizarTarjeta, validarTarjeta, validarUrlImagen } from "./validacionTarjetas";

const tarjeta = { nombre: "Ana", apellido: "Paz", profesion: "Desarrolladora", imagen: "" };

describe("Nombres y apellidos", () => {
  it.each(["A", "Matías", "María José", "De la Cruz", "O'Connor", "Ana-María", "Müller", "王", "Олексій", "D’Arcy", "A".repeat(50)])(
    "acepta %s en ambos campos",
    (valor) => {
      const { nombre, apellido } = validarTarjeta({ ...tarjeta, nombre: valor, apellido: valor });
      expect(nombre).toBeUndefined();
      expect(apellido).toBeUndefined();
    },
  );

  it.each([
    ["", /ingresá/i], ["   ", /ingresá/i], ["Matias123", /números/], ["123456", /números/],
    ["@Matias", /letras/], ["Matias!!!", /letras/], ["Matías 😂", /letras/], ["---", /letras/],
    ["O''Connor", /letras/], ["Ana--María", /letras/], ["Ana - María", /letras/], ["-Ana", /letras/],
    ["Ana-", /letras/], ["A".repeat(51), /50/], ["Ana\nMaría", /control/],
  ])("rechaza %s en ambos campos con un error específico", (valor, mensaje) => {
    const errores = validarTarjeta({ ...tarjeta, nombre: valor, apellido: valor });
    expect(errores.nombre).toMatch(mensaje);
    expect(errores.apellido).toMatch(mensaje);
  });

  it("normaliza espacios y Unicode sin alterar la capitalización", () => {
    expect(normalizarTarjeta({ ...tarjeta, nombre: "  Mari\u0301a    JOSE  ", apellido: "  De\u00a0 la Cruz ", profesion: "  Analista  de   sistemas " })).toMatchObject({
      nombre: "María JOSE", apellido: "De la Cruz", profesion: "Analista de sistemas",
    });
  });
});

describe("Profesiones", () => {
  it.each(["Desarrollador C++", "Diseñador 3D", "Técnico IT", "Analista de sistemas", "I+D", "AB", "A".repeat(80)])(
    "acepta %s",
    (profesion) => expect(validarTarjeta({ ...tarjeta, profesion }).profesion).toBeUndefined(),
  );
  it.each([
    ["", /ingresá/i], ["   ", /ingresá/i], ["A", /entre 2 y 80/], ["A".repeat(81), /entre 2 y 80/],
    ["123456", /letra/], ["+++", /letra/], ["Diseñador 😂", /símbolos/],
    ["Analista\nIT", /control/], ["Analista\tIT", /control/], ["Analista\u200b IT", /control/],
  ])("rechaza %s", (profesion, mensaje) => {
    expect(validarTarjeta({ ...tarjeta, profesion }).profesion).toMatch(mensaje);
  });
});

describe("URL de imagen", () => {
  it.each(["", "  ", "  https://example.test/api/photo?id=10  ", "HTTPS://example.test/avatar", "https://example.test/" + "x".repeat(2027)])(
    "acepta una URL HTTPS dinámica o un campo vacío",
    (imagen) => expect(validarUrlImagen(imagen)).toBeUndefined(),
  );
  it.each([
    ["http://example.test/avatar", /HTTPS/], ["file:///C:/foto.png", /HTTPS/],
    ["ftp://example.test/x", /HTTPS/], ["javascript:alert(1)", /HTTPS/],
    ["data:image/png;base64,YWJj", /HTTPS/], ["/perfil-matias.png", /HTTPS/],
    ["https://", /válida/], ["https://a b", /espacios/],
    ["https://user:pass@example.test", /credenciales/],
    ["https://example.test/\ntest", /control/], ["https://example.test/" + "x".repeat(2028), /2048/],
  ])("rechaza una URL inválida con un error específico", (imagen, mensaje) => {
    expect(validarUrlImagen(imagen)).toMatch(mensaje);
  });
});
