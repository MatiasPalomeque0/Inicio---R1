import { createContext } from "react";
import { CardMutationResult, PresentationCard, PresentationCardInput } from "./types";

export interface CardManagerContextValue {
  cards: PresentationCard[];
  storageWarning: string;
  operationError: string;
  createCard(input: PresentationCardInput): CardMutationResult;
  updateCard(id: string, input: PresentationCardInput): CardMutationResult;
  deleteCard(id: string): CardMutationResult;
  findCard(id: string): PresentationCard | undefined;
  clearError(): void;
}

export const CardManagerContext = createContext<CardManagerContextValue | null>(null);
