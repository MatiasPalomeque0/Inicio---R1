import { Link, Outlet } from "react-router-dom";
import { useTaskManager } from "./useTaskManager";

function TaskManagerLayout() {
  const { storageWarning, operationError, clearError } = useTaskManager();

  return (
    <>
      <header className="task-manager__header">
        <div>
          <p className="task-manager__eyebrow">Ejercicio 4 · gestor persistente</p>
          <p className="task-manager__brand">Listas y tareas</p>
        </div>
        <Link className="task-manager__back-link" to="/">Volver al inicio</Link>
      </header>
      <div className="task-manager__notices" aria-live="polite">
        {storageWarning && <p className="task-manager__notice task-manager__notice--info" role="status">{storageWarning}</p>}
        {operationError && (
          <div className="task-manager__notice task-manager__notice--error" role="alert">
            <span>{operationError}</span>
            <button type="button" onClick={clearError} aria-label="Cerrar aviso">×</button>
          </div>
        )}
      </div>
      <Outlet />
    </>
  );
}

export default TaskManagerLayout;
