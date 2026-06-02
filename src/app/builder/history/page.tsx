import SubPageHeader from '@/components/builder/SubPageHeader'

export default function HistoryPage() {
  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Query History"
        description="Your last executed queries."
      />
      <div className="p-6">
        <p className="text-sm text-text-secondary">History content placeholder.</p>
      </div>
    </div>
  )
}
