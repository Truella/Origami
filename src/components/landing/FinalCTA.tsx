'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'

export default function FinalCTA() {
  return (
    <section className="w-full border-t border-border py-20 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-xl mx-auto text-center w-full"
      >
        <h2 className="text-2xl md:text-3xl font-semibold text-text-primary tracking-tight mb-4">
          Ready to build?
        </h2>
        <p className="text-text-secondary text-sm mb-8">
          No setup. No database connection required. Open the builder and start
          querying immediately.
        </p>
        <Link
          href="/builder"
          className="inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground text-sm font-semibold px-8 py-3 rounded-md hover:opacity-90 transition-opacity w-full sm:w-auto cursor-pointer"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={2} />
          Open Origami
        </Link>
      </motion.div>
    </section>
  )
}