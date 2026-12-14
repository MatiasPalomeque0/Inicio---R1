/**
 * Archivo: usarTarjetas.ts
 * Proyecto: R1 Punto 2.
 * Propósito: coordinar tarjetas, validación de duplicados y persistencia segura.
 */
import { useEffect, useRef, useState } from "react";
import type { DatosTarjeta, Tarjeta } from "../tipos/tarjetas";
import { cargarTarjetas, crearTarjeta, guardarTarjetas, TARJETAS_STORAGE_KEY } from "../utilidades/almacenamientoTarjetas";
import { esTarjetaDuplicada } from "../utilidades/validacionTarjetas";

const CAMBIO_EXTERNO = "Las tarjetas cambiaron en otra pestaña. Revisá los datos y volvé a intentarlo.";
const DUPLICADA = "Ya existe una tarjeta con estos datos";

function mismaTarjeta(a: Tarjeta, b: Tarjeta): boolean {
  return a.id === b.id && a.nombre === b.nombre && a.apellido === b.apellido
    && a.profesion === b.profesion && a.imagen === b.imagen;
}

export function usarTarjetas(tarjetasIniciales: Tarjeta[]) {
  const [carga, setCarga] = useState(() => cargarTarjetas(tarjetasIniciales));
  const revision = useRef(carga.guardado);

  useEffect(() => {
    function sincronizar(evento: StorageEvent) {
      if (evento.key !== TARJETAS_STORAGE_KEY && evento.key !== null) return;
      const actual = cargarTarjetas(tarjetasIniciales);
      revision.current = actual.guardado;
      setCarga(actual);
    }
    window.addEventListener("storage", sincronizar);
    return () => window.removeEventListener("storage", sincronizar);
  }, [tarjetasIniciales]);

  async function persistir(aplicar: (tarjetas: Tarjeta[]) => Tarjeta[] | string): Promise<string | undefined> {
    try {
      // Si el cambio aún no llegó por evento, se presenta antes de continuar.
      const conocida = revision.current;
      const previa = cargarTarjetas(tarjetasIniciales);
      revision.current = previa.guardado;
      setCarga(previa);
      if (previa.mensaje) return previa.mensaje;
      if (previa.guardado !== conocida) return CAMBIO_EXTERNO;

      // localStorage por sí solo no permite una transacción sobre varias pestañas.
      if (!navigator.locks) return "El navegador no permite coordinar el guardado entre pestañas. Los datos se conservaron.";
      return await navigator.locks.request(TARJETAS_STORAGE_KEY, () => {
        const actual = cargarTarjetas(tarjetasIniciales);
        revision.current = actual.guardado;
        setCarga(actual);
        if (actual.mensaje) return actual.mensaje;

        const siguientes = aplicar(actual.tarjetas);
        if (typeof siguientes === "string") return siguientes;
        const guardado = guardarTarjetas(siguientes, actual.guardado);
        if (guardado === undefined) return CAMBIO_EXTERNO;
        revision.current = guardado;
        setCarga({ tarjetas: siguientes, guardado, mensaje: "" });
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "QuotaExceededError") {
        return "No hay espacio para guardar los cambios. Podés intentar con una imagen más pequeña.";
      }
      return "No se pudieron guardar los cambios. Los datos anteriores se conservaron.";
    }
  }

  function operarSobre(esperada: Tarjeta, modificar: (tarjetas: Tarjeta[], actual: Tarjeta) => Tarjeta[] | string) {
    return persistir((tarjetas) => {
      const actual = tarjetas.find(({ id }) => id === esperada.id);
      if (!actual) return "La tarjeta ya no existe. Puede haber sido eliminada en otra pestaña.";
      if (!mismaTarjeta(esperada, actual)) return "La tarjeta cambió en otra pestaña. Revisá la versión actual antes de continuar.";
      return modificar(tarjetas, actual);
    });
  }

  return {
    tarjetas: carga.tarjetas,
    mensajePersistencia: carga.mensaje,
    agregarTarjeta: (datos: DatosTarjeta) => persistir((tarjetas) => {
      if (esTarjetaDuplicada(datos, tarjetas)) return DUPLICADA;
      let nueva = crearTarjeta(datos);
      while (tarjetas.some(({ id }) => id === nueva.id)) nueva = crearTarjeta(datos);
      return [...tarjetas, nueva];
    }),
    actualizarTarjeta: (esperada: Tarjeta, datos: DatosTarjeta) => operarSobre(esperada, (tarjetas, actual) =>
      esTarjetaDuplicada(datos, tarjetas, actual) ? DUPLICADA
        : tarjetas.map((tarjeta) => tarjeta.id === actual.id ? { ...actual, ...datos } : tarjeta)),
    eliminarTarjeta: (esperada: Tarjeta) => operarSobre(esperada, (tarjetas) => tarjetas.filter(({ id }) => id !== esperada.id)),
  };
}
