/**
 * Archivo: Contador.tsx
 * Proyecto: R1 Punto 3.
 * Propósito: controlar el valor entero, límites seguros y reinicio.
 */
import { useState } from "react";
import "./Contador.css";

function Contador({ valorInicial = 0 }: { valorInicial?: number }) {
  const [contador, setContador] = useState(() => ({
    valor: Number.isSafeInteger(valorInicial) ? valorInicial : 0,
    modificado: false,
  }));
  const { valor, modificado } = contador;
  const texto = String(valor);
  const signo = valor > 0 ? "positivo" : valor < 0 ? "negativo" : "cero";

  const cambiarValor = (delta: -1 | 1) => {
    setContador((actual) => {
      const siguiente = actual.valor + delta;
      return Number.isSafeInteger(siguiente) ? { valor: siguiente, modificado: true } : actual;
    });
  };

  return (
    <section className="contador" aria-labelledby="titulo-contador">
      <h2 id="titulo-contador">Valor actual</h2>
      <p className={`contador__valor${texto.length > 6 ? " contador__valor--largo" : ""}`} data-signo={signo} role="status" aria-live="polite" aria-atomic="true">
        <span key={valor} className={modificado ? "contador__numero--actualizado" : undefined}>{texto}</span>
      </p>
      <div className="contador__acciones">
        <button type="button" aria-label="Decrementar contador" disabled={!Number.isSafeInteger(valor - 1)} onClick={() => cambiarValor(-1)}>−</button>
        <button type="button" aria-label="Incrementar contador" disabled={!Number.isSafeInteger(valor + 1)} onClick={() => cambiarValor(1)}>+</button>
      </div>
      <button
        type="button"
        className="contador__reiniciar"
        aria-label="Reiniciar contador"
        disabled={valor === 0}
        onClick={() => setContador((actual) => actual.valor === 0 ? actual : { valor: 0, modificado: true })}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6" />
        </svg>
        Reiniciar
      </button>
    </section>
  );
}

export default Contador;
