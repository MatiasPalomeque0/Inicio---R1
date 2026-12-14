interface ResumenTareasProps {
  total: number;
  completadas: number;
}

function ResumenTareas({ total, completadas }: ResumenTareasProps) {
  return (
    <div className="lista-tareas__resumen" aria-label="Resumen de tareas">
      <div><strong data-testid="tareas-total">{total}</strong><span>Total</span></div>
      <div><strong data-testid="tareas-completadas">{completadas}</strong><span>Completadas</span></div>
      <div><strong data-testid="tareas-pendientes">{total - completadas}</strong><span>Pendientes</span></div>
    </div>
  );
}

export default ResumenTareas;
