'use client'

import { useState, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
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
  CodeIcon,
  HelpCircleIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'

const navItems = [
  { label: 'Builder',       href: '/builder',          icon: CodeIcon },
  { label: 'Schema',        href: '/builder/schema',   icon: Database01Icon },
  { label: 'History',       href: '/builder/history',  icon: Clock01Icon },
  { label: 'Saved Queries', href: '/builder/presets',  icon: BookmarkIcon },
]

interface SidebarItemProps {
  icon: IconSvgElement
  label: string
  href: string
  collapsed: boolean
  isActive: boolean
}

function SidebarItem({ icon: Icon, label, href, collapsed, isActive }: SidebarItemProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 })
  const linkRef = useRef<HTMLAnchorElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout>(undefined)

  const handleMouseEnter = () => {
    if (collapsed && linkRef.current) {
      const rect = linkRef.current.getBoundingClientRect()
      setTooltipPos({ top: rect.top + 4, left: rect.right + 10 })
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
      <Link
        href={href}
        ref={linkRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`flex items-center transition-colors  cursor-pointer ${
          collapsed
            ? "justify-center w-full py-3  hover:bg-surface-elevated border-b-2"
            : "gap-3 px-3 py-4 text-sm w-full border-r-2"
        } ${
          isActive
            ? "text-accent bg-surface-elevated border-accent"
            : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated border-transparent"
        }`}
      >
        <HugeiconsIcon icon={Icon} size={collapsed ? 24 : 20} strokeWidth={isActive ? 2 : 1.5} color="currentColor" />
        {!collapsed && <span className={isActive ? "text-text-primary" : ""}>{label}</span>}
      </Link>
      {collapsed && showTooltip && createPortal(
        <span
          className="fixed z-60 text-text-tertiary whitespace-nowrap text-xs px-2 py-1 rounded bg-surface-elevated border border-border"
          style={{
            top: tooltipPos.top,
            left: tooltipPos.left,
          }}
        >
          {label}
        </span>,
        document.body
      )}
    </div>
  )
}

interface SidebarProps {
  isMobileOpen?: boolean
  onMobileClose?: () => void
  onOpenShortcuts?: () => void
  isCollapsed?: boolean
  onCollapseChange?: (collapsed: boolean) => void
}

function useIsMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

export default function Sidebar({ isMobileOpen = false, onMobileClose, onOpenShortcuts, isCollapsed = false, onCollapseChange }: SidebarProps) {
  const { theme, setTheme } = useTheme()
  const mounted = useIsMounted()
  const pathname = usePathname()

  const isDark = theme === 'dark'

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  const toggleCollapse = () => {
    onCollapseChange?.(!isCollapsed)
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
          ${isMobileOpen ? 'translate-x-0 ' : '-translate-x-full md:translate-x-0'}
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
          {navItems.map((item) => (
            <SidebarItem
              key={item.href}
              {...item}
              collapsed={isCollapsed}
              isActive={pathname === item.href}
            />
          ))}
          {/* Shortcuts button */}
          <button
            onClick={onOpenShortcuts}
            className={`flex items-center transition-colors cursor-pointer w-full ${
              isCollapsed
                ? "justify-center py-3 hover:bg-surface-elevated"
                : "gap-3 px-3 py-4 text-sm hover:bg-surface-elevated"
            } text-text-secondary hover:text-text-primary`}
          >
            <HugeiconsIcon icon={HelpCircleIcon} size={isCollapsed ? 24 : 20} strokeWidth={1.5} color="currentColor" />
            {!isCollapsed && <span>Shortcuts</span>}
          </button>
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
