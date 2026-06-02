'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { HugeiconsIcon } from '@hugeicons/react'
import { Database01Icon } from '@hugeicons/core-free-icons'

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
	hidden: { opacity: 0, y: 16 },
	show: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.5, ease: "easeOut" as const },
	},
};

export default function HeroSection() {
  return (
    <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 md:py-32 max-w-3xl mx-auto w-full">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col items-center w-full"
      >
        {/* Eyebrow */}
        <motion.div
          variants={item}
          className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary border border-border rounded-full px-3 py-1.5 mb-6"
        >
          <HugeiconsIcon icon={Database01Icon} size={12} strokeWidth={2} />
          Visual Query Builder
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={item}
          className="text-4xl md:text-6xl font-semibold text-text-primary tracking-tight leading-tight mb-4 break-words"
        >
          Build queries.
          <br />
          Without writing them.
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={item}
          className="text-base md:text-lg text-text-secondary max-w-xl mb-8 leading-relaxed"
        >
          Origami turns complex database logic into a visual interface.
          Construct nested conditions, preview SQL and MongoDB output, and
          execute against live data — all without touching a keyboard.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={item}
          className="flex items-center gap-3 flex-wrap justify-center w-full sm:w-auto"
        >
          <Link
            href="/builder"
            className="bg-accent text-accent-foreground text-sm font-semibold px-6 py-2.5 rounded-md hover:opacity-90 transition-opacity w-full sm:w-auto cursor-pointer"
          >
            Start Building
          </Link>
          <Link
            href="#how-it-works"
            className="text-text-secondary text-sm px-6 py-2.5 rounded-md border border-border hover:border-text-secondary hover:text-text-primary transition-colors w-full sm:w-auto cursor-pointer"
          >
            See how it works
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}