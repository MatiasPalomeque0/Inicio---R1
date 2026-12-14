import { Route, Routes } from "react-router-dom";
import { CardManagerProvider } from "./CardManagerContext";
import CardManagerLayout from "./CardManagerLayout";
import CardsPage from "./pages/CardsPage";
import CardFormPage from "./pages/CardFormPage";
import CardDetailPage from "./pages/CardDetailPage";
import CardManagerNotFound from "./pages/CardManagerNotFound";
import "./CardManager.css";

export default function CardManagerApp() {
  return <CardManagerProvider><div className="card-manager"><Routes><Route element={<CardManagerLayout />}>
    <Route index element={<CardsPage />} />
    <Route path="crear" element={<CardFormPage mode="create" />} />
    <Route path=":id/editar" element={<CardFormPage mode="edit" />} />
    <Route path=":id" element={<CardDetailPage />} />
    <Route path="*" element={<CardManagerNotFound />} />
  </Route></Routes></div></CardManagerProvider>;
}
