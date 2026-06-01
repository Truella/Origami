"use client";

import React from "react";

interface EmptyStateProps {
  variant: "idle" | "no-results";
}

export default function EmptyState({ variant }: EmptyStateProps) {
  const isIdle = variant === "idle";

  return (
    <div className="h-full flex flex-col items-center justify-center text-forge-ash p-8 text-center">
      <div className="mb-6 relative">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isIdle ? "text-forge-rim" : "text-forge-ash"}
        >
          {/* Anvil shape: Body */}
          <path d="M12 28 C12 24 20 20 32 20 C44 20 52 24 52 28 L52 40 L12 40 Z" />
          {/* Anvil shape: Legs */}
          <path d="M20 40 L16 52" />
          <path d="M44 40 L48 52" />
          <path d="M14 52 L50 52" />
          
          {/* Variant specific icon part */}
          {!isIdle && (
            <path d="M28 26 L36 34 M36 26 L28 34" strokeWidth="3" />
          )}
        </svg>
      </div>

      <h3 className="text-lg font-medium text-forge-silver mb-2">
        {isIdle
          ? "Build your query and execute to see results"
          : "No records matched your query"}
      </h3>
      <p className="text-sm italic">
        {isIdle
          ? "Use the builder above to add conditions"
          : "Try adjusting your conditions"}
      </p>
    </div>
  );
}
