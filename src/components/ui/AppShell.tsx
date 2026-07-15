'use client'

import React, { useState, useCallback, useEffect } from "react"
import { usePathname } from 'next/navigation'
import { useUIStore } from "@/store/uiStore"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"
import Sidebar from '@/components/ui/Sidebar'
import ThemeToggle from '@/components/ui/ThemeToggle'
import BottomPanel from '@/components/ui/BottomPanel'
import ShortcutsModal from "@/components/ui/ShortcutsModal"
import SavePresetModal from "@/components/ui/SavePresetModal"
import MobileMenuButton from '@/components/ui/MobileMenuButton'
import SmallScreenWarning from '@/components/ui/SmallScreenWarning'
import Link from "next/link"

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isBuilder = pathname.startsWith('/builder')
  const isBuilderMain = pathname === '/builder'
  const setPanelOpen = useUIStore((s) => s.setPanelOpen)

  const [helpModalOpen, setHelpModalOpen] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const { triggerExecute, triggerCopy, triggerSavePreset } = useUIStore()

  const handleExecute = useCallback(() => {
    triggerExecute()
  }, [triggerExecute])

  const handleSavePreset = useCallback(() => {
    triggerSavePreset()
  }, [triggerSavePreset])

  const handleCopyPreview = useCallback(() => {
    triggerCopy()
  }, [triggerCopy])

  const handleOpenHelp = useCallback(() => {
    setHelpModalOpen(true)
  }, [])

  const toggleMobileMenu = () => setIsMobileOpen(!isMobileOpen)
  const closeMobileMenu = () => setIsMobileOpen(false)

  // Close bottom panel when navigating away from exact /builder route
  useEffect(() => {
    if (!isBuilderMain) {
      setPanelOpen(false)
    }
  }, [isBuilderMain, setPanelOpen])

  useKeyboardShortcuts({
    onExecute: handleExecute,
    onSavePreset: handleSavePreset,
    onCopyPreview: handleCopyPreview,
    onOpenHelp: handleOpenHelp,
  })

  if (!isBuilder) return (
    <>
      {children}
      <ShortcutsModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />
      <SavePresetModal />
    </>
  )

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <SmallScreenWarning />
      {/* Mobile Header */}
      <header className="md:hidden h-12 bg-surface border-b border-border flex items-center px-4 shrink-0">
        <MobileMenuButton onClick={toggleMobileMenu} />
        <Link href="/" className="ml-10 text-sm font-semibold text-text-primary tracking-tight hover:opacity-80 transition-opacity cursor-pointer">
          Origami
        </Link>
      </header>

    <div className="flex h-screen overflow-hidden max-w-[1600px] mx-auto w-full">
    <Sidebar isMobileOpen={isMobileOpen} onMobileClose={closeMobileMenu} onOpenShortcuts={handleOpenHelp} isCollapsed={isSidebarCollapsed} onCollapseChange={setIsSidebarCollapsed} />
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Desktop Header */}
          <header className="hidden md:flex h-12 bg-surface border-b border-border items-center justify-between px-4 shrink-0">
            {isSidebarCollapsed && (
              <Link href="/" className="text-sm font-semibold text-text-primary tracking-tight hover:opacity-80 transition-opacity cursor-pointer">
                Origami
              </Link>
            )}
            {!isSidebarCollapsed && <div />}
            <ThemeToggle />
          </header>
          <div className="flex-1 overflow-hidden flex flex-col">
            <section className="flex-1 overflow-y-auto p-6">
              {children}
            </section>
            {isBuilderMain && <BottomPanel />}
          </div>
        </main>
      </div>

      <ShortcutsModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />
      <SavePresetModal />
    </div>
  )
}
