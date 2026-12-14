import { Route, Routes } from "react-router-dom";
import { TaskManagerProvider } from "./TaskManagerContext";
import ListaDetallePage from "./pages/ListaDetallePage";
import ListaFormPage from "./pages/ListaFormPage";
import ListasPage from "./pages/ListasPage";
import TareaDetallePage from "./pages/TareaDetallePage";
import TareaFormPage from "./pages/TareaFormPage";
import TaskManagerLayout from "./TaskManagerLayout";
import ManagerNotFound from "./pages/ManagerNotFound";
import "./TaskManager.css";

function TaskManagerApp() {
  return (
    <TaskManagerProvider>
      <div className="task-manager">
        <Routes>
          <Route element={<TaskManagerLayout />}>
            <Route index element={<ListasPage />} />
            <Route path="crear" element={<ListaFormPage />} />
            <Route path=":id/editar" element={<ListaFormPage />} />
            <Route path=":id/tareas/crear" element={<TareaFormPage />} />
            <Route path=":id/tareas/:tareaId/editar" element={<TareaFormPage />} />
            <Route path=":id/tareas/:tareaId" element={<TareaDetallePage />} />
            <Route path=":id" element={<ListaDetallePage />} />
            <Route path="*" element={<ManagerNotFound />} />
          </Route>
        </Routes>
      </div>
    </TaskManagerProvider>
  );
}

export default TaskManagerApp;
