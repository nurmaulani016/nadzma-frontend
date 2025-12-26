import React from "react";

export default function SectionHeader({
  title,
  addLabel,
  onAdd,
  onPrint,
  onExport,
  disablePrint = false,
  disableExport = false,
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">{title}</h2>

      <div className="flex gap-2">
        {onAdd && (
          <button
            onClick={onAdd}
            className="px-3 py-1 text-white bg-purple-600 rounded hover:bg-purple-700"
          >
            {addLabel}
          </button>
        )}

        {onPrint && (
          <button
            onClick={onPrint}
            disabled={disablePrint}
            className={`px-3 py-1 rounded text-white
              ${
                disablePrint
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
          >
            🖨 Print
          </button>
        )}

        {onExport && (
          <button
            onClick={onExport}
            disabled={disableExport}
            className={`px-3 py-1 rounded text-white
              ${
                disableExport
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
          >
            📊 Export Excel
          </button>
        )}
      </div>
    </div>
  );
}
