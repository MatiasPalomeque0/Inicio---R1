import {
  ListInput,
  ManagedTask,
  TaskInput,
  TaskList,
  TaskPriority,
  TaskStats,
} from "./types";

/** Reglas puras de normalización, fechas, duplicados, estadísticas y ordenamiento. */
export function isValidListInput(value: ListInput | Record<string, string>): value is ListInput {
  return typeof value.name === "string" && typeof value.description === "string" && typeof value.color === "string";
}

export function isValidTaskInput(value: TaskInput | Record<string, string>): value is TaskInput {
  return typeof value.title === "string" && typeof value.description === "string" &&
    isTaskPriority(value.priority) && (value.dueDate === null || typeof value.dueDate === "string");
}

export const LIST_NAME_MAX_LENGTH = 60;
export const LIST_DESCRIPTION_MAX_LENGTH = 240;
export const TASK_TITLE_MAX_LENGTH = 100;
export const TASK_DESCRIPTION_MAX_LENGTH = 1000;

const priorityWeight: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeComparable(value: string): string {
  return normalizeText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function isTaskPriority(value: unknown): value is TaskPriority {
  return value === "low" || value === "medium" || value === "high";
}

export function isDateOnly(value: string | null): boolean {
  if (value === null) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function hasSingleLineControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return (code >= 0 && code <= 31) || (code >= 127 && code <= 159);
  });
}

export function todayDateOnly(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isOverdue(task: ManagedTask, today = todayDateOnly()): boolean {
  return !task.completed && Boolean(task.dueDate) && task.dueDate! < today;
}

export function validateListInput(
  input: ListInput,
  existingLists: TaskList[],
  currentId?: string,
): { name: string; description: string; color: string } | Record<string, string> {
  const rawName = typeof input?.name === "string" ? input.name : "";
  const rawDescription = typeof input?.description === "string" ? input.description : "";
  const rawColor = typeof input?.color === "string" ? input.color : "";
  const name = normalizeText(rawName);
  const description = normalizeText(rawDescription);
  const color = rawColor;
  const errors: Record<string, string> = {};

  if (!name) errors.name = "El nombre de la lista es obligatorio.";
  if (hasSingleLineControlCharacters(rawName)) errors.name = "El nombre no puede contener saltos de línea ni caracteres de control.";
  if (name.length > LIST_NAME_MAX_LENGTH) {
    errors.name = `El nombre no puede superar los ${LIST_NAME_MAX_LENGTH} caracteres.`;
  }
  if (description.length > LIST_DESCRIPTION_MAX_LENGTH) {
    errors.description = `La descripción no puede superar los ${LIST_DESCRIPTION_MAX_LENGTH} caracteres.`;
  }
  if (!/^#[0-9a-f]{6}$/i.test(color)) errors.color = "El color seleccionado no es válido.";
  const duplicate = existingLists.some(
    (list) => list.id !== currentId && normalizeComparable(list.name) === normalizeComparable(name),
  );
  if (duplicate) errors.name = "Ya existe una lista con ese nombre.";

  return Object.keys(errors).length > 0 ? errors : { name, description, color };
}

export function validateTaskInput(input: TaskInput): { title: string; description: string; priority: TaskPriority; dueDate: string | null } | Record<string, string> {
  const rawTitle = typeof input?.title === "string" ? input.title : "";
  const rawDescription = typeof input?.description === "string" ? input.description : "";
  const title = normalizeText(rawTitle);
  const description = normalizeText(rawDescription);
  const errors: Record<string, string> = {};

  if (!title) errors.title = "El título de la tarea es obligatorio.";
  if (hasSingleLineControlCharacters(rawTitle)) errors.title = "El título no puede contener saltos de línea ni caracteres de control.";
  if (title.length > TASK_TITLE_MAX_LENGTH) {
    errors.title = `El título no puede superar los ${TASK_TITLE_MAX_LENGTH} caracteres.`;
  }
  if (description.length > TASK_DESCRIPTION_MAX_LENGTH) {
    errors.description = `La descripción no puede superar los ${TASK_DESCRIPTION_MAX_LENGTH} caracteres.`;
  }
  if (!isTaskPriority(input?.priority)) errors.priority = "La prioridad seleccionada no es válida.";
  if (!isDateOnly(typeof input?.dueDate === "string" || input?.dueDate === null ? input.dueDate : null) || (input?.dueDate !== null && typeof input?.dueDate !== "string")) {
    errors.dueDate = "La fecha límite debe ser una fecha calendario válida.";
  }

  return Object.keys(errors).length > 0
    ? errors
    : { title, description, priority: input.priority, dueDate: input.dueDate };
}

export function hasPendingDuplicate(
  tasks: ManagedTask[],
  title: string,
  currentId?: string,
): boolean {
  const comparable = normalizeComparable(title);
  return tasks.some(
    (task) => task.id !== currentId && !task.completed && normalizeComparable(task.title) === comparable,
  );
}

export function getTaskStats(tasks: ManagedTask[]): TaskStats {
  const completed = tasks.filter((task) => task.completed).length;
  const overdue = tasks.filter((task) => isOverdue(task)).length;
  return {
    total: tasks.length,
    pending: tasks.length - completed,
    completed,
    overdue,
    progress: tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100),
  };
}

export function getAllTaskStats(lists: TaskList[]): TaskStats {
  return getTaskStats(lists.flatMap((list) => list.tasks));
}

export function compareTasks(a: ManagedTask, b: ManagedTask, sort: string): number {
  if (sort === "alphabetical") return a.title.localeCompare(b.title, "es", { sensitivity: "base" });
  if (sort === "priority") return priorityWeight[b.priority] - priorityWeight[a.priority] || compareTasks(a, b, "recent");
  if (sort === "dueDate") {
    if (!a.dueDate && !b.dueDate) return compareTasks(a, b, "recent");
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate) || compareTasks(a, b, "recent");
  }
  const result = a.createdAt.localeCompare(b.createdAt);
  return sort === "oldest" ? result : -result;
}

export function compareLists(a: TaskList, b: TaskList, sort: string): number {
  if (sort === "alphabetical") return a.name.localeCompare(b.name, "es", { sensitivity: "base" });
  const aDate = a.updatedAt ?? a.createdAt;
  const bDate = b.updatedAt ?? b.createdAt;
  const result = aDate.localeCompare(bDate);
  return sort === "oldest" ? result : -result;
}

export function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

