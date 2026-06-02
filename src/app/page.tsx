import { HugeiconsIcon } from '@hugeicons/react'
import {
  Database01Icon,
  FilterIcon,
  PlayIcon,
} from '@hugeicons/core-free-icons'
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

      {/* How it works */}
      <section id="how-it-works" className="w-full border-t border-border py-20 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Section label */}
          <p className="text-xs font-medium text-text-tertiary uppercase tracking-widest mb-3 text-center">
            How it works
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-text-primary tracking-tight text-center mb-12">
            Three steps to your query
          </h2>

          {/* Steps grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                <HugeiconsIcon icon={Database01Icon} size={20} strokeWidth={1.5} color="currentColor" className="text-text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-text-tertiary mb-1">01</p>
                <h3 className="text-sm font-semibold text-text-primary mb-2">Choose a schema</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Select from Users, Orders, or Products. The builder adapts — showing the right fields, operators, and input types for each.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                <HugeiconsIcon icon={FilterIcon} size={20} strokeWidth={1.5} color="currentColor" className="text-text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-text-tertiary mb-1">02</p>
                <h3 className="text-sm font-semibold text-text-primary mb-2">Build your conditions</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Add rules, nest groups, combine AND and OR logic. Drag to reorder. The query preview updates in real time.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                <HugeiconsIcon icon={PlayIcon} size={20} strokeWidth={1.5} color="currentColor" className="text-text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-text-tertiary mb-1">03</p>
                <h3 className="text-sm font-semibold text-text-primary mb-2">Execute and inspect</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Run your query against a live dataset. See matching results instantly. Export as SQL, MongoDB, or JSON.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
