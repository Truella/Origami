"use client";

import React from "react";
import { useUIStore, HistoryEntry } from "@/store/uiStore";

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const month = months[date.getMonth()];
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  
  return `${month} ${day}, ${hours}:${minutes}`;
}

const BADGE_COLORS: Record<string, string> = {
  users: "bg-forge-ember/20 text-forge-ember border-forge-ember/30",
  orders: "bg-forge-spark/20 text-forge-spark border-forge-spark/30",
  products: "bg-forge-safe/20 text-forge-safe border-forge-safe/30",
};

export default function HistoryPanel() {
  const { history, loadFromHistory, clearHistory } = useUIStore();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-forge-silver text-xs font-mono uppercase tracking-wider">
          Query History
        </h3>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-[10px] font-mono text-forge-ash hover:text-forge-danger transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="max-h-[300px] overflow-y-auto pr-1 space-y-2 custom-scrollbar">
        {history.length === 0 ? (
          <p className="text-forge-ash text-xs italic py-4">
            No history yet. Execute a query to see it here.
          </p>
        ) : (
          history.map((entry) => (
            <div
              key={entry.id}
              className="p-2 bg-forge-plate border border-forge-rim rounded-md group hover:border-forge-ash transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-forge-ash">
                  {formatDate(entry.timestamp)}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono uppercase border ${
                    BADGE_COLORS[entry.schemaKey] || "border-forge-rim text-forge-ash"
                  }`}
                >
                  {entry.schemaKey}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-forge-ash">
                  {entry.resultCount} results
                </span>
                <button
                  onClick={() => loadFromHistory(entry.id)}
                  className="text-forge-ember hover:underline text-[11px] font-mono"
                >
                  Load
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
