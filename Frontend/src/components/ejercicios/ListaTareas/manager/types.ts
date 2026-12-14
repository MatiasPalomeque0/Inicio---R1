/** Prioridad permitida por las reglas del gestor ampliado. */
export type TaskPriority = "low" | "medium" | "high";

export type TaskManagerFilter = "all" | "pending" | "completed" | "overdue";

export type TaskManagerSort =
  | "recent"
  | "oldest"
  | "alphabetical"
  | "priority"
  | "dueDate";

export type ListSort = "recent" | "oldest" | "alphabetical";

/** Tarea persistida dentro de una lista, con fechas y estado explícitos. */
export interface ManagedTask {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string | null;
  completedAt: string | null;
}

/** Lista persistida junto con sus tareas asociadas. */
export interface TaskList {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
  updatedAt: string | null;
  tasks: ManagedTask[];
}

/** Documento versionado que se guarda en localStorage. */
export interface TaskManagerStorage {
  version: 1;
  lists: TaskList[];
}

export interface ListInput {
  name: string;
  description: string;
  color: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  overdue: number;
  progress: number;
}

export type MutationResult =
  | { ok: true }
  | { ok: false; error: string };

export interface TaskManagerReadResult {
  data: TaskManagerStorage;
  warning: string;
  shouldPersist: boolean;
}
