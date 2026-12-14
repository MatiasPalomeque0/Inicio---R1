/**
 * Archivo: ImagenPerfil.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useState } from "react";

interface ImagenPerfilProps {
  origen: string;
  alt: string;
  nombreAvatar: string;
  className: string;
  aviso?: string;
}

function ImagenPerfil({ origen, alt, nombreAvatar, className, aviso }: ImagenPerfilProps) {
  const [fallo, setFallo] = useState(false);

  if (origen && !fallo) {
    return <img className={className} src={origen} alt={alt} referrerPolicy="no-referrer" onError={() => setFallo(true)} />;
  }

  return (
    <>
      <svg className={`${className} avatar-perfil`} viewBox="0 0 64 64" role="img" aria-label={nombreAvatar}>
        <circle cx="32" cy="32" r="30" fill="var(--r1-avatar-bg)" stroke="var(--r1-panel-border)" strokeWidth="1.5" />
        <circle cx="32" cy="24" r="9" fill="currentColor" />
        <path d="M15 46a17 17 0 0 1 34 0v2H15z" fill="currentColor" />
      </svg>
      {(fallo || aviso) && <small className="imagen-perfil__aviso" role="status">{aviso ?? "La imagen no está disponible. Se muestra el avatar."}</small>}
    </>
  );
}

export default ImagenPerfil;
