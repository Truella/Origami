'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import ThemeToggle from '@/components/ui/ThemeToggle'

export default function LandingNav() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex items-center justify-between px-6 md:px-12 h-14 border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10 max-w-300 w-full mx-auto"
    >
      <span className="text-sm font-semibold text-text-primary tracking-tight">
        Origami
      </span>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Link
          href="/builder"
          className="bg-accent text-accent-foreground text-xs md:text-sm font-medium px-3 py-1.5 md:px-4 md:py-2 rounded-md hover:opacity-90 transition-opacity cursor-pointer"
        >
          Open Builder
        </Link>
      </div>
    </motion.nav>
  )
}