import * as XLSX from "xlsx-js-style";

export const exportLogisticExcel = ({
  title = "Logistic",
  items = [],
  currency = "SAR",
  rate = 0,
}) => {
  const isSar = currency === "SAR";

  const formatConv = (v) =>
    isSar ? `Rp ${(v * rate).toLocaleString()}` : `SAR ${v.toLocaleString()}`;

  // ===== TEMPLATE HEADER =====
  const rows = [
    ["LOGISTIC"],
    [],
    ["No", "Nama", "Harga", "Konversi", "Qty", "Sub Total"],
  ];

  // ===== DATA / TEMPLATE KOSONG =====
  if (items.length === 0) {
    for (let i = 1; i <= 5; i++) {
      rows.push([i, "", "", "", "", ""]);
    }
  } else {
    items.forEach((i, idx) => {
      const price = Number(i.price || 0);
      const qty = Number(i.qty || 0);
      const subtotal = price * qty;

      rows.push([
        idx + 1,
        i.name,
        `${currency} ${price.toLocaleString()}`,
        formatConv(price),
        qty,
        `${currency} ${subtotal.toLocaleString()}`,
      ]);
    });
  }

  // ===== TOTAL =====
  const total = items.reduce(
    (sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0),
    0
  );

  rows.push([]);
  rows.push(["", "", "", "", "TOTAL", `${currency} ${total.toLocaleString()}`]);

  // ===== EXPORT =====
  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws["!cols"] = [
    { wch: 5 },
    { wch: 25 },
    { wch: 18 },
    { wch: 18 },
    { wch: 8 },
    { wch: 20 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Logistic");

  XLSX.writeFile(wb, "Logistic.xlsx");
};
