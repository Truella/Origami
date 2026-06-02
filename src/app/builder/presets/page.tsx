import SubPageHeader from '@/components/builder/SubPageHeader'

export default function PresetsPage() {
  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Saved Queries"
        description="Your saved presets."
      />
      <div className="p-6">
        <p className="text-sm text-text-secondary">Presets content placeholder.</p>
      </div>
    </div>
  )
}
