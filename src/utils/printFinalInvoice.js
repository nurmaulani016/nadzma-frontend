export const printFinalInvoice = ({
  basic,
  currency,
  rate,
  hotels = [],
  accommodations = [],
  logistics = [],
}) => {
  const fmtMain = (v) =>
    currency === "SAR" ? `SAR ${v.toLocaleString()}` : `Rp ${(v * rate).toLocaleString()}`;
  const fmtConv = (v) =>
    currency === "SAR" ? `Rp ${(v * rate).toLocaleString()}` : `SAR ${v.toLocaleString()}`;

  const renderHotelSection = hotels.length
    ? hotels
        .map((h, idx) => {
          const roomRows = ["double", "triple", "quad"]
            .map((t) => {
              const r = h.rooms[t];
              if (!r) return "";
              return `
                <tr>
                  <td>${t.toUpperCase()}</td>
                  <td>${r.unit}</td>
                  <td>${r.night}</td>
                  <td>${fmtMain(r.price)}<br/><small>${fmtConv(r.price)}</small></td>
                  <td>${fmtMain(r.total)}<br/><small>${fmtConv(r.total)}</small></td>
                  <td>${fmtMain(r.perPax)}<br/><small>${fmtConv(r.perPax)}</small></td>
                </tr>
              `;
            })
            .join("");

          const hotelTotal = ["double", "triple", "quad"].reduce(
            (sum, t) => sum + (h.rooms[t]?.total || 0),
            0
          );

          return `
            <h3>${idx + 1}. ${h.name} (${h.country})</h3>
            <p>Check In: ${h.checkIn} | Check Out: ${h.checkOut} | Night: ${h.night}</p>
            <table>
              <tr>
                <th>Tipe</th>
                <th>Unit</th>
                <th>Night</th>
                <th>Harga</th>
                <th>Total</th>
                <th>/ Pax</th>
              </tr>
              ${roomRows}
            </table>
            <p><b>Total Hotel:</b> ${fmtMain(hotelTotal)}<br/><small>${fmtConv(
            hotelTotal
          )}</small></p>
          `;
        })
        .join("")
    : "<p><i>Tidak ada data hotel</i></p>";

  const renderSection = (items, title) => {
    if (!items.length) return `<p><i>Tidak ada data ${title.toLowerCase()}</i></p>`;
    const total = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
    const rows = items
      .map(
        (i, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${i.name}</td>
        <td>${fmtMain(i.price)}<br/><small>${fmtConv(i.price)}</small></td>
        <td>${i.qty}</td>
        <td>${fmtMain(i.price * i.qty)}<br/><small>${fmtConv(i.price * i.qty)}</small></td>
      </tr>
    `
      )
      .join("");
    return `
      <table>
        <tr>
          <th>No</th><th>Nama</th><th>Harga</th><th>Qty</th><th>Total</th>
        </tr>
        ${rows}
        <tr>
          <td colspan="4" style="text-align:right;font-weight:bold">Subtotal ${title}</td>
          <td>${fmtMain(total)}<br/><small>${fmtConv(total)}</small></td>
        </tr>
      </table>
    `;
  };

  const totalHotel = hotels.reduce(
    (sum, h) => sum + ["double", "triple", "quad"].reduce((s, t) => s + (h.rooms[t]?.total || 0), 0),
    0
  );
  const totalAccommodation = accommodations.reduce(
    (sum, a) => sum + Number(a.price || 0) * Number(a.qty || 0),
    0
  );
  const totalLogistics = logistics.reduce(
    (sum, l) => sum + Number(l.price || 0) * Number(l.qty || 0),
    0
  );
  const grandTotal = totalHotel + totalAccommodation + totalLogistics;

  const win = window.open("", "_blank");
  win.document.write(`
    <html>
    <head>
      <title>Final Invoice</title>
      <style>
        body {font-family:Arial; padding:20px;}
        table {width:100%; border-collapse:collapse; margin:10px 0;}
        th, td {border:1px solid #333; padding:6px; text-align:center;}
        th {background:#eee;}
      </style>
    </head>
    <body>
      <h1 style="text-align:center">FINAL INVOICE</h1>

      <h2>Basic Info</h2>
      <table>
        <tr><td>Nama Paket</td><td>${basic.name}</td></tr>
        <tr><td>Tanggal</td><td>${basic.date}</td></tr>
        <tr><td>Jumlah Jamaah</td><td>${basic.jamaah}</td></tr>
        <tr><td>Program</td><td>${basic.program} Hari</td></tr>
        <tr><td>Mata Uang</td><td>${currency}</td></tr>
      </table>

      <h2>Hotel</h2>${renderHotelSection}
      <h2>Accommodation</h2>${renderSection(accommodations, "Accommodation")}
      <h2>Logistics</h2>${renderSection(logistics, "Logistics")}

      <h2>GRAND TOTAL</h2>
      <table>
        <tr>
          <td style="text-align:right;font-weight:bold">TOTAL KESELURUHAN</td>
          <td>${fmtMain(grandTotal)}<br/><small>${fmtConv(grandTotal)}</small></td>
        </tr>
      </table>
    </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
};
