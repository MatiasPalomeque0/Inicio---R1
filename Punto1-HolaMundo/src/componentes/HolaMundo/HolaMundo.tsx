/**
 * Archivo: HolaMundo.tsx
 * Proyecto: R1 Punto 1.
 * Propósito: mostrar el saludo y alternar los cinco estilos predefinidos.
 */
import { useState } from "react";
import "./HolaMundo.css";

const estilos = [
  { nombre: "Clásico", clase: "clasico" },
  { nombre: "Moderno", clase: "moderno" },
  { nombre: "Minimalista", clase: "minimalista" },
  { nombre: "Retro", clase: "retro" },
  { nombre: "Creativo", clase: "creativo" },
];

function HolaMundo() {
  const [indice, setIndice] = useState(0);
  const estilo = estilos[indice];

  return (
    <section className="hola-mundo" aria-labelledby="titulo-hola">
      <div className={`hola-mundo__tarjeta hola-mundo__tarjeta--${estilo.clase}`}>
        <h2 id="titulo-hola" className="hola-mundo__saludo">
          <span>¡Hola,</span>{" "}<span>mundo!</span>
        </h2>
      </div>
      <p className="hola-mundo__estado" role="status">
        <span>{estilo.nombre}</span>
        <span aria-hidden="true"> · </span>
        <span>{indice + 1} de {estilos.length}</span>
      </p>
      <button
        className="hola-mundo__boton"
        type="button"
        onClick={() => setIndice((actual) => (actual + 1) % estilos.length)}
      >
        Cambiar estilo
      </button>
    </section>
  );
}

export default HolaMundo;
