/** Tema visual compartido por la aplicación y persistido en el navegador. */
export type Theme = "light" | "dark";

/** Filtros disponibles en la lista histórica del ejercicio 4. */
export type TaskFilter = "all" | "pending" | "completed";

/** Datos que recibe la tarjeta original mediante props. */
export interface ProfileData {
  nombre: string;
  apellido: string;
  profesion: string;
  imagen: string;
  ubicacion: string;
  institucion: string;
  experiencia: string[];
  descripcion: string;
}

/** Modelo mínimo de la lista histórica de tareas. */
export interface Task {
  id: string;
  texto: string;
  completada: boolean;
  createdAt: string;
}
