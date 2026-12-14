import { Task } from "../../../../types";
import {
  hasPendingDuplicate,
  isDateOnly,
  isTaskPriority,
  normalizeComparable,
  normalizeText,
  validateListInput,
  validateTaskInput,
  isValidListInput,
  isValidTaskInput,
} from "./rules";

import { ManagedTask, TaskList, TaskManagerReadResult, TaskManagerStorage } from "./types";

/** Adaptador de persistencia: valida, repara parcialmente y reporta fallos de localStorage. */
export const TASK_MANAGER_STORAGE_KEY = "tp-react-gestor-listas";
export const TASK_MANAGER_STORAGE_VERSION = 1 as const;
export const LEGACY_TASK_STORAGE_KEY = "tp-react-tareas";
const CORRUPT_BACKUP_KEY = `${TASK_MANAGER_STORAGE_KEY}:backup-corrupto`;

export const emptyTaskManagerStorage = (): TaskManagerStorage => ({ version: 1, lists: [] });

function isLegacyTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const task = value as Partial<Task>;
  return typeof task.id === "string" && typeof task.texto === "string" && task.texto.trim().length > 0 &&
    typeof task.completada === "boolean" && typeof task.createdAt === "string";
}

function isTimestamp(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function isColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

function createId(usedIds: Set<string>): string {
  let id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  while (usedIds.has(id)) id = `${id}-${Math.random().toString(16).slice(2)}`;
  usedIds.add(id);
  return id;
}

function now(): string {
  return new Date().toISOString();
}

function backupCorruptData(raw: string): void {
  try {
    window.localStorage.setItem(CORRUPT_BACKUP_KEY, raw);
  } catch {
    // El respaldo es opcional: no debe impedir que la aplicación siga funcionando.
  }
}

interface RecoveryResult {
  data: TaskManagerStorage;
  repaired: boolean;
  discarded: number;
}

function recoverVersionedStorage(value: unknown): RecoveryResult | null {
  if (!value || typeof value !== "object") return null;
  const source = value as { version?: unknown; lists?: unknown };
  if (source.version !== TASK_MANAGER_STORAGE_VERSION || !Array.isArray(source.lists)) return null;

  const usedListIds = new Set<string>();
  const usedTaskIds = new Set<string>();
  const listNames = new Set<string>();
  const lists: TaskList[] = [];
  let repaired = false;
  let discarded = 0;

  for (const rawList of source.lists) {
    if (!rawList || typeof rawList !== "object") {
      discarded += 1;
      continue;
    }
    const candidate = rawList as Partial<TaskList> & { tasks?: unknown };
    const rawName = typeof candidate.name === "string" ? candidate.name : "";
    const name = normalizeText(rawName);
    const description = typeof candidate.description === "string" ? normalizeText(candidate.description) : "";
    const color = isColor(candidate.color) ? candidate.color : "#6366f1";
    const listValidation = validateListInput({ name, description, color }, lists);

    if (!name || !isValidListInput(listValidation)) {
      discarded += 1;
      continue;
    }
    const comparableName = normalizeComparable(name);
    if (listNames.has(comparableName)) {
      discarded += 1;
      continue;
    }

    const id = typeof candidate.id === "string" && candidate.id.trim() && !usedListIds.has(candidate.id)
      ? candidate.id
      : createId(usedListIds);
    if (id !== candidate.id || name !== rawName || description !== candidate.description || color !== candidate.color) repaired = true;
    usedListIds.add(id);
    listNames.add(comparableName);

    const createdAt = isTimestamp(candidate.createdAt) ? candidate.createdAt : now();
    const updatedAt = candidate.updatedAt === null ? null : isTimestamp(candidate.updatedAt) ? candidate.updatedAt : null;
    if (createdAt !== candidate.createdAt || updatedAt !== candidate.updatedAt) repaired = true;

    const tasks: ManagedTask[] = [];
    const rawTasks = Array.isArray(candidate.tasks) ? candidate.tasks : [];
    if (rawTasks !== candidate.tasks) repaired = true;

    for (const rawTask of rawTasks) {
      if (!rawTask || typeof rawTask !== "object") {
        discarded += 1;
        continue;
      }
      const task = rawTask as Partial<ManagedTask>;
      const rawTitle = typeof task.title === "string" ? task.title : "";
      const rawDescription = typeof task.description === "string" ? task.description : "";
      const priority = isTaskPriority(task.priority) ? task.priority : "medium";
      const dueDate = task.dueDate === null ? null : typeof task.dueDate === "string" && isDateOnly(task.dueDate) ? task.dueDate : null;
      const completed = typeof task.completed === "boolean" ? task.completed : false;
      const validated = validateTaskInput({ title: rawTitle, description: rawDescription, priority, dueDate });

      if (!isValidTaskInput(validated)) {
        discarded += 1;
        continue;
      }
      if (!completed && hasPendingDuplicate(tasks, validated.title)) {
        discarded += 1;
        continue;
      }

      const taskId = typeof task.id === "string" && task.id.trim() && !usedTaskIds.has(task.id)
        ? task.id
        : createId(usedTaskIds);
      const taskCreatedAt = isTimestamp(task.createdAt) ? task.createdAt : now();
      const taskUpdatedAt = task.updatedAt === null ? null : isTimestamp(task.updatedAt) ? task.updatedAt : null;
      const completedAt = completed
        ? isTimestamp(task.completedAt) ? task.completedAt : taskCreatedAt
        : null;

      if (taskId !== task.id || validated.title !== rawTitle || validated.description !== rawDescription ||
        validated.priority !== task.priority || validated.dueDate !== task.dueDate || completed !== task.completed ||
        taskCreatedAt !== task.createdAt || taskUpdatedAt !== task.updatedAt || completedAt !== task.completedAt) repaired = true;
      usedTaskIds.add(taskId);
      tasks.push({
        id: taskId,
        title: validated.title,
        description: validated.description,
        priority: validated.priority,
        dueDate: validated.dueDate,
        completed,
        createdAt: taskCreatedAt,
        updatedAt: taskUpdatedAt,
        completedAt,
      });
    }

    lists.push({
      id,
      name: listValidation.name,
      description: listValidation.description,
      color: listValidation.color,
      createdAt,
      updatedAt,
      tasks,
    });
  }

  return { data: { version: 1, lists }, repaired, discarded };
}

function migrateLegacyTasks(raw: string | null): TaskManagerStorage | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const legacyTasks = parsed.filter(isLegacyTask);
    if (legacyTasks.length === 0) return null;
    const timestamp = now();
    const usedIds = new Set<string>();
    const tasks: ManagedTask[] = [];
    for (const task of legacyTasks) {
      const title = normalizeText(task.texto);
      if (!title || hasPendingDuplicate(tasks, title)) continue;
      const id = typeof task.id === "string" && task.id.trim() && !usedIds.has(task.id) ? task.id : createId(usedIds);
      usedIds.add(id);
      tasks.push({
        id,
        title,
        description: "",
        priority: "medium",
        dueDate: null,
        completed: task.completada,
        createdAt: isTimestamp(task.createdAt) ? task.createdAt : timestamp,
        updatedAt: null,
        completedAt: task.completada && isTimestamp(task.createdAt) ? task.createdAt : null,
      });
    }
    return {
      version: 1,
      lists: [{
        id: createId(usedIds),
        name: "Mis tareas",
        description: "Tareas migradas desde la versión anterior del ejercicio.",
        color: "#6366f1",
        createdAt: timestamp,
        updatedAt: null,
        tasks,
      }],
    };
  } catch {
    return null;
  }
}

