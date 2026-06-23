"use client";

import React, { useEffect, useState, useCallback } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  BookmarkIcon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { useUIStore } from "@/store/uiStore";

export default function SavePresetModal() {
  const { isSaveModalOpen, setSaveModalOpen, savePreset } = useUIStore();
  const [presetName, setPresetName] = useState("");

  const handleClose = useCallback(() => {
    setSaveModalOpen(false);
    setPresetName("");
  }, [setSaveModalOpen]);

  useEffect(() => {
    if (!isSaveModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSaveModalOpen, handleClose]);

  if (!isSaveModalOpen) return null;

  const handleSave = () => {
    if (presetName.trim()) {
      savePreset(presetName.trim());
      setSaveModalOpen(false);
      setPresetName("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface-elevated">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={BookmarkIcon} size={20} className="text-accent" />
            <h2 className="text-text-primary font-semibold text-lg tracking-tight">
              Save Preset
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="preset-name" className="text-sm font-medium text-text-secondary">
              Name your preset
            </label>
            <input
              id="preset-name"
              type="text"
              autoFocus
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="e.g., Active Users in NY"
              className="w-full bg-surface-elevated border border-border rounded-lg px-4 py-2 text-text-primary focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all shadow-sm"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
          </div>
          <p className="text-xs text-text-tertiary italic">
            Presets are saved locally in your browser.
          </p>
        </div>

        <div className="p-4 bg-surface-elevated border-t border-border flex gap-3 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!presetName.trim()}
            className="px-6 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-accent/20"
          >
            Save Preset
          </button>
        </div>
      </div>
    </div>
  );
}
