"use client";

import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { useUIStore } from "@/store/uiStore";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	Copy01Icon,
	AlertCircleIcon,
	Download01Icon,
LayoutRightIcon,
} from "@hugeicons/core-free-icons";
import {
  generateSQL,
  generateMongo,
  generateJSONFilter,
} from "@/lib/queryEngine/generator";
import SqlFormatter from "./SqlFormatter";
import MongoFormatter from "./MongoFormatter";
import JsonFormatter from "./JsonFormatter";

type Tab = "sql" | "mongo" | "json";

export default function QueryPreview() {
  const [activeTab, setActiveTab] = useState<Tab>("sql");
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const tree = useQueryStore((s) => s.tree);
  const validationErrors = useQueryStore((s) => s.validationErrors);
  const activeSchema = useSchemaStore((s) => s.activeSchema);
  const copyTrigger = useUIStore((s) => s.copyTrigger);
  const lastExecutedAt = useUIStore((s) => s.lastExecutedAt);
  const toggleQueryPreview = useUIStore((s) => s.toggleQueryPreview);

  const sqlOutput = useMemo(() => generateSQL(tree, activeSchema), [tree, activeSchema]);
  const mongoOutput = useMemo(() => generateMongo(tree), [tree]);
  const jsonOutput = useMemo(() => generateJSONFilter(tree), [tree]);

  const isEmpty = !sqlOutput;
  const errorCount = validationErrors.length;

  const handleCopy = useCallback(() => {
    let text = "";
    if (activeTab === "sql") text = sqlOutput;
    if (activeTab === "mongo")
      text = JSON.stringify(mongoOutput, null, 2);
    if (activeTab === "json")
      text = JSON.stringify(jsonOutput, null, 2);

    if (!text) return;

    navigator.clipboard.writeText(text);
    setCopied(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 1500);
  }, [activeTab, sqlOutput, mongoOutput, jsonOutput]);

  const handleExport = useCallback(() => {
    let text = ''
    let ext = '.json'
    if (activeTab === 'sql') {
      text = sqlOutput
      ext = '.sql'
    } else if (activeTab === 'mongo') {
      text = JSON.stringify(mongoOutput, null, 2)
    } else if (activeTab === 'json') {
      text = JSON.stringify(jsonOutput, null, 2)
    }
    if (!text) return
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `query-${activeTab}-${Date.now()}${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }, [activeTab, sqlOutput, mongoOutput, jsonOutput])

  // Handle keyboard shortcut trigger
  useEffect(() => {
    if (copyTrigger > 0) {
      const timer = setTimeout(() => handleCopy(), 0);
      return () => clearTimeout(timer);
    }
  }, [copyTrigger, handleCopy]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const tabs: { id: Tab; label: string }[] = [
    { id: "sql", label: "SQL" },
    { id: "mongo", label: "MongoDB" },
    { id: "json", label: "JSON Filter" },
  ];

  return (
    <div className="h-full flex flex-col bg-surface">
      {/* Tab bar */}
      <div className="flex items-center border-b border-border px-4 gap-1 shrink-0 h-10">
        <div className="flex h-full items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 h-full text-xs transition-colors flex items-center ${
                activeTab === tab.id
                  ? "text-text-primary font-medium border-b-2 border-text-primary pb-px"
                  : "text-text-tertiary hover:text-text-secondary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorCount > 0 && (
          <div className="ml-2 text-xs text-danger flex items-center gap-1">
            <HugeiconsIcon icon={AlertCircleIcon} size={12} strokeWidth={1.5} />
            <span>{errorCount}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleExport}
          className="ml-auto text-text-tertiary hover:text-text-primary transition-colors text-xs flex items-center gap-1.5"
        >
          <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={1.5} />
          <span>Export</span>
        </button>

        <div className="w-px h-4 bg-border mx-2" />

        <button
          type="button"
          onClick={handleCopy}
          className="text-text-tertiary hover:text-text-primary transition-colors text-xs flex items-center gap-1.5 mr-2"
        >
          <HugeiconsIcon icon={Copy01Icon} size={14} strokeWidth={1.5} />
          <span>{copied ? "Copied!" : "Copy"}</span>
        </button>

        <div className="w-px h-4 bg-border mx-1" />

        <button
          type="button"
          onClick={toggleQueryPreview}
          className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
          title="Collapse preview"
        >
          <HugeiconsIcon icon={LayoutRightIcon} size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* Content Area */}
      <motion.div
        key={lastExecutedAt}
        className="flex-1 p-4 overflow-auto font-mono text-sm relative"
      >
        {isEmpty && (
          <div className="text-text-tertiary text-sm italic">
            Add conditions to the builder to preview your query
          </div>
        )}

        {activeTab === "sql" && (
          <SqlFormatter tree={tree} schemaKey={activeSchema} />
        )}
        {activeTab === "mongo" && (
          <MongoFormatter tree={tree} />
        )}
        {activeTab === "json" && (
          <JsonFormatter tree={tree} />
        )}
      </motion.div>
    </div>
  );
}

