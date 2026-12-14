import { FormEvent, useState } from "react";
import { Task } from "../../../types";

interface EdicionTareaFormProps {
  tarea: Task;
  onGuardar: (id: string, texto: string) => boolean;
  onCancelar: () => void;
}

function EdicionTareaForm({ tarea, onGuardar, onCancelar }: EdicionTareaFormProps) {
  const [texto, setTexto] = useState(tarea.texto);

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onGuardar(tarea.id, texto);
  }

  return (
    <form className="lista-tareas__edicion" onSubmit={manejarEnvio} noValidate>
      <label htmlFor={`editar-tarea-${tarea.id}`}>Editar tarea</label>
      <div className="lista-tareas__entrada">
        <input
          id={`editar-tarea-${tarea.id}`}
          type="text"
          value={texto}
          maxLength={120}
          onChange={(event) => setTexto(event.target.value)}
        />
        <button className="lista-tareas__boton" type="submit">Guardar</button>
        <button className="lista-tareas__boton lista-tareas__boton--secundario" type="button" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}

export default EdicionTareaForm;
