/**
 * Archivo: FormularioTarjeta.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from "react";
import type { DatosTarjeta, ErroresTarjeta } from "../../tipos/tarjetas";
import { prepararImagenLocal } from "../../utilidades/imagenLocal";
import { esImagenLocalGuardada, normalizarTarjeta, tieneCaracteresDeControl, validarTarjeta, validarUrlImagen } from "../../utilidades/validacionTarjetas";
import ImagenPerfil from "../ImagenPerfil/ImagenPerfil";
import "./FormularioTarjeta.css";

interface FormularioTarjetaProps {
  modo: "alta" | "edicion";
  datosIniciales?: DatosTarjeta;
  onGuardar: (datos: DatosTarjeta) => Promise<string | undefined>;
  onCancelar?: () => void;
}

const datosVacios: DatosTarjeta = { nombre: "", apellido: "", profesion: "", imagen: "" };
const campos = [
  ["nombre", "Nombre"],
  ["apellido", "Apellido"],
  ["profesion", "Profesión"],
] as const;

function quitarErrorPegado(errores: ErroresTarjeta, campo: keyof DatosTarjeta): ErroresTarjeta {
  if (!errores[campo]) return errores;
  const siguientes = { ...errores };
  delete siguientes[campo];
  return siguientes;
}

function FormularioTarjeta({ modo, datosIniciales = datosVacios, onGuardar, onCancelar }: FormularioTarjetaProps) {
  const imagenInicial = datosIniciales.imagen.trim();
  const localInicial = esImagenLocalGuardada(imagenInicial) ? imagenInicial : "";
  const [datos, setDatos] = useState<DatosTarjeta>(() => ({ ...datosIniciales, imagen: localInicial ? "" : imagenInicial }));
  const [imagenLocal, setImagenLocal] = useState(localInicial);
  const [urlPrevia, setUrlPrevia] = useState(() => localInicial || validarUrlImagen(imagenInicial) ? "" : imagenInicial);
  const [errores, setErrores] = useState<ErroresTarjeta>({});
  const [pegadosRechazados, setPegadosRechazados] = useState<ErroresTarjeta>({});
  const [errorArchivo, setErrorArchivo] = useState("");
  const [errorGuardado, setErrorGuardado] = useState<string>();
  const [leyendoArchivo, setLeyendoArchivo] = useState(false);
  const [formularioBloqueado, setFormularioBloqueado] = useState(false);
  const envioEnCurso = useRef(false);
  const desbloqueo = useRef<number>(undefined);
  const seleccion = useRef(0);
  const inputArchivo = useRef<HTMLInputElement>(null);
  const inputUrl = useRef<HTMLInputElement>(null);

  useEffect(() => () => window.clearTimeout(desbloqueo.current), []);

  const actualizarCampo = (campo: keyof DatosTarjeta, valor: string) => {
    const siguientes = { ...datos, [campo]: valor };
    setDatos(siguientes);
    setPegadosRechazados((actuales) => quitarErrorPegado(actuales, campo));
    setErrores((actuales) => actuales[campo] ? { ...actuales, [campo]: validarTarjeta(siguientes)[campo] } : actuales);
    setErrorGuardado(undefined);
  };

  const limpiarArchivo = () => {
    seleccion.current++;
    if (inputArchivo.current) inputArchivo.current.value = "";
    setErrorArchivo("");
    setLeyendoArchivo(false);
  };

  const actualizarUrl = (valor: string) => {
    limpiarArchivo();
    setImagenLocal("");
    setUrlPrevia("");
    actualizarCampo("imagen", valor);
  };

  const validarUrlAlSalir = () => {
    const error = validarUrlImagen(datos.imagen);
    setErrores((actuales) => ({ ...actuales, imagen: pegadosRechazados.imagen ?? (datos.imagen === imagenInicial ? undefined : error) }));
    setUrlPrevia(error ? "" : datos.imagen.trim());
  };

  const quitarImagen = () => {
    actualizarUrl("");
    inputUrl.current?.focus();
  };

  const manejarArchivo = async (archivo: File | undefined) => {
    if (!archivo) return;
    const revision = ++seleccion.current;
    setLeyendoArchivo(true);
    setErrorArchivo("");
    setErrorGuardado(undefined);

    const resultado = await prepararImagenLocal(archivo);
    if (revision !== seleccion.current) return;
    setLeyendoArchivo(false);
    if (resultado.error !== undefined) {
      setErrorArchivo(resultado.error);
      return;
    }

    setImagenLocal(resultado.imagen);
    setDatos((actuales) => ({ ...actuales, imagen: "" }));
    setUrlPrevia("");
    setPegadosRechazados((actuales) => quitarErrorPegado(actuales, "imagen"));
    setErrores((actuales) => ({ ...actuales, imagen: undefined }));
  };

  const pegarTexto = (evento: React.ClipboardEvent<HTMLInputElement>, campo: keyof DatosTarjeta) => {
    const texto = evento.clipboardData.getData("text");
    if (!tieneCaracteresDeControl(texto)) {
      if (pegadosRechazados[campo]) {
        const { selectionStart, selectionEnd, value } = evento.currentTarget;
        const entrada = value.slice(0, selectionStart ?? value.length) + texto + value.slice(selectionEnd ?? value.length);
        setPegadosRechazados((actuales) => quitarErrorPegado(actuales, campo));
        setErrores((actuales) => ({ ...actuales, [campo]: validarTarjeta({ ...datos, [campo]: entrada })[campo] }));
      }
      return;
    }
    evento.preventDefault();
    const error = validarTarjeta({ ...datos, [campo]: texto })[campo];
    setPegadosRechazados((actuales) => ({ ...actuales, [campo]: error }));
    setErrores((actuales) => ({ ...actuales, [campo]: error }));
  };

  const enviarFormulario = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (envioEnCurso.current || leyendoArchivo) return;
    const formulario = evento.currentTarget;
    const erroresValidacion = {
      ...validarTarjeta({ ...datos, imagen: datos.imagen === imagenInicial ? "" : datos.imagen }),
      ...pegadosRechazados,
    };
    setErrores(erroresValidacion);
    const primerError = Object.entries(erroresValidacion).find(([, error]) => error)?.[0];
    if (primerError) {
      (formulario.elements.namedItem(primerError) as HTMLInputElement | null)?.focus();
      return;
    }
    if (errorArchivo) {
      inputArchivo.current?.focus();
      return;
    }

    envioEnCurso.current = true;
    setFormularioBloqueado(true);
    const error = await onGuardar({ ...normalizarTarjeta(datos), imagen: imagenLocal || datos.imagen.trim() });
    setErrorGuardado(error);
    if (error) {
      setFormularioBloqueado(false);
      envioEnCurso.current = false;
      return;
    }
    if (modo === "edicion") return;

    setDatos(datosVacios);
    setImagenLocal("");
    setUrlPrevia("");
    limpiarArchivo();
    desbloqueo.current = window.setTimeout(() => {
      envioEnCurso.current = false;
      setFormularioBloqueado(false);
    }, 400);
  };

  const vistaPrevia = imagenLocal || urlPrevia;
  const imagenAnteriorInsegura = Boolean(datos.imagen && datos.imagen === imagenInicial && validarUrlImagen(imagenInicial));

  return (
    <section className="formulario-tarjeta" aria-labelledby="titulo-formulario-tarjeta">
      <h2 id="titulo-formulario-tarjeta">{modo === "alta" ? "Nueva tarjeta" : "Editar tarjeta"}</h2>

      <form onSubmit={enviarFormulario} noValidate aria-label="Formulario de tarjeta" aria-describedby={errorGuardado ? "error-guardar-tarjeta" : undefined}>
        {campos.map(([campo, etiqueta]) => (
          <div key={campo} className="formulario-tarjeta__campo">
            <label htmlFor={`tarjeta-${campo}`}>{etiqueta}</label>
            <input
              id={`tarjeta-${campo}`}
              name={campo}
              required
              value={datos[campo]}
              onChange={(evento) => actualizarCampo(campo, evento.target.value)}
              onBlur={() => setErrores((actuales) => ({ ...actuales, [campo]: validarTarjeta(datos)[campo] }))}
              onPaste={(evento) => pegarTexto(evento, campo)}
              aria-invalid={Boolean(errores[campo])}
              aria-describedby={errores[campo] ? `error-${campo}` : undefined}
            />
            {errores[campo] && <small id={`error-${campo}`} className="formulario-tarjeta__error" role="alert">{errores[campo]}</small>}
          </div>
        ))}
        <div className="formulario-tarjeta__campo">
          <label htmlFor="tarjeta-imagen">URL de imagen (opcional)</label>
          <input
            id="tarjeta-imagen"
            name="imagen"
            ref={inputUrl}
            inputMode="url"
            value={datos.imagen}
            onChange={(evento) => actualizarUrl(evento.target.value)}
            onBlur={validarUrlAlSalir}
            onPaste={(evento) => pegarTexto(evento, "imagen")}
            placeholder="https://..."
            aria-invalid={Boolean(errores.imagen)}
            aria-describedby={errores.imagen ? "error-imagen" : undefined}
          />
          {errores.imagen && <small id="error-imagen" className="formulario-tarjeta__error" role="alert">{errores.imagen}</small>}
        </div>
        <div className="formulario-tarjeta__campo">
          <label htmlFor="tarjeta-archivo">Seleccionar imagen local</label>
          <input
            id="tarjeta-archivo"
            ref={inputArchivo}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.gif"
            onChange={(evento) => void manejarArchivo(evento.target.files?.[0])}
            aria-invalid={Boolean(errorArchivo)}
            aria-describedby={errorArchivo ? "formatos-imagen error-archivo" : "formatos-imagen"}
          />
          <small id="formatos-imagen" className="formulario-tarjeta__ayuda">PNG, JPG, JPEG, WEBP o GIF · Hasta 1,5 MB.</small>
          {leyendoArchivo && <small role="status">Comprobando imagen…</small>}
          {errorArchivo && <small id="error-archivo" className="formulario-tarjeta__error" role="alert">{errorArchivo}</small>}
          {errorArchivo && <button type="button" className="formulario-tarjeta__cancelar" onClick={limpiarArchivo}>Descartar archivo</button>}
          {(imagenLocal || datos.imagen) && <button type="button" className="formulario-tarjeta__cancelar" onClick={quitarImagen}>Quitar imagen</button>}
        </div>
        {errorGuardado && <p id="error-guardar-tarjeta" className="formulario-tarjeta__error-guardado" role="alert">{errorGuardado}</p>}
        <div className="formulario-tarjeta__acciones">
          <button type="submit" disabled={formularioBloqueado || leyendoArchivo}>{modo === "alta" ? "Crear tarjeta" : "Guardar cambios"}</button>
          {modo === "edicion" && <button type="button" className="formulario-tarjeta__cancelar" onClick={onCancelar}>Cancelar</button>}
        </div>
        {(vistaPrevia || imagenAnteriorInsegura) && (
          <div className="formulario-tarjeta__previa">
            <ImagenPerfil
              key={vistaPrevia}
              origen={vistaPrevia}
              alt="Vista previa de la tarjeta"
              nombreAvatar="Avatar de vista previa"
              className="formulario-tarjeta__vista-previa"
              aviso={imagenAnteriorInsegura ? "La URL guardada no es una imagen HTTPS válida." : undefined}
            />
          </div>
        )}
      </form>
    </section>
  );
}

export default FormularioTarjeta;