interface ParsedStorage {
  result: TaskManagerReadResult;
  shouldBackup: boolean;
}

function parseVersionedRaw(raw: string | null): ParsedStorage {
  if (!raw) return { result: { data: emptyTaskManagerStorage(), warning: "", shouldPersist: false }, shouldBackup: false };
  try {
    const recovered = recoverVersionedStorage(JSON.parse(raw));
    if (!recovered) {
      return {
        result: { data: emptyTaskManagerStorage(), warning: "Los datos guardados no tienen un formato compatible. Se inició una sesión nueva y se conservó una copia de respaldo local.", shouldPersist: false },
        shouldBackup: true,
      };
    }
    const changedMessage = recovered.discarded > 0
      ? `Se descartaron ${recovered.discarded} registro${recovered.discarded === 1 ? " inválido" : "s inválidos"} del almacenamiento; los datos válidos fueron conservados.`
      : recovered.repaired
        ? "Se corrigieron algunos valores inválidos del almacenamiento local y se conservaron los datos recuperables."
        : "";
    return {
      result: { data: recovered.data, warning: changedMessage, shouldPersist: recovered.repaired || recovered.discarded > 0 },
      shouldBackup: recovered.repaired || recovered.discarded > 0,
    };
  } catch {
    return {
      result: { data: emptyTaskManagerStorage(), warning: "Los datos guardados estaban dañados. Se inició una sesión nueva y se conservó una copia de respaldo local.", shouldPersist: false },
      shouldBackup: true,
    };
  }
}

export function readTaskManagerStorageFromRaw(raw: string | null): TaskManagerReadResult {
  return parseVersionedRaw(raw).result;
}

export function readTaskManagerStorage(): TaskManagerReadResult {
  try {
    const raw = window.localStorage.getItem(TASK_MANAGER_STORAGE_KEY);
    if (raw) {
      const parsed = parseVersionedRaw(raw);
      if (parsed.shouldBackup) backupCorruptData(raw);
      return parsed.result;
    }

    const migrated = migrateLegacyTasks(window.localStorage.getItem(LEGACY_TASK_STORAGE_KEY));
    if (migrated) return { data: migrated, warning: "Se migraron tus tareas anteriores a la lista “Mis tareas”.", shouldPersist: true };
    return { data: emptyTaskManagerStorage(), warning: "", shouldPersist: false };
  } catch {
    return { data: emptyTaskManagerStorage(), warning: "No se pudo leer el almacenamiento local. Podés seguir trabajando en esta sesión.", shouldPersist: false };
  }
}

export function writeTaskManagerStorage(data: TaskManagerStorage): string {
  try {
    window.localStorage.setItem(TASK_MANAGER_STORAGE_KEY, JSON.stringify(data));
    return "";
  } catch {
    return "No se pudieron guardar los cambios en este navegador.";
  }
}
