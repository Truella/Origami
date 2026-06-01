"use client";

import React from "react";
import { generateSQL } from "@/lib/queryEngine/generator";
import type { QueryTree, SchemaKey } from "@/lib/queryEngine/types";

interface SqlFormatterProps {
  tree: QueryTree;
  schemaKey: SchemaKey;
}

type TokenType = "keyword" | "field" | "string" | "number" | "operator" | "text";

interface Token {
  type: TokenType;
  value: string;
}

const KEYWORDS = [
  "SELECT",
  "FROM",
  "WHERE",
  "AND",
  "OR",
  "NOT",
  "IN",
  "BETWEEN",
  "LIKE",
  "IS",
  "NULL",
  "REGEXP",
];
const OPERATORS = ["=", "!=", ">", "<", ">=", "<="];

function tokenizeSQL(sql: string): Token[] {
  // Split by: quotes (strings), parentheses, commas, operators, or whitespace
  const tokens: Token[] = [];
  const regex = /('(?:''|[^'])*'|\(|\)|,|!=|>=|<=|=|>|<|\s+)/g;
  const parts = sql.split(regex).filter((p) => p !== "");

  let lastWasKeyword = false;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const trimmed = part.trim();

    if (!trimmed) {
      tokens.push({ type: "text", value: part });
      continue;
    }

    if (trimmed.startsWith("'")) {
      tokens.push({ type: "string", value: part });
      lastWasKeyword = false;
    } else if (KEYWORDS.includes(trimmed.toUpperCase())) {
      tokens.push({ type: "keyword", value: part });
      lastWasKeyword = true;
    } else if (OPERATORS.includes(trimmed)) {
      tokens.push({ type: "operator", value: part });
      lastWasKeyword = false;
    } else if (/^\d+$/.test(trimmed)) {
      tokens.push({ type: "number", value: part });
      lastWasKeyword = false;
    } else if (["(", ")", ",", "*"].includes(trimmed)) {
      tokens.push({ type: "text", value: part });
      lastWasKeyword = false;
    } else {
      // If it follows WHERE, AND, or OR, it's likely a field name
      // Simple heuristic for "identifiers before operators" as per prompt
      // or after certain keywords
      const prevNonSpace = tokens
        .filter((t) => t.type !== "text")
        .slice(-1)[0]?.value?.toUpperCase();
      if (
        prevNonSpace === "WHERE" ||
        prevNonSpace === "AND" ||
        prevNonSpace === "OR"
      ) {
        tokens.push({ type: "field", value: part });
      } else {
        tokens.push({ type: "text", value: part });
      }
      lastWasKeyword = false;
    }
  }

  return tokens;
}

const TOKEN_STYLES: Record<TokenType, string> = {
  keyword: "text-forge-spark font-bold",
  field: "text-forge-ember",
  string: "text-forge-safe",
  number: "text-forge-silver",
  operator: "text-forge-ash",
  text: "",
};

export default function SqlFormatter({ tree, schemaKey }: SqlFormatterProps) {
  const sql = generateSQL(tree, schemaKey);

  if (!sql) {
    return (
      <span className="text-forge-ash italic">
        Start adding conditions to see your query...
      </span>
    );
  }

  const tokens = tokenizeSQL(sql);

  return (
    <pre className="font-mono text-sm whitespace-pre-wrap break-all">
      {tokens.map((token, i) => (
        <span key={i} className={TOKEN_STYLES[token.type]}>
          {token.value}
        </span>
      ))}
    </pre>
  );
}
