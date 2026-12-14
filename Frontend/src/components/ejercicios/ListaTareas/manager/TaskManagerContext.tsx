import { PropsWithChildren, useEffect, useRef, useState } from "react";
import {
  completeTaskMutation,
  createListMutation,
  createTaskMutation,
  deleteCompletedTasksMutation,
  deleteListMutation,
  deleteTaskMutation,
  reopenTaskMutation,
  TaskManagerMutationOutcome,
  updateListMutation,
  updateTaskMutation,
} from "./taskManagerMutations";
import {
  readTaskManagerStorage,
  readTaskManagerStorageFromRaw,
  writeTaskManagerStorage,
  TASK_MANAGER_STORAGE_KEY,
} from "./storage";
import { ListInput, MutationResult, TaskInput, TaskManagerStorage } from "./types";
import { TaskManagerContext, TaskManagerContextValue } from "./managerContext";

/**
 * Provee el estado persistente del gestor y traduce las mutaciones puras en
 * actualizaciones React. La lógica de negocio vive en taskManagerMutations.
 */
export function TaskManagerProvider({ children }: PropsWithChildren) {
  const [initialRead] = useState(readTaskManagerStorage);
  const [data, setData] = useState<TaskManagerStorage>(initialRead.data);
  const [operationError, setOperationError] = useState("");
  const dirty = useRef(initialRead.shouldPersist);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!dirty.current) return;
    const storageError = writeTaskManagerStorage(data);
    if (storageError) setOperationError(storageError);
    else dirty.current = false;
  }, [data]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== TASK_MANAGER_STORAGE_KEY || !event.newValue) return;
      const remote = readTaskManagerStorageFromRaw(event.newValue);
      if (dirty.current) {
        setOperationError("Otra pestaña modificó el gestor mientras había cambios locales pendientes. Recargá para revisar la versión guardada; no se sobrescribieron esos cambios automáticamente.");
        return;
      }
      dataRef.current = remote.data;
      setData(remote.data);
      setOperationError(remote.warning || "Los datos se actualizaron desde otra pestaña.");
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function setMutationError(message: string): MutationResult {
    setOperationError(message);
    return { ok: false, error: message };
  }

  function commit(outcome: TaskManagerMutationOutcome): MutationResult & { id?: string } {
    if (!outcome.ok) return setMutationError(outcome.error);
    if (outcome.changed) {
      dirty.current = true;
      dataRef.current = outcome.data;
      setData(outcome.data);
      setOperationError("");
    }
    return outcome.id ? { ok: true, id: outcome.id } : { ok: true };
  }

  const createList = (input: ListInput) => commit(createListMutation(dataRef.current, input));
  const updateList = (id: string, input: ListInput) => commit(updateListMutation(dataRef.current, id, input));
  const deleteList = (id: string) => commit(deleteListMutation(dataRef.current, id));
  const createTask = (listId: string, input: TaskInput) => commit(createTaskMutation(dataRef.current, listId, input));
  const updateTask = (listId: string, taskId: string, input: TaskInput) => commit(updateTaskMutation(dataRef.current, listId, taskId, input));
  const completeTask = (listId: string, taskId: string) => commit(completeTaskMutation(dataRef.current, listId, taskId));
  const reopenTask = (listId: string, taskId: string) => commit(reopenTaskMutation(dataRef.current, listId, taskId));
  const deleteTask = (listId: string, taskId: string) => commit(deleteTaskMutation(dataRef.current, listId, taskId));
  const deleteCompletedTasks = (listId: string) => commit(deleteCompletedTasksMutation(dataRef.current, listId));

  const value: TaskManagerContextValue = {
    lists: data.lists,
    storageWarning: initialRead.warning,
    operationError,
    createList,
    updateList,
    deleteList,
    createTask,
    updateTask,
    completeTask,
    reopenTask,
    deleteTask,
    deleteCompletedTasks,
    clearError: () => setOperationError(""),
    findList: (id) => data.lists.find((list) => list.id === id),
    findTask: (listId, taskId) => data.lists.find((list) => list.id === listId)?.tasks.find((task) => task.id === taskId),
  };

  return <TaskManagerContext.Provider value={value}>{children}</TaskManagerContext.Provider>;
}
