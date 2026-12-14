/**
 * Archivo: imagenLocal.ts.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
const TAMANO_MAXIMO_IMAGEN = 1_500_000;

const extensiones = new Map([
  ["png", "image/png"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["webp", "image/webp"],
  ["gif", "image/gif"],
]);

function leerComoDataUrl(archivo: File): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => typeof lector.result === "string" ? resolver(lector.result) : rechazar();
    lector.onerror = () => rechazar();
    lector.onabort = () => rechazar();
    lector.readAsDataURL(archivo);
  });
}

function coincideFirma(datos: string, tipo: string): boolean {
  const inicio = atob(datos.slice(datos.indexOf(",") + 1, datos.indexOf(",") + 17));
  switch (tipo) {
    case "image/png": return inicio.startsWith("\x89PNG\r\n\x1a\n");
    case "image/jpeg": return inicio.startsWith("\xff\xd8\xff");
    case "image/gif": return inicio.startsWith("GIF87a") || inicio.startsWith("GIF89a");
    case "image/webp": return inicio.startsWith("RIFF") && inicio.slice(8, 12) === "WEBP";
    default: return false;
  }
}

type ResultadoImagen = { imagen: string; error?: never } | { imagen?: never; error: string };

export async function prepararImagenLocal(archivo: File): Promise<ResultadoImagen> {
  const extension = archivo.name.split(".").pop()?.toLowerCase() ?? "";
  const tipo = extensiones.get(extension);
  if (!archivo.name.includes(".") || !tipo) return { error: "La extensión debe ser PNG, JPG, JPEG, WEBP o GIF." };
  if (archivo.size === 0) return { error: "El archivo está vacío." };
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) return { error: "La imagen local no puede superar 1,5 MB." };
  if (archivo.type !== tipo) return { error: "El tipo de archivo no coincide con su extensión." };

  let datos: string;
  try {
    datos = await leerComoDataUrl(archivo);
  } catch {
    return { error: "No se pudo leer el archivo seleccionado." };
  }
  if (!coincideFirma(datos, tipo)) return { error: "El contenido no coincide con el formato de imagen." };

  try {
    const imagen = new Image();
    imagen.src = datos;
    await imagen.decode();
    if (imagen.naturalWidth === 0 || imagen.naturalHeight === 0) {
      return { error: "No se pudo abrir la imagen. El archivo puede estar dañado." };
    }
    return { imagen: datos };
  } catch {
    return { error: "No se pudo abrir la imagen. El archivo puede estar dañado." };
  }
}
