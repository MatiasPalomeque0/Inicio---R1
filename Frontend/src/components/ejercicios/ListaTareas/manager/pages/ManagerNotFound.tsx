import { Link } from "react-router-dom";

interface ManagerNotFoundProps {
  message?: string;
}

function ManagerNotFound({ message = "La página solicitada no existe." }: ManagerNotFoundProps) {
  return (
    <main className="task-page task-empty" aria-labelledby="manager-not-found-title">
      <h1 id="manager-not-found-title">No encontramos eso</h1>
      <p>{message}</p>
      <Link className="task-button task-button--primary" to="/listas">Volver a mis listas</Link>
    </main>
  );
}

export default ManagerNotFound;
