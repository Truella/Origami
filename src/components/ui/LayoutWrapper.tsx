'use client'

import { useState } from 'react'
import Sidebar from '@/components/ui/Sidebar'
import MobileMenuButton from '@/components/ui/MobileMenuButton'
import ThemeToggle from '@/components/ui/ThemeToggle'
import BottomPanel from '@/components/ui/BottomPanel'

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
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Mobile Header */}
      <header className="md:hidden h-12 bg-surface border-b border-border flex items-center px-4 shrink-0">
        <MobileMenuButton onClick={toggleMobileMenu} />
        <span className="ml-10 text-sm font-semibold text-text-primary tracking-tight">
          Origami
        </span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar isMobileOpen={isMobileOpen} onMobileClose={closeMobileMenu} />

        {/* Main area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Desktop Header */}
          <header className="hidden md:flex h-12 bg-surface border-b border-border items-center justify-between px-4 shrink-0">
            <span className="text-sm font-semibold text-text-primary tracking-tight">
              Origami
            </span>
            <ThemeToggle />
          </header>

          {/* Content area: builder (top) + preview + results (bottom) */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {/* Builder zone */}
            <section className="flex-1 overflow-y-auto p-6 min-h-[200px]">
              {children}
            </section>
            
            {/* Collapsible Output Panel */}
            <BottomPanel />
          </div>
        </main>
      </div>
    </div>
  )
}


