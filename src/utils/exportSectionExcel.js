import * as XLSX from "xlsx-js-style";

export function exportSectionExcel({
  title,
  packageData,
  items,
  rate,
  currency,
}) {
  const isSar = currency === "SAR";

  const rows = items.map((i, idx) => ({
    No: idx + 1,
    Nama: i.name,
    Harga: isSar ? `SAR ${i.price}` : `Rp ${i.price * rate}`,
    Qty: i.qty,
    Pax: i.pax,
    Subtotal: isSar
      ? `SAR ${i.price * i.qty}`
      : `Rp ${i.price * i.qty * rate}`,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, title || "Accommodation");

  XLSX.writeFile(
    wb,
    `${title || "Accommodation"}_${packageData?.name || "Package"}.xlsx`
  );
}
