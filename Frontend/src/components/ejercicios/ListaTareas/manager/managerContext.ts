import { createContext } from "react";
import { ListInput, ManagedTask, MutationResult, TaskInput, TaskList } from "./types";

export interface TaskManagerContextValue {
  lists: TaskList[];
  storageWarning: string;
  operationError: string;
  createList: (input: ListInput) => MutationResult & { id?: string };
  updateList: (id: string, input: ListInput) => MutationResult;
  deleteList: (id: string) => MutationResult;
  createTask: (listId: string, input: TaskInput) => MutationResult & { id?: string };
  updateTask: (listId: string, taskId: string, input: TaskInput) => MutationResult;
  completeTask: (listId: string, taskId: string) => MutationResult;
  reopenTask: (listId: string, taskId: string) => MutationResult;
  deleteTask: (listId: string, taskId: string) => MutationResult;
  deleteCompletedTasks: (listId: string) => MutationResult;
  clearError: () => void;
  findList: (id: string | undefined) => TaskList | undefined;
  findTask: (listId: string | undefined, taskId: string | undefined) => ManagedTask | undefined;
}

export const TaskManagerContext = createContext<TaskManagerContextValue | null>(null);
