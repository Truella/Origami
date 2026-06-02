'use client'

import { useState } from 'react'
import Sidebar from '@/components/ui/Sidebar'
import MobileMenuButton from '@/components/ui/MobileMenuButton'
import ThemeToggle from '@/components/ui/ThemeToggle'
import QueryPreview from '@/components/preview/QueryPreview'
import ResultsPanel from '@/components/results/ResultsPanel'

interface LayoutWrapperProps {
  children: React.ReactNode
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const toggleMobileMenu = () => {
    setIsMobileOpen(!isMobileOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileOpen(false)
  }

  return (
    <>
      <MobileMenuButton onClick={toggleMobileMenu} />
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <Sidebar isMobileOpen={isMobileOpen} onMobileClose={closeMobileMenu} />

        {/* Main area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top nav bar */}
          <header className="h-12 bg-surface border-b border-border flex items-center justify-between px-4 shrink-0">
            <span className="text-sm font-semibold text-text-primary tracking-tight">
              Origami
            </span>
            <ThemeToggle />
          </header>

          {/* Content area: builder (top) + preview + results (bottom) */}
          <div className="flex-1 overflow-hidden flex flex-col divide-y divide-border">
            {/* Builder zone */}
            <section className="flex-1 overflow-y-auto p-6 min-h-[200px]">
              {children}
            </section>
            {/* Preview + Results zone */}
            <section className="h-[340px] flex divide-x divide-border">
              <div className="flex-1 overflow-auto">
                <QueryPreview />
              </div>
              <div className="flex-1 overflow-auto">
                <ResultsPanel />
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  )
}
