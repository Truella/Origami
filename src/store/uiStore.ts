import { create } from "zustand";
import { nanoid } from "nanoid";
import type { QueryTree, SchemaKey } from "@/lib/queryEngine/types";
import { useQueryStore } from "./queryStore";
import { useSchemaStore } from "./schemaStore";

export interface HistoryEntry {
  id: string;
  timestamp: string;
  tree: QueryTree;
  resultCount: number;
  schemaKey: SchemaKey;
}

interface UIStore {
  history: HistoryEntry[];
  presets: []; // to be added in 07-D
  addToHistory: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  loadFromHistory: (entryId: string) => void;
  clearHistory: () => void;
}

const STORAGE_KEY = "forge-history";

function loadHistoryFromStorage(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      // Basic validation: ensure it's an array and entries have IDs
      return parsed.filter((entry) => entry && entry.id);
    }
  } catch (e) {
    console.error("Failed to load history from localStorage", e);
  }
  return [];
}

function saveHistoryToStorage(history: HistoryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error("Failed to save history to localStorage", e);
  }
}

export const useUIStore = create<UIStore>()((set, get) => ({
  history: loadHistoryFromStorage(),
  presets: [],

  addToHistory: (entry) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: nanoid(),
      timestamp: new Date().toISOString(),
    };

    set((state) => {
      const newHistory = [newEntry, ...state.history].slice(0, 20);
      saveHistoryToStorage(newHistory);
      return { history: newHistory };
    });
  },

  loadFromHistory: (entryId) => {
    const entry = get().history.find((e) => e.id === entryId);
    if (entry) {
      useQueryStore.getState().setTree(entry.tree);
      useSchemaStore.getState().setActiveSchema(entry.schemaKey);
    }
  },

  clearHistory: () => {
    set({ history: [] });
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  },
}));
