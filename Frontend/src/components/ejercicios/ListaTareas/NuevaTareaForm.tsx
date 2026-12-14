import { FormEvent, useState } from "react";

interface NuevaTareaFormProps {
  onAgregar: (texto: string) => boolean;
}

function NuevaTareaForm({ onAgregar }: NuevaTareaFormProps) {
  const [texto, setTexto] = useState("");

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAgregar(texto)) setTexto("");
  }

  return (
    <form className="lista-tareas__formulario" onSubmit={manejarEnvio} noValidate>
      <label htmlFor="nueva-tarea">Nueva tarea</label>
      <div className="lista-tareas__entrada">
        <input
          id="nueva-tarea"
          type="text"
          value={texto}
          maxLength={120}
          placeholder="Ej.: practicar componentes"
          onChange={(event) => setTexto(event.target.value)}
        />
        <button className="lista-tareas__boton" type="submit">Agregar tarea</button>
      </div>
      <small className="lista-tareas__contador-caracteres">{texto.length}/120</small>
    </form>
  );
}

export default NuevaTareaForm;
