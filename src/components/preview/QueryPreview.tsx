"use client";

import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useQueryStore } from "@/store/queryStore";
import { useSchemaStore } from "@/store/schemaStore";
import { useUIStore } from "@/store/uiStore";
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
    <div className="h-full flex flex-col">
      {/* Tab bar */}
      <div className="flex items-center justify-between border-b border-forge-rim pr-4">
        <div className="flex">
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

        <div className="flex items-center gap-4">
          {errorCount > 0 && (
            <span className="text-forge-danger text-xs font-mono animate-pulse">
              ⚠ {errorCount} {errorCount === 1 ? "error" : "errors"}
            </span>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="text-forge-ash hover:text-forge-ember text-xs font-mono transition-colors"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Content Area */}
      <motion.div
        key={lastExecutedAt}
        animate={{
          boxShadow: [
            "0 0 0px #f97316",
            "0 0 16px #f97316",
            "0 0 0px #f97316",
          ],
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex-1 p-4 overflow-auto font-mono text-sm relative"
      >
        {isEmpty && (
          <div className="mb-4 text-forge-ash text-xs italic">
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
