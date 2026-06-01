"use client";

import React, { useState, useCallback } from "react";
import { useUIStore } from "@/store/uiStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import ShortcutsModal from "./ui/ShortcutsModal";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const { triggerExecute, triggerCopy, triggerSavePreset } = useUIStore();

  const handleExecute = useCallback(() => {
    triggerExecute();
  }, [triggerExecute]);

  const handleSavePreset = useCallback(() => {
    triggerSavePreset();
  }, [triggerSavePreset]);

  const handleCopyPreview = useCallback(() => {
    triggerCopy();
  }, [triggerCopy]);

  const handleOpenHelp = useCallback(() => {
    setHelpModalOpen(true);
  }, []);

  useKeyboardShortcuts({
    onExecute: handleExecute,
    onSavePreset: handleSavePreset,
    onCopyPreview: handleCopyPreview,
    onOpenHelp: handleOpenHelp,
  });

  return (
    <>
      {children}
      <ShortcutsModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />
    </>
  );
}
