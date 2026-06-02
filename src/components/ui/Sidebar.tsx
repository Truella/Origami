'use client'

import { useState, useRef, useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Database01Icon,
  Clock01Icon,
  BookmarkIcon,
  LeftToRightListBulletIcon,
  Sun01Icon,
  Moon01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Menu01Icon,
} from '@hugeicons/core-free-icons'
import HistoryPanel from '@/components/sidebar/HistoryPanel'
import PresetsPanel from '@/components/sidebar/PresetsPanel'
import ThemeToggle from '@/components/ui/ThemeToggle'

interface SidebarItemProps {
  icon: React.ComponentType<any>
  label: string
  collapsed: boolean
  onClick?: () => void
  tooltip?: string
}

function SidebarItem({ icon: Icon, label, collapsed, onClick, tooltip }: SidebarItemProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()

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
        className="flex items-center gap-3 px-3 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors text-sm w-full group"
      >
        <HugeiconsIcon icon={Icon} size={20} strokeWidth={1.5} />
        {!collapsed && <span>{label}</span>}
        {collapsed && (
          <span className="group-hover:opacity-100 opacity-0 invisible group-hover:visible text-text-tertiary absolute left-full ml-2 whitespace-nowrap text-xs px-2 py-1 rounded bg-surface-elevated border border-border">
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

export default function Sidebar({ isMobileOpen = false, onMobileClose }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    // Get initial theme
    const theme = document.documentElement.getAttribute('data-theme') || 'dark'
    setIsDark(theme === 'dark')

    // Listen for theme changes
    const observer = new MutationObserver(() => {
      const newTheme = document.documentElement.getAttribute('data-theme') || 'dark'
      setIsDark(newTheme === 'dark')
    })

    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [])

  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark'
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('theme', newTheme)
    setIsDark(newTheme === 'dark')
  }

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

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
          ${isCollapsed ? 'w-[56px]' : 'w-[240px]'}
          ${isMobileOpen ? 'translate-x-0 -translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header: logo + collapse toggle */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-border-subtle shrink-0 h-12">
          {!isCollapsed && (
            <span className="text-text-primary font-medium text-sm tracking-tight">
              Origami
            </span>
          )}
          <button
            onClick={toggleCollapse}
            className="text-text-tertiary hover:text-text-primary transition-colors p-1 hidden md:block"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <HugeiconsIcon
              icon={isCollapsed ? ArrowRight01Icon : ArrowLeft01Icon}
              size={16}
              strokeWidth={1.5}
            />
          </button>
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="text-text-tertiary hover:text-text-primary transition-colors p-1 md:hidden"
            aria-label="Close sidebar"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={16}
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
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors text-sm w-full"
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
