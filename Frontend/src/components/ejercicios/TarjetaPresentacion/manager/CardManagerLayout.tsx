import { Link, Outlet } from "react-router-dom";
import { useCardManager } from "./useCardManager";

export default function CardManagerLayout() {
  const { storageWarning, operationError, clearError } = useCardManager();
  return <>
    <header className="card-manager__header">
      <div><p className="card-manager__eyebrow">Ejercicio 2 · Props y persistencia</p><p className="card-manager__brand">Mis tarjetas</p></div>
      <Link className="card-manager__back-link" to="/">Volver al inicio</Link>
    </header>
    <div className="card-manager__notices" aria-live="polite">
      {storageWarning && <p className="card-manager__notice card-manager__notice--info" role="status">{storageWarning}</p>}
      {operationError && <div className="card-manager__notice card-manager__notice--error" role="alert"><span>{operationError}</span><button type="button" aria-label="Cerrar aviso" onClick={clearError}>×</button></div>}
    </div>
    <Outlet />
  </>;
}
