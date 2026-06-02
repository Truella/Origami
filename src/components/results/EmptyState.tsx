"use client";

import React from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import { Database01Icon, FilterRemoveIcon } from "@hugeicons/core-free-icons";

interface EmptyStateProps {
  variant: "idle" | "no-results";
}

export default function EmptyState({ variant }: EmptyStateProps) {
  const isIdle = variant === "idle";

  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
      <div className="mb-2">
        {isIdle ? (
          <HugeiconsIcon
            icon={Database01Icon}
            size={40}
            strokeWidth={1}
            className="text-text-tertiary"
          />
        ) : (
          <HugeiconsIcon
            icon={FilterRemoveIcon}
            size={40}
            strokeWidth={1}
            className="text-text-tertiary"
          />
        )}
      </div>

      <h3 className="text-sm font-medium text-text-secondary mt-3">
        {isIdle
          ? "Build your query and execute to see results"
          : "No records matched your query"}
      </h3>
      <p className="text-xs text-text-tertiary mt-1">
        {isIdle
          ? "Use the builder above to add conditions"
          : "Try adjusting your conditions"}
      </p>
    </div>
  );
}

