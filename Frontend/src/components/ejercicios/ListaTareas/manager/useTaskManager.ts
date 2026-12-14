import { useContext } from "react";
import { TaskManagerContext, TaskManagerContextValue } from "./managerContext";

export function useTaskManager(): TaskManagerContextValue {
  const context = useContext(TaskManagerContext);
  if (!context) throw new Error("useTaskManager debe usarse dentro de TaskManagerProvider.");
  return context;
}
