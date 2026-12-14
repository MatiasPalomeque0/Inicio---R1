import {
  hasPendingDuplicate,
  isValidListInput,
  isValidTaskInput,
  validateListInput,
  validateTaskInput,
} from "./rules";
import { ListInput, TaskInput, TaskManagerStorage } from "./types";

export type TaskManagerMutationOutcome =
  | { ok: true; changed: boolean; data: TaskManagerStorage; id?: string }
  | { ok: false; error: string };

function createId(existing: string[]): string {
  let id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  while (existing.includes(id)) id = `${id}-${Math.random().toString(16).slice(2)}`;
  return id;
}

function now(): string {
  return new Date().toISOString();
}

function firstValidationError(value: unknown, fallback: string): string {
  return Object.values(value as Record<string, string>)[0] ?? fallback;
}

/** Ejecuta las reglas de creación de una lista sin mutar el estado existente. */
export function createListMutation(current: TaskManagerStorage, input: ListInput): TaskManagerMutationOutcome {
  const validated = validateListInput(input, current.lists);
  if (!isValidListInput(validated)) return { ok: false, error: firstValidationError(validated, "No se pudo crear la lista.") };
  const id = createId(current.lists.map((list) => list.id));
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    id,
    data: {
      ...current,
      lists: [...current.lists, { id, ...validated, createdAt: timestamp, updatedAt: null, tasks: [] }],
    },
  };
}

/** Actualiza únicamente la lista elegida y conserva sus tareas asociadas. */
export function updateListMutation(current: TaskManagerStorage, id: string, input: ListInput): TaskManagerMutationOutcome {
  const currentList = current.lists.find((list) => list.id === id);
  if (!currentList) return { ok: false, error: "La lista ya no existe." };
  const validated = validateListInput(input, current.lists, id);
  if (!isValidListInput(validated)) return { ok: false, error: firstValidationError(validated, "No se pudo actualizar la lista.") };
  const changed = currentList.name !== validated.name || currentList.description !== validated.description || currentList.color !== validated.color;
  if (!changed) return { ok: true, changed: false, data: current };
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((list) => list.id === id ? { ...list, ...validated, updatedAt: timestamp } : list),
    },
  };
}

/** Elimina una lista completa; sus tareas se eliminan dentro de la misma operación. */
export function deleteListMutation(current: TaskManagerStorage, id: string): TaskManagerMutationOutcome {
  if (!current.lists.some((list) => list.id === id)) return { ok: false, error: "La lista ya no existe." };
  return { ok: true, changed: true, data: { ...current, lists: current.lists.filter((list) => list.id !== id) } };
}

/** Crea una tarea pendiente aplicando la regla centralizada de duplicados. */
export function createTaskMutation(current: TaskManagerStorage, listId: string, input: TaskInput): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  if (!list) return { ok: false, error: "La lista ya no existe." };
  const validated = validateTaskInput(input);
  if (!isValidTaskInput(validated)) return { ok: false, error: firstValidationError(validated, "No se pudo crear la tarea.") };
  if (hasPendingDuplicate(list.tasks, validated.title)) return { ok: false, error: "Ya existe una tarea pendiente con ese título en esta lista." };
  const id = createId(list.tasks.map((task) => task.id));
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    id,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? {
        ...item,
        updatedAt: timestamp,
        tasks: [...item.tasks, { id, ...validated, completed: false, createdAt: timestamp, updatedAt: null, completedAt: null }],
      } : item),
    },
  };
}

/** Actualiza los campos editables de una tarea sin tocar su identidad ni estado. */
export function updateTaskMutation(current: TaskManagerStorage, listId: string, taskId: string, input: TaskInput): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  const task = list?.tasks.find((item) => item.id === taskId);
  if (!list || !task) return { ok: false, error: "La tarea ya no existe." };
  const validated = validateTaskInput(input);
  if (!isValidTaskInput(validated)) return { ok: false, error: firstValidationError(validated, "No se pudo actualizar la tarea.") };
  if (!task.completed && hasPendingDuplicate(list.tasks, validated.title, taskId)) {
    return { ok: false, error: "Ya existe otra tarea pendiente con ese título en esta lista." };
  }
  const changed = task.title !== validated.title || task.description !== validated.description || task.priority !== validated.priority || task.dueDate !== validated.dueDate;
  if (!changed) return { ok: true, changed: false, data: current };
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? {
        ...item,
        updatedAt: timestamp,
        tasks: item.tasks.map((itemTask) => itemTask.id === taskId ? { ...itemTask, ...validated, updatedAt: timestamp } : itemTask),
      } : item),
    },
  };
}

/** Marca una tarea como completada de forma idempotente. */
export function completeTaskMutation(current: TaskManagerStorage, listId: string, taskId: string): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  const task = list?.tasks.find((item) => item.id === taskId);
  if (!list || !task) return { ok: false, error: "La tarea ya no existe." };
  if (task.completed) return { ok: true, changed: false, data: current };
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? {
        ...item,
        updatedAt: timestamp,
        tasks: item.tasks.map((itemTask) => itemTask.id === taskId ? { ...itemTask, completed: true, completedAt: timestamp, updatedAt: timestamp } : itemTask),
      } : item),
    },
  };
}

/** Reabre una tarea sólo si no crea un duplicado pendiente. */
export function reopenTaskMutation(current: TaskManagerStorage, listId: string, taskId: string): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  const task = list?.tasks.find((item) => item.id === taskId);
  if (!list || !task) return { ok: false, error: "La tarea ya no existe." };
  if (!task.completed) return { ok: true, changed: false, data: current };
  if (hasPendingDuplicate(list.tasks, task.title, taskId)) return { ok: false, error: "No se puede reabrir: ya existe otra tarea pendiente con ese título." };
  const timestamp = now();
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? {
        ...item,
        updatedAt: timestamp,
        tasks: item.tasks.map((itemTask) => itemTask.id === taskId ? { ...itemTask, completed: false, completedAt: null, updatedAt: timestamp } : itemTask),
      } : item),
    },
  };
}

/** Elimina una sola tarea por ID estable, nunca por posición visual. */
export function deleteTaskMutation(current: TaskManagerStorage, listId: string, taskId: string): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  if (!list?.tasks.some((task) => task.id === taskId)) return { ok: false, error: "La tarea ya no existe." };
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? { ...item, updatedAt: now(), tasks: item.tasks.filter((task) => task.id !== taskId) } : item),
    },
  };
}

/** Elimina sólo las tareas completadas de la lista seleccionada. */
export function deleteCompletedTasksMutation(current: TaskManagerStorage, listId: string): TaskManagerMutationOutcome {
  const list = current.lists.find((item) => item.id === listId);
  if (!list) return { ok: false, error: "La lista ya no existe." };
  if (!list.tasks.some((task) => task.completed)) return { ok: true, changed: false, data: current };
  return {
    ok: true,
    changed: true,
    data: {
      ...current,
      lists: current.lists.map((item) => item.id === listId ? { ...item, updatedAt: now(), tasks: item.tasks.filter((task) => !task.completed) } : item),
    },
  };
}
