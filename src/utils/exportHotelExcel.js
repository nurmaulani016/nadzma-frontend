import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

export function exportHotelExcel({ packageData, hotels, rate }) {
  if (!packageData || !hotels?.length) {
    alert("Data hotel tidak lengkap");
    return;
  }

  const wsData = [];
  const merges = [];

  const fSar = (v) => `SAR ${Number(v || 0).toLocaleString()}`;
  const fIdr = (v) => `Rp ${(Number(v || 0) * rate).toLocaleString()}`;

  let row = 0;
  let grandTotalSar = 0;

  // ================= HEADER =================
  wsData.push([`LA FULL PAKET UMROH – ${packageData.name}`]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
  row++;

  wsData.push([
    `Tanggal: ${packageData.departure_date} | Jamaah: ${packageData.jamaah_count} | Program: ${packageData.program_days} Hari`,
  ]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
  row++;

  wsData.push([]);
  row++;

  // ================= HOTEL LOOP =================
  hotels.forEach((h, idx) => {
    const nights =
      Math.max(
        0,
        (new Date(h.checkOut) - new Date(h.checkIn)) / 86400000
      ) || 0;

    wsData.push([`HOTEL ${idx + 1}: ${h.name} (${h.country})`]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
    row++;

    wsData.push([
      `Check-in: ${h.checkIn} | Check-out: ${h.checkOut} | Nights: ${nights}`,
    ]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
    row++;

    // ===== TABLE HEADER =====
    wsData.push([
      "Tipe",
      "Harga/Malam (SAR)",
      "Harga/Malam (IDR)",
      "Unit",
      "Total (SAR)",
      "Total (IDR)",
      "Per Person (SAR)",
      "Per Person (IDR)",
    ]);
    row++;

    let hotelTotalSar = 0;

    ["double", "triple", "quad"].forEach((type) => {
      const pax = type === "double" ? 2 : type === "triple" ? 3 : 4;
      const priceSar = Number(h.rooms?.[type]?.price || 0);
      const unit = Number(h.rooms?.[type]?.unit || 0);

      const totalSar = priceSar * unit * nights;
      const perSar = pax ? totalSar / pax : 0;

      hotelTotalSar += totalSar;

      wsData.push([
        type.toUpperCase(),
        fSar(priceSar),
        fIdr(priceSar),
        unit,
        fSar(totalSar),
        fIdr(totalSar),
        fSar(perSar),
        fIdr(perSar),
      ]);
      row++;
    });

    // ===== TOTAL HOTEL =====
    wsData.push([
      "TOTAL HOTEL",
      "",
      "",
      "",
      fSar(hotelTotalSar),
      fIdr(hotelTotalSar),
      "",
      "",
    ]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 3 } });
    row++;

    wsData.push([]);
    row++;

    grandTotalSar += hotelTotalSar;
  });

  // ================= GRAND TOTAL =================
  wsData.push([
    "GRAND TOTAL HOTEL",
    "",
    "",
    "",
    fSar(grandTotalSar),
    fIdr(grandTotalSar),
    "",
    "",
  ]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 3 } });

  // ================= SHEET =================
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws["!merges"] = merges;

  // ================= STYLES =================
  const border = {
    top: { style: "thin" },
    bottom: { style: "thin" },
    left: { style: "thin" },
    right: { style: "thin" },
  };

  Object.keys(ws).forEach((cell) => {
    if (!cell.startsWith("!")) {
      ws[cell].s = {
        border,
        alignment: { vertical: "center", horizontal: "center" },
        font: { sz: 11 },
      };
    }
  });

  // Header utama
  ws["A1"].s = {
    font: { bold: true, sz: 15, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "center" },
    fill: { fgColor: { rgb: "6B21A8" } },
  };

  // Sub header
  ws["A2"].s = {
    font: { italic: true },
    alignment: { horizontal: "center" },
    fill: { fgColor: { rgb: "EDE9FE" } },
  };

  // Table header
  Object.keys(ws).forEach((cell) => {
    if (ws[cell]?.v === "Tipe") {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true },
          fill: { fgColor: { rgb: "DDD6FE" } },
        };
      }
    }
  });

  // Total Hotel
  Object.keys(ws).forEach((cell) => {
    if (ws[cell]?.v === "TOTAL HOTEL") {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true },
          fill: { fgColor: { rgb: "FEF3C7" } },
        };
      }
    }
  });

  // Grand Total
  Object.keys(ws).forEach((cell) => {
    if (ws[cell]?.v === "GRAND TOTAL HOTEL") {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true, sz: 13 },
          fill: { fgColor: { rgb: "DCFCE7" } },
        };
      }
    }
  });

  ws["!cols"] = [
    { wch: 14 },
    { wch: 20 },
    { wch: 20 },
    { wch: 8 },
    { wch: 20 },
    { wch: 20 },
    { wch: 22 },
    { wch: 22 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Invoice Hotel");

  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  saveAs(new Blob([buf]), "Invoice_Hotel_Umroh.xlsx");
}
