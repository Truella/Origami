import { HugeiconsIcon } from '@hugeicons/react'
import { Database01Icon } from '@hugeicons/core-free-icons'
import ThemeToggle from '@/components/ui/ThemeToggle'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-12 h-14 border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <span className="text-sm font-semibold text-text-primary tracking-tight">Origami</span>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            href="/builder"
            className="bg-accent text-accent-foreground text-sm font-medium px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
          >
            Open Builder
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 md:py-32 max-w-3xl mx-auto w-full">
        {/* Eyebrow label */}
        <div className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary border border-border rounded-full px-3 py-1.5 mb-6">
          <HugeiconsIcon icon={Database01Icon} size={12} strokeWidth={2} />
          Visual Query Builder
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-6xl font-semibold text-text-primary tracking-tight leading-tight mb-4">
          Build queries.<br />Without writing them.
        </h1>

        {/* Subheadline */}
        <p className="text-base md:text-lg text-text-secondary max-w-xl mb-8 leading-relaxed">
          Origami turns complex database logic into a visual interface.
          Construct nested conditions, preview SQL and MongoDB output,
          and execute against live data — all without touching a keyboard.
        </p>

        {/* CTA buttons */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <a
            href="/builder"
            className="bg-accent text-accent-foreground text-sm font-semibold px-6 py-2.5 rounded-md hover:opacity-90 transition-opacity"
          >
            Start Building
          </a>
          <a
            href="#how-it-works"
            className="text-text-secondary text-sm px-6 py-2.5 rounded-md border border-border hover:border-text-secondary hover:text-text-primary transition-colors"
          >
            See how it works
          </a>
        </div>
      </section>
    </div>
  )
}
