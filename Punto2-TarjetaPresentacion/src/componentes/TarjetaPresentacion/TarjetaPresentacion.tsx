/**
 * Archivo: TarjetaPresentacion.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { esImagenLocalGuardada, validarUrlImagen } from "../../utilidades/validacionTarjetas";
import ImagenPerfil from "../ImagenPerfil/ImagenPerfil";
import "./TarjetaPresentacion.css";

export interface TarjetaPresentacionProps {
  id: string;
  nombre: string;
  apellido: string;
  profesion: string;
  imagen: string;
  onEditar: (id: string) => void;
  onEliminar: (id: string, boton: HTMLButtonElement) => void;
}

/** Muestra los datos de una tarjeta recibidos por props. */
function TarjetaPresentacion({ id, nombre, apellido, profesion, imagen, onEditar, onEliminar }: TarjetaPresentacionProps) {
  const nombreCompleto = `${nombre} ${apellido}`;
  const origen = imagen.trim();
  const imagenBloqueada = Boolean(origen && !esImagenLocalGuardada(origen) && validarUrlImagen(origen));

  return (
    <article className="tarjeta" aria-labelledby={`nombre-persona-${id}`}>
      <ImagenPerfil
        key={origen}
        origen={imagenBloqueada ? "" : origen}
        aviso={imagenBloqueada ? "La imagen guardada no está disponible. Ingresá una URL HTTPS al editar." : undefined}
        alt={`Foto de ${nombreCompleto}`}
        nombreAvatar={`Avatar de ${nombreCompleto}`}
        className="tarjeta__imagen"
      />
      <div className="tarjeta__contenido">
        <h2 className="tarjeta__nombre" id={`nombre-persona-${id}`}>{nombreCompleto}</h2>
        <p className="tarjeta__profesion">{profesion}</p>
        <div className="tarjeta__acciones">
          <button type="button" onClick={() => onEditar(id)} aria-label={`Editar ${nombreCompleto}`}>Editar</button>
          <button type="button" className="tarjeta__eliminar" onClick={(evento) => onEliminar(id, evento.currentTarget)} aria-label={`Eliminar ${nombreCompleto}`}>Eliminar</button>
        </div>
      </div>
    </article>
  );
}

export default TarjetaPresentacion;
