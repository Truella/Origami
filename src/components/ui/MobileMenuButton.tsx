'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Menu01Icon } from '@hugeicons/core-free-icons'

interface MobileMenuButtonProps {
  onClick: () => void
}

export default function MobileMenuButton({ onClick }: MobileMenuButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed top-3 left-3 z-50 md:hidden text-text-secondary hover:text-text-primary transition-colors p-1.5 rounded-md hover:bg-surface-elevated"
      aria-label="Open sidebar"
    >
      <HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={1.5} />
    </button>
  )
}
