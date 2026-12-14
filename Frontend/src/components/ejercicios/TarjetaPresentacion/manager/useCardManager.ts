import { useContext } from "react";
import { CardManagerContext } from "./managerContext";

export function useCardManager() {
  const context = useContext(CardManagerContext);
  if (!context) throw new Error("useCardManager debe utilizarse dentro de CardManagerProvider");
  return context;
}
