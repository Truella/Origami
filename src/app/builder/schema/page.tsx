'use client'

import { useState } from 'react'
import SubPageHeader from '@/components/builder/SubPageHeader'
import { SCHEMAS } from '@/lib/schemas'
import { DATASETS } from '@/lib/mockData'
import { OPERATOR_MAP, OPERATOR_LABELS } from '@/lib/utils/operators'
import { SchemaKey } from '@/lib/queryEngine/types'
import { useDatasetImport } from '@/hooks/useDatasetImport'

const SCHEMA_TABS: { key: SchemaKey; label: string }[] = [
  { key: 'users',    label: 'Users' },
  { key: 'orders',   label: 'Orders' },
  { key: 'products', label: 'Products' },
  { key: 'employees', label: 'Employees' },
  { key: 'books',    label: 'Books' },
]

const TYPE_COLORS: Record<string, string> = {
  string:  'text-blue-400 bg-blue-400/10 border-blue-400/20',
  number:  'text-purple-400 bg-purple-400/10 border-purple-400/20',
  date:    'text-orange-400 bg-orange-400/10 border-orange-400/20',
  enum:    'text-success bg-success/10 border-success/20',
  boolean: 'text-text-secondary bg-surface-elevated border-border',
}

export default function SchemaPage() {
  const [activeTab, setActiveTab] = useState<SchemaKey>('users')
  const schema = SCHEMAS[activeTab]
  const { handleFile: handleDatasetImport, fileInputRef: datasetFileInputRef, errors: datasetImportErrors } = useDatasetImport(activeTab)

  return (
    <div className="flex flex-col h-full">
      <SubPageHeader
        title="Schema Reference"
        description="Browse available fields, types, and valid operators for each dataset."
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 px-6 py-3 border-b border-border shrink-0">
        {SCHEMA_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-accent text-accent-foreground'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border ">
              <th className="text-left text-xs font-medium text-text-secondary uppercase tracking-wide pb-3 w-[25%] px-4">Field</th>
              <th className="text-left text-xs font-medium text-text-secondary uppercase tracking-wide pb-3 w-[15%]">Type</th>
              <th className="text-left text-xs font-medium text-text-secondary uppercase tracking-wide pb-3">Valid Operators</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(schema).map(([fieldKey, fieldDef], i) => (
              <tr
                key={fieldKey}
                className={`border-b border-border-subtle ${i % 2 === 0 ? 'bg-surface' : 'bg-surface-elevated'}`}
              >
                <td className="py-3 px-4">
                  <span className="font-mono text-xs text-text-primary">{fieldKey}</span>
                  {fieldDef.label && fieldDef.label !== fieldKey && (
                    <span className="ml-2 text-xs text-text-tertiary">{fieldDef.label}</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border ${TYPE_COLORS[fieldDef.type]}`}>
                    {fieldDef.type}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-1">
                    {OPERATOR_MAP[fieldDef.type].map(op => (
                      <span
                        key={op}
                        className="text-xs text-text-secondary bg-surface-elevated border border-border rounded px-2 py-0.5"
                      >
                        {OPERATOR_LABELS[op]}
                      </span>
                    ))}
                    {fieldDef.options && (
                      <span className="text-xs text-text-tertiary ml-2">
                        Options: {fieldDef.options.join(', ')}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Import Guide */}
        <div className="mt-8 border-t border-border pt-6">
          <h3 className="text-sm font-semibold text-text-primary mb-3">Import Guide</h3>
          <p className="text-xs text-text-secondary mb-4">
            Accepted formats: <span className="font-mono text-text-primary">.csv</span> and <span className="font-mono text-text-primary">.json</span>
          </p>

          <h4 className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">Required Fields</h4>
          <div className="flex flex-wrap gap-2 mb-4">
            {Object.entries(schema).map(([fieldKey, fieldDef]) => (
              <span
                key={fieldKey}
                className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded border bg-surface"
              >
                <span className="font-mono text-text-primary">{fieldKey}</span>
                <span className={`inline-flex items-center text-xs font-medium px-1.5 py-0.5 rounded border ${TYPE_COLORS[fieldDef.type]}`}>
                  {fieldDef.type}
                </span>
              </span>
            ))}
          </div>

          <h4 className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">Example Row</h4>
          <pre className="text-xs bg-surface-elevated border border-border rounded p-3 overflow-x-auto text-text-secondary leading-relaxed">
{JSON.stringify(DATASETS[activeTab][0], null, 2)}
          </pre>

          <button
            type="button"
            onClick={() => datasetFileInputRef.current?.click()}
            className="mt-4 px-3 py-1.5 bg-transparent border border-border text-text-secondary text-sm rounded-md hover:border-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Import Dataset
          </button>
          <input
            type="file"
            ref={datasetFileInputRef}
            onChange={handleDatasetImport}
            accept=".csv,.json"
            className="hidden"
          />

          {datasetImportErrors && datasetImportErrors.length > 0 && (
            <div className="mt-3 px-4 py-2 bg-danger-subtle border border-danger text-danger text-xs rounded">
              <p className="font-medium mb-1">Dataset Import Error{datasetImportErrors.length > 1 ? 's' : ''}:</p>
              <ul className="list-disc list-inside space-y-0.5">
                {datasetImportErrors.map((err, i) => (
                  <li key={i}>{err.message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
