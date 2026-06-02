import SubPageHeader from '@/components/builder/SubPageHeader'

export default function SchemaPage() {
  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Schema Reference"
        description="Browse available fields, types, and valid operators for each dataset."
      />
      <div className="p-6">
        <p className="text-sm text-text-secondary">Schema content placeholder.</p>
      </div>
    </div>
  )
}
