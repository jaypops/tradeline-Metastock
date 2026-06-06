import * as React from "react"

interface CSVPreviewProps {
  csvLines: string[]
}

export function CSVPreview({ csvLines }: CSVPreviewProps): React.JSX.Element | null {
  if (csvLines.length === 0) return null

  return (
    <div className="mt-3">
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
        CSV preview — Documents\METASTOCK_DATA.txt
      </p>
      <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 font-mono text-[10px] text-gray-600 leading-relaxed">
        {csvLines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>
  )
}
