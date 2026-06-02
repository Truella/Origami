import { useEffect } from "react";
import { useUIStore } from "@/store/uiStore";

export interface ShortcutCallbacks {
  onExecute: () => void;
  onSavePreset: () => void;
  onCopyPreview: () => void;
  onOpenHelp: () => void;
}

export function useKeyboardShortcuts(callbacks: ShortcutCallbacks) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isInput = ["INPUT", "SELECT", "TEXTAREA"].includes(
        (event.target as HTMLElement).tagName
      ) || (event.target as HTMLElement).isContentEditable;

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey;

      // Ctrl/Cmd + Enter -> Execute
      if (cmdOrCtrl && event.key === "Enter") {
        event.preventDefault();
        const isPanelOpen = useUIStore.getState().isPanelOpen;
        if (!isPanelOpen) {
          useUIStore.getState().setPanelOpen(true);
          setTimeout(() => callbacks.onExecute(), 250);
        } else {
          callbacks.onExecute();
        }
        return;
      }


      // Ctrl/Cmd + S -> Save Preset
      if (cmdOrCtrl && event.key === "s") {
        event.preventDefault();
        callbacks.onSavePreset();
        return;
      }

      // Ctrl/Cmd + Shift + C -> Copy Preview
      if (cmdOrCtrl && event.shiftKey && event.key.toUpperCase() === "C") {
        event.preventDefault();
        callbacks.onCopyPreview();
        return;
      }

      // ? -> Open Help (only if not in input)
      if (event.key === "?" && !isInput) {
        event.preventDefault();
        callbacks.onOpenHelp();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [callbacks]);
}
