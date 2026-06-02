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

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const trimmed = part.trim();

    if (!trimmed) {
      tokens.push({ type: "text", value: part });
      continue;
    }

    if (trimmed.startsWith("'")) {
      tokens.push({ type: "string", value: part });
    } else if (KEYWORDS.includes(trimmed.toUpperCase())) {
      tokens.push({ type: "keyword", value: part });
    } else if (OPERATORS.includes(trimmed)) {
      tokens.push({ type: "operator", value: part });
    } else if (/^\d+$/.test(trimmed)) {
      tokens.push({ type: "number", value: part });
    } else if (["(", ")", ",", "*"].includes(trimmed)) {
      tokens.push({ type: "text", value: part });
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
    }
  }

  return tokens;
}

const TOKEN_STYLES: Record<TokenType, string> = {
  keyword: "text-text-primary font-semibold",
  field: "text-success",
  string: "text-text-secondary",
  number: "text-text-primary",
  operator: "text-text-tertiary",
  text: "",
};

function SqlFormatter({ tree, schemaKey }: SqlFormatterProps) {
  const sql = generateSQL(tree, schemaKey);

  if (!sql) {
    return (
      <span className="text-text-tertiary text-sm italic">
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


export default React.memo(SqlFormatter);
