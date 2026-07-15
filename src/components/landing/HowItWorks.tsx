'use client'

import { motion } from 'framer-motion'
import { HugeiconsIcon } from '@hugeicons/react'
import { Database01Icon, FilterIcon, PlayIcon } from '@hugeicons/core-free-icons'
import { SCHEMAS } from '@/lib/schemas'
import type { SchemaKey } from '@/lib/queryEngine/types'

function capitalize(key: string) {
  return key.charAt(0).toUpperCase() + key.slice(1)
}

function schemaList(): string {
  const keys = Object.keys(SCHEMAS) as SchemaKey[]
  const names = keys.map(capitalize)
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} or ${names[1]}`
  const head = names.slice(0, -1).join(', ')
  return `${head}, or ${names[names.length - 1]}`
}

const steps = [
  {
    number: '01',
    icon: Database01Icon,
    title: 'Choose a schema',
    description:
      'Select from {schemas}. The builder adapts — showing the right fields, operators, and input types for each.',
  },
  {
    number: '02',
    icon: FilterIcon,
    title: 'Build your conditions',
    description:
      'Add rules, nest groups, combine AND and OR logic. Drag to reorder. The query preview updates in real time.',
  },
  {
    number: '03',
    icon: PlayIcon,
    title: 'Execute and inspect',
    description:
      'Run your query against a live dataset. See matching results instantly. Export as SQL, MongoDB, or JSON.',
  },
]

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
}

const cardVariants = {
	hidden: { opacity: 0, y: 24 },
	show: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.5, ease: "easeOut" as const },
	},
};

const headingVariants = {
	hidden: { opacity: 0, y: 16 },
	show: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.5, ease: "easeOut" as const },
	},
};


export default function HowItWorks() {
  const description = steps[0].description.replace('{schemas}', schemaList())

  return (
    <section
      id="how-it-works"
      className="w-full border-t border-border py-20 px-6"
    >
      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          {/* Section heading */}
          <motion.div variants={headingVariants} className="text-center mb-12">
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-widest mb-3">
              How it works
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold text-text-primary tracking-tight">
              Three steps to your query
            </h2>
          </motion.div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                variants={cardVariants}
                className="flex flex-col gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                  <HugeiconsIcon
                    icon={step.icon}
                    size={20}
                    strokeWidth={1.5}
                    color="currentColor"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-text-tertiary mb-1">
                    {step.number}
                  </p>
                  <h3 className="text-sm font-semibold text-text-primary mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {i === 0 ? description : step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
