"use client";

import React, { useEffect } from "react";

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["Ctrl", "Enter"], description: "Execute Query" },
  { keys: ["Ctrl", "S"], description: "Save Preset" },
  { keys: ["Ctrl", "Shift", "C"], description: "Copy Query Preview" },
  { keys: ["?"], description: "Show Shortcuts" },
  { keys: ["Esc"], description: "Close Modal" },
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forge-void/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-forge-steel border border-forge-rim rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-forge-rim bg-forge-plate">
          <h2 className="text-forge-ember font-display text-lg uppercase tracking-tight">
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="text-forge-ash hover:text-forge-silver transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          <table className="w-full">
            <tbody className="divide-y divide-forge-rim">
              {SHORTCUTS.map((s, i) => (
                <tr key={i} className="group">
                  <td className="py-3 pr-4">
                    <div className="flex gap-1">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-1.5 py-0.5 min-w-[20px] text-center bg-forge-plate border border-forge-rim rounded text-[10px] font-mono text-forge-ember"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 text-sm text-forge-silver font-mono">
                    {s.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-forge-plate border-t border-forge-rim flex justify-center">
          <span className="text-forge-ash text-[10px] uppercase tracking-widest font-mono">
            Press ESC to close
          </span>
        </div>
      </div>
    </div>
  );
}
