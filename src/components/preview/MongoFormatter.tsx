"use client";

import React from "react";
import { generateMongo } from "@/lib/queryEngine/generator";
import type { QueryTree } from "@/lib/queryEngine/types";
import { colorizeJSON } from "./colorizeJSON";

interface MongoFormatterProps {
  tree: QueryTree;
}

function MongoFormatter({ tree }: MongoFormatterProps) {
  const result = generateMongo(tree);
  const isEmpty = Object.keys(result).length === 0;

  if (isEmpty) {
    return (
      <span className="text-text-tertiary text-sm italic">
        Start adding conditions to see your query...
      </span>
    );
  }


  const json = JSON.stringify(result, null, 2);

  return (
    <pre className="font-mono text-sm whitespace-pre-wrap break-all">
      {colorizeJSON(json)}
    </pre>
  );
}

export default React.memo(MongoFormatter);
