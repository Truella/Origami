"use client";

import React, { useState, useEffect } from "react";
import { useUIStore } from "@/store/uiStore";

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const month = months[date.getMonth()];
  const day = date.getDate();
  return `${month} ${day}, ${date.getFullYear()}`;
}

const BADGE_COLORS: Record<string, string> = {
  users: "bg-forge-ember/20 text-forge-ember border-forge-ember/30",
  orders: "bg-forge-spark/20 text-forge-spark border-forge-spark/30",
  products: "bg-forge-safe/20 text-forge-safe border-forge-safe/30",
};

export default function PresetsPanel() {
  const { presets, savePreset, loadPreset, deletePreset, savePresetTrigger } = useUIStore();
  const [isSaving, setIsSaving] = useState(false);
  const [presetName, setPresetName] = useState("");

  const handleSave = () => {
    if (presetName.trim()) {
      savePreset(presetName.trim());
      setPresetName("");
      setIsSaving(false);
    }
  };

  // Handle keyboard shortcut trigger
  useEffect(() => {
    if (savePresetTrigger > 0) {
      const timer = setTimeout(() => setIsSaving(true), 0);
      return () => clearTimeout(timer);
    }
  }, [savePresetTrigger]);

  return (
    <div className="flex flex-col gap-4">
      {/* Save Button & Input */}
      {!isSaving ? (
        <button
          onClick={() => setIsSaving(true)}
          className="w-full py-2 px-3 bg-forge-plate border border-forge-rim rounded-md text-forge-silver text-xs font-mono hover:border-forge-ember hover:text-forge-ember transition-colors"
        >
          + Save Current Query
        </button>
      ) : (
        <div className="space-y-2 p-2 bg-forge-steel border border-forge-ember rounded-md animate-in slide-in-from-top-1 duration-200">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name..."
            autoFocus
            className="w-full bg-forge-plate border border-forge-rim rounded px-2 py-1 text-forge-white text-xs focus:outline-none focus:border-forge-ember"
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 py-1 bg-forge-ember text-forge-void text-[10px] font-bold uppercase rounded hover:bg-forge-spark transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsSaving(false);
                setPresetName("");
              }}
              className="px-2 py-1 border border-forge-rim text-forge-ash text-[10px] uppercase rounded hover:text-forge-silver transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Presets List */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        {presets.length === 0 ? (
          <p className="text-forge-ash text-xs italic py-2 text-center">
            No saved presets.
          </p>
        ) : (
          presets.map((preset) => (
            <div
              key={preset.id}
              className="p-3 bg-forge-plate border border-forge-rim rounded-md group hover:border-forge-ash transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="text-forge-white text-sm font-medium leading-tight mb-1">
                    {preset.name}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono uppercase border ${
                        BADGE_COLORS[preset.schemaKey] || "border-forge-rim text-forge-ash"
                      }`}
                    >
                      {preset.schemaKey}
                    </span>
                    <span className="text-[10px] font-mono text-forge-ash">
                      {formatDate(preset.createdAt)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deletePreset(preset.id)}
                  className="text-forge-ash hover:text-forge-danger transition-colors"
                  aria-label="Delete preset"
                >
                  <span className="text-lg leading-none">×</span>
                </button>
              </div>

              <button
                onClick={() => loadPreset(preset.id)}
                className="w-full py-1 text-forge-ember hover:bg-forge-ember/10 border border-transparent hover:border-forge-ember/30 rounded text-xs font-mono transition-colors"
              >
                Load Preset
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
