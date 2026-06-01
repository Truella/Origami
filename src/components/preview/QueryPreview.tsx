"use client";

import React, { useState } from "react";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import SqlFormatter from "./SqlFormatter";
import MongoFormatter from "./MongoFormatter";
import JsonFormatter from "./JsonFormatter";

type Tab = "sql" | "mongo" | "json";

export default function QueryPreview() {
  const [activeTab, setActiveTab] = useState<Tab>("sql");
  const tree = useQueryStore((s) => s.tree);
  const activeSchema = useSchemaStore((s) => s.activeSchema);

  const tabs: { id: Tab; label: string }[] = [
    { id: "sql", label: "SQL" },
    { id: "mongo", label: "MongoDB" },
    { id: "json", label: "JSON Filter" },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Tab bar */}
      <div className="flex border-b border-forge-rim">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[1px] ${
              activeTab === tab.id
                ? "text-forge-ember border-forge-ember"
                : "text-forge-ash border-transparent hover:text-forge-silver"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 overflow-auto font-mono text-sm">
        {activeTab === "sql" && (
          <SqlFormatter tree={tree} schemaKey={activeSchema} />
        )}
        {activeTab === "mongo" && (
          <MongoFormatter tree={tree} />
        )}
        {activeTab === "json" && (
          <JsonFormatter tree={tree} />
        )}
      </div>
    </div>
  );
}
