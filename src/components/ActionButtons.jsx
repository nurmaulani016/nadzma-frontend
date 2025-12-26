import { Printer, FileSpreadsheet } from "lucide-react";

export default function ActionButtons({
  onPrint,
  onExport,
  showExport = false,
}) {
  return (
    <div className="flex gap-2">
      {showExport && onExport && (
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700"
        >
          Excel
        </button>
      )}

      {onPrint && (
        <button
          onClick={onPrint}
          className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Print
        </button>
      )}
    </div>
  );
}
