import { create } from "zustand";
import { nanoid } from "nanoid";
import type { QueryTree, SchemaKey, Row } from "@/lib/queryEngine/types";
import { useQueryStore } from "./queryStore";
import { useSchemaStore } from "./schemaStore";
import { SCHEMAS } from "@/lib/schemas";

export interface HistoryEntry {
  id: string;
  timestamp: string;
  tree: QueryTree;
  resultCount: number;
  schemaKey: SchemaKey;
}

export interface Preset {
  id: string;
  name: string;
  tree: QueryTree;
  schemaKey: SchemaKey;
  createdAt: string;
}

export interface ExecutionResult {
  rows: Row[];
  resultCount: number;
  schemaKey: SchemaKey;
  executedAt: string;
}

interface UIStore {
  history: HistoryEntry[];
  presets: Preset[];
  executeTrigger: number;
  copyTrigger: number;
  savePresetTrigger: number;
  executionResult: ExecutionResult | null;
  isExecuting: boolean;
  addToHistory: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  loadFromHistory: (entryId: string) => void;
  clearHistory: () => void;
  savePreset: (name: string) => void;
  loadPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;
  triggerExecute: () => void;
  triggerCopy: () => void;
  triggerSavePreset: () => void;
  markExecuted: () => void;
  setExecutionResult: (result: ExecutionResult | null) => void;
  setIsExecuting: (val: boolean) => void;
  clearResults: () => void;
  isPanelOpen: boolean;
  isSaveModalOpen: boolean;
  isQueryPreviewCollapsed: boolean;
  setPanelOpen: (val: boolean) => void;
  setSaveModalOpen: (val: boolean) => void;
  togglePanel: () => void;
  toggleQueryPreview: () => void;
  lastExecutedAt: number;
}

const HISTORY_KEY = "forge-history";
const PRESETS_KEY = "forge-presets";

function loadFromStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error(`Failed to load ${key} from localStorage`, e);
    return [];
  }
}

function saveToStorage<T>(key: string, data: T[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Failed to save ${key} to localStorage`, e);
  }
}

export const useUIStore = create<UIStore>()((set, get) => ({
  history: loadFromStorage<HistoryEntry>(HISTORY_KEY),
  presets: loadFromStorage<Preset>(PRESETS_KEY),
  executeTrigger: 0,
  copyTrigger: 0,
  savePresetTrigger: 0,
  lastExecutedAt: 0,
  executionResult: null,
  isExecuting: false,
  isPanelOpen: true,
  isSaveModalOpen: false,
  isQueryPreviewCollapsed: false,

  addToHistory: (entry) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: nanoid(),
      timestamp: new Date().toISOString(),
    };

    set((state) => {
      const newHistory = [newEntry, ...state.history].slice(0, 20);
      saveToStorage(HISTORY_KEY, newHistory);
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
      localStorage.removeItem(HISTORY_KEY);
    }
  },

  savePreset: (name) => {
    const tree = useQueryStore.getState().tree;
    const schemaKey = useSchemaStore.getState().activeSchema;

    const newPreset: Preset = {
      id: nanoid(),
      name,
      tree,
      schemaKey,
      createdAt: new Date().toISOString(),
    };

    set((state) => {
      const newPresets = [...state.presets, newPreset];
      saveToStorage(PRESETS_KEY, newPresets);
      return { presets: newPresets, isSaveModalOpen: false };
    });
  },

  loadPreset: (presetId) => {
    const preset = get().presets.find((p) => p.id === presetId);
    if (preset) {
      useQueryStore.getState().setTree(preset.tree);
      useSchemaStore.getState().setActiveSchema(preset.schemaKey);
      useQueryStore.getState().revalidate(SCHEMAS[preset.schemaKey]);
    }
  },

  deletePreset: (presetId) => {
    set((state) => {
      const newPresets = state.presets.filter((p) => p.id !== presetId);
      saveToStorage(PRESETS_KEY, newPresets);
      return { presets: newPresets };
    });
  },

  triggerExecute: () => set((s) => ({
    executeTrigger: s.executeTrigger + 1,
    lastExecutedAt: Date.now()
  })),
  triggerCopy: () => set((s) => ({ copyTrigger: s.copyTrigger + 1 })),
  triggerSavePreset: () => set((s) => ({ 
    savePresetTrigger: s.savePresetTrigger + 1,
    isSaveModalOpen: true 
  })),
  markExecuted: () => set({ lastExecutedAt: Date.now() }),
  setExecutionResult: (result) => set({ executionResult: result }),
  setIsExecuting: (val) => set({ isExecuting: val }),
  clearResults: () => set({ executionResult: null }),
  setPanelOpen: (val) => set({ isPanelOpen: val }),
  setSaveModalOpen: (val) => set({ isSaveModalOpen: val }),
  togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
  toggleQueryPreview: () => set((s) => ({ isQueryPreviewCollapsed: !s.isQueryPreviewCollapsed })),
}));
