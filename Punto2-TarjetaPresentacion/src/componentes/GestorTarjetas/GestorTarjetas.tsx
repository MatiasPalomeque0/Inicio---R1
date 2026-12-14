/**
 * Archivo: GestorTarjetas.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from "react";
import type { DatosTarjeta, Tarjeta } from "../../tipos/tarjetas";
import { usarTarjetas } from "../../ganchos/usarTarjetas";
import FormularioTarjeta from "../FormularioTarjeta/FormularioTarjeta";
import TarjetasListado from "../TarjetasListado/TarjetasListado";
import DialogoEliminacion from "./DialogoEliminacion";
import "./GestorTarjetas.css";

interface GestorTarjetasProps {
  tarjetasIniciales: Tarjeta[];
}

function GestorTarjetas({ tarjetasIniciales }: GestorTarjetasProps) {
  const { tarjetas, mensajePersistencia, agregarTarjeta, actualizarTarjeta, eliminarTarjeta } = usarTarjetas(tarjetasIniciales);
  const [tarjetaEnEdicion, setTarjetaEnEdicion] = useState<Tarjeta | null>(null);
  const [tarjetaPendienteEliminar, setTarjetaPendienteEliminar] = useState<Tarjeta | null>(null);
  const [mensaje, setMensaje] = useState("");
  const botonEliminar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const boton = botonEliminar.current;
    if (tarjetaPendienteEliminar || !boton) return;
    const destino = boton.isConnected ? boton : document.getElementById("titulo-listado-tarjetas");
    destino?.focus();
    botonEliminar.current = null;
  }, [tarjetaPendienteEliminar]);

  const guardarTarjeta = async (datos: DatosTarjeta) => {
    setMensaje("");
    const error = await (tarjetaEnEdicion ? actualizarTarjeta(tarjetaEnEdicion, datos) : agregarTarjeta(datos));
    if (error) return error;

    if (tarjetaEnEdicion) setTarjetaEnEdicion((actual) => actual === tarjetaEnEdicion ? null : actual);
    setMensaje(tarjetaEnEdicion ? "Cambios guardados." : "Tarjeta creada.");
  };

  const solicitarEliminacion = (id: string, boton: HTMLButtonElement) => {
    const tarjeta = tarjetas.find((actual) => actual.id === id);
    if (!tarjeta) return;
    botonEliminar.current = boton;
    setTarjetaPendienteEliminar(tarjeta);
    setMensaje("");
  };

  const confirmarEliminacion = async () => {
    if (!tarjetaPendienteEliminar) return;
    const error = await eliminarTarjeta(tarjetaPendienteEliminar);
    if (error) return error;

    setTarjetaEnEdicion((actual) => actual?.id === tarjetaPendienteEliminar.id ? null : actual);
    setTarjetaPendienteEliminar(null);
    setMensaje("Tarjeta eliminada.");
  };

  return (
    <section className="gestor-tarjetas" aria-label="Gestor de tarjetas de presentación">
      <div className="gestor-tarjetas__columna-formulario">
        <FormularioTarjeta
          key={tarjetaEnEdicion?.id ?? "nueva"}
          modo={tarjetaEnEdicion ? "edicion" : "alta"}
          datosIniciales={tarjetaEnEdicion ?? undefined}
          onGuardar={guardarTarjeta}
          onCancelar={() => setTarjetaEnEdicion(null)}
        />
        {mensaje && <p className="gestor-tarjetas__mensaje" role="status">{mensaje}</p>}
        {mensajePersistencia && <p className="gestor-tarjetas__alerta" role="alert">{mensajePersistencia}</p>}
      </div>

      <TarjetasListado tarjetas={tarjetas} onEditar={(id) => setTarjetaEnEdicion(tarjetas.find((tarjeta) => tarjeta.id === id) ?? null)} onEliminar={solicitarEliminacion} />

      {tarjetaPendienteEliminar && (
        <DialogoEliminacion
          nombreCompleto={tarjetaPendienteEliminar.nombre + " " + tarjetaPendienteEliminar.apellido}
          onCancelar={() => setTarjetaPendienteEliminar(null)}
          onConfirmar={confirmarEliminacion}
        />
      )}
    </section>
  );
}

export default GestorTarjetas;
