'use client'

import { useState, useRef, useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import {
  Database01Icon,
  Clock01Icon,
  BookmarkIcon,
  Sun01Icon,
  Moon01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'

interface SidebarItemProps {
  icon: IconSvgElement
  label: string
  collapsed: boolean
  onClick?: () => void
}

function SidebarItem({ icon: Icon, label, collapsed, onClick }: SidebarItemProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>(undefined)

  const handleMouseEnter = () => {
    if (collapsed) {
      timeoutRef.current = setTimeout(() => {
        setShowTooltip(true)
      }, 500)
    }
  }

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setShowTooltip(false)
  }

  return (
    <div className="relative">
      <button
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={
          collapsed
            ? "flex items-center justify-center w-full py-3 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors rounded-md cursor-pointer"
            : "flex items-center gap-3 px-3 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors text-sm w-full cursor-pointer"
        }
      >
        <HugeiconsIcon icon={Icon} size={collapsed ? 24 : 20} strokeWidth={1.5} />
        {!collapsed && <span>{label}</span>}
        {collapsed && showTooltip && (
          <span className="opacity-100 visible text-text-tertiary absolute left-full ml-2 whitespace-nowrap text-xs px-2 py-1 rounded bg-surface-elevated border border-border z-[60]">
            {label}
          </span>
        )}
      </button>
    </div>
  )
}

interface SidebarProps {
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

function useIsMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

export default function Sidebar({ isMobileOpen = false, onMobileClose }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { theme, setTheme } = useTheme()
  const mounted = useIsMounted()

  const isDark = theme === 'dark'

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  if (!mounted) return null

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`
          fixed md:relative z-50 h-screen shrink-0 bg-surface border-r border-border flex flex-col
          transition-all duration-200 md:translate-x-0
          ${isCollapsed ? 'w-[60px]' : 'w-[240px]'}
          ${isMobileOpen ? 'translate-x-0 -translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header: logo + collapse toggle */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-border-subtle shrink-0 h-12">
          {!isCollapsed && (
            <Link href="/" className="text-text-primary font-medium text-sm tracking-tight hover:opacity-80 transition-opacity">
              Origami
            </Link>
          )}
          <button
            onClick={toggleCollapse}
            className="text-text-tertiary hover:text-text-primary transition-colors p-1 hidden md:block cursor-pointer"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <HugeiconsIcon
              icon={isCollapsed ? ArrowRight01Icon : ArrowLeft01Icon}
              size={20}
              strokeWidth={1.5}
            />
          </button>
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="text-text-tertiary hover:text-text-primary transition-colors p-1 md:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={20}
              strokeWidth={1.5}
            />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <SidebarItem
            icon={Database01Icon}
            label="Schema"
            collapsed={isCollapsed}
          />
          <SidebarItem
            icon={Clock01Icon}
            label="History"
            collapsed={isCollapsed}
          />
          <SidebarItem
            icon={BookmarkIcon}
            label="Saved Queries"
            collapsed={isCollapsed}
          />
        </nav>

        {/* Bottom: theme toggle */}
        <div className="border-t border-border-subtle p-3 shrink-0">
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors text-sm w-full ${isCollapsed ? 'justify-center px-0' : ''} cursor-pointer`}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <HugeiconsIcon
              icon={isDark ? Sun01Icon : Moon01Icon}
              size={20}
              strokeWidth={1.5}
            />
            {!isCollapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
