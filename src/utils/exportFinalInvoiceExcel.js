import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

export function exportFinalInvoiceExcel({
  basic,
  hotels = [],
  accommodations = [],
  logistics = [],
  rate,
}) {
  if (!basic) {
    alert("Data paket belum lengkap");
    return;
  }

  const wsData = [];
  const merges = [];
  let row = 0;

  const fSar = (v) => `SAR ${Number(v || 0).toLocaleString()}`;
  const fIdr = (v) => `Rp ${(Number(v || 0) * rate).toLocaleString()}`;

  // ================= HEADER =================
  wsData.push([`FINAL INVOICE – ${basic.name}`]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
  row++;

  wsData.push([
    `Tanggal: ${basic.date} | Jamaah: ${basic.jamaah} | Program: ${basic.program} Hari | Mata Uang: ${basic.currency}`,
  ]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
  row++;

  wsData.push([]);
  row++;

  let grandTotalSar = 0;

  // ================= HOTEL =================
  if (hotels.length > 0) {
    hotels.forEach((h, idx) => {
      const nights = h.nights || 0;
      wsData.push([`HOTEL ${idx + 1}: ${h.name} (${h.country})`]);
      merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
      row++;

      wsData.push([
        `Check-in: ${h.checkIn} | Check-out: ${h.checkOut} | Nights: ${nights}`,
      ]);
      merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
      row++;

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
      h.rooms.forEach((r) => {
        hotelTotalSar += r.totalSar;
        wsData.push([
          r.type.toUpperCase(),
          fSar(r.priceSar),
          fIdr(r.priceSar),
          r.unit,
          fSar(r.totalSar),
          fIdr(r.totalSar),
          fSar(r.perPersonSar),
          fIdr(r.perPersonSar),
        ]);
        row++;
      });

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
  }

  // ================= ACCOMMODATION =================
  let accTotalSar = 0;
  if (accommodations.length > 0) {
    wsData.push(["ACCOMMODATION"]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
    row++;

    wsData.push([
      "No",
      "Nama",
      "Harga (SAR)",
      "Harga (IDR)",
      "Qty",
      "Total (SAR)",
      "Total (IDR)",
      "Pax",
    ]);
    row++;

    accommodations.forEach((a, idx) => {
      const price = Number(a.price) || 0;
      const qty = Number(a.qty) || 0;
      const total = price * qty;
      accTotalSar += total;

      wsData.push([
        idx + 1,
        a.name,
        fSar(price),
        fIdr(price),
        qty,
        fSar(total),
        fIdr(total),
        a.pax || "",
      ]);
      row++;
    });

    wsData.push([
      "TOTAL ACCOMMODATION",
      "",
      "",
      "",
      "",
      fSar(accTotalSar),
      fIdr(accTotalSar),
      "",
    ]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 4 } });
    row++;

    wsData.push([]);
    row++;
  }

  // ================= LOGISTICS =================
  let logTotalSar = 0;
  if (logistics.length > 0) {
    wsData.push(["LOGISTICS"]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 7 } });
    row++;

    wsData.push([
      "No",
      "Nama",
      "Harga (SAR)",
      "Harga (IDR)",
      "Qty",
      "Total (SAR)",
      "Total (IDR)",
      "Pax",
    ]);
    row++;

    logistics.forEach((l, idx) => {
      const price = Number(l.price) || 0;
      const qty = Number(l.qty) || 0;
      const total = price * qty;
      logTotalSar += total;

      wsData.push([
        idx + 1,
        l.name,
        fSar(price),
        fIdr(price),
        qty,
        fSar(total),
        fIdr(total),
        l.pax || "",
      ]);
      row++;
    });

    wsData.push([
      "TOTAL LOGISTICS",
      "",
      "",
      "",
      "",
      fSar(logTotalSar),
      fIdr(logTotalSar),
      "",
    ]);
    merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 4 } });
    row++;

    wsData.push([]);
    row++;
  }

  // ================= GRAND TOTAL =================
  const grandTotal = grandTotalSar + accTotalSar + logTotalSar;
  wsData.push([
    "GRAND TOTAL",
    "",
    "",
    "",
    "",
    fSar(grandTotal),
    fIdr(grandTotal),
    "",
  ]);
  merges.push({ s: { r: row, c: 0 }, e: { r: row, c: 4 } });

  // ================= CREATE SHEET =================
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws["!merges"] = merges;

  const border = {
    top: { style: "thin" },
    bottom: { style: "thin" },
    left: { style: "thin" },
    right: { style: "thin" },
  };

  // ================= STYLING SELURUH CELLS =================
  Object.keys(ws).forEach((cell) => {
    if (!cell.startsWith("!")) {
      ws[cell].s = {
        border,
        alignment: { horizontal: "center", vertical: "center" },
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

  // Subheader
  ws["A2"].s = {
    font: { italic: true },
    alignment: { horizontal: "center" },
    fill: { fgColor: { rgb: "EDE9FE" } },
  };

  // Table header
  Object.keys(ws).forEach((cell) => {
    if (["Tipe", "No"].includes(ws[cell]?.v)) {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true },
          fill: { fgColor: { rgb: "DDD6FE" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    }
  });

  // Total per section (hotel, accommodation, logistics)
  Object.keys(ws).forEach((cell) => {
    if (ws[cell]?.v?.toString().includes("TOTAL")) {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true },
          fill: { fgColor: { rgb: "FEF3C7" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    }
  });

  // Grand total
  Object.keys(ws).forEach((cell) => {
    if (ws[cell]?.v === "GRAND TOTAL") {
      const r = XLSX.utils.decode_cell(cell).r;
      for (let c = 0; c < 8; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr].s = {
          border,
          font: { bold: true, sz: 13 },
          fill: { fgColor: { rgb: "DCFCE7" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    }
  });

  // ================= COLUMN WIDTH =================
  ws["!cols"] = [
    { wch: 10 }, // No / Tipe
    { wch: 20 }, // Nama / Hotel Name
    { wch: 20 }, // Harga/Malam SAR (lebih kecil)
    { wch: 15 }, // Unit / Qty
    { wch: 20 }, 
    { wch: 20 }, // Total SAR (lebih besar)
    { wch: 20 }, // Total IDR (lebih besar)
    { wch: 15 }, // Pax / Per Person (lebih besar)
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Final Invoice");

  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  saveAs(new Blob([buf]), "Final_Invoice_Umroh.xlsx");
}
