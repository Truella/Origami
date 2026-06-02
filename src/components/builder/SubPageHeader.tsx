import Link from 'next/link'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'

interface SubPageHeaderProps {
  title: string
  description?: string
}

export default function SubPageHeader({ title, description }: SubPageHeaderProps) {
  return (
    <div className="border-b border-border px-6 py-4 shrink-0">
      <Link
        href="/builder"
        className="inline-flex items-center gap-1.5 text-xs text-text-tertiary hover:text-text-primary transition-colors mb-3 cursor-pointer"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={14} strokeWidth={2} />
        Back to Builder
      </Link>
      <h1 className="text-base font-semibold text-text-primary tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="text-xs text-text-secondary mt-0.5">{description}</p>
      )}
    </div>
  )
}
