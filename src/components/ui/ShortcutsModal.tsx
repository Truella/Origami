"use client";

import React, { useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  PlayIcon,
  BookmarkIcon,
  Copy01Icon,
  HelpCircleIcon,
  Cancel01Icon,
  PanelLeftOpen,
} from "@hugeicons/core-free-icons";

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["Ctrl", "Enter"], description: "Execute Query", icon: PlayIcon },
  { keys: ["Ctrl", "S"], description: "Save Preset", icon: BookmarkIcon },
  { keys: ["Ctrl", "J"], description: "Open and close query panel", icon: PanelLeftOpen },
  { keys: ["Ctrl", "Shift", "C"], description: "Copy Query Preview", icon: Copy01Icon },
  { keys: ["?"], description: "Show Shortcuts", icon: HelpCircleIcon },
];

export default function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface-elevated">
          <h2 className="text-text-primary font-semibold text-lg tracking-tight">
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {SHORTCUTS.map((s, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <HugeiconsIcon icon={s.icon} size={18} strokeWidth={1.5} className="text-accent" />
                  <span className="text-sm text-text-secondary">{s.description}</span>
                </div>
                <div className="flex gap-1.5">
                  {s.keys.map((k) => (
                    <kbd
                      key={k}
                      className="px-2 py-1 min-w-[28px] text-center bg-surface-elevated border border-border rounded text-[11px] font-mono text-text-primary"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-surface-elevated border-t border-border flex justify-center">
          <button
            onClick={onClose}
            className="text-text-tertiary text-xs hover:text-text-primary transition-colors cursor-pointer"
          >
            Press ESC to close
          </button>
        </div>
      </div>
    </div>
  );
}
