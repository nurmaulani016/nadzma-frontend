import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

export default function AddPackage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const newCostItem = () => ({
    id: crypto.randomUUID(),
    name: "",
    price: "",
    qty: "",
    pax: "",
    check: false,
  });

  const newAccommodation = () => ({
    id: crypto.randomUUID(),
    name: "",
    price: "",
    qty: "",
    pax: "",
    check: false,
  });

  const [accommodations, setAccommodations] = useState([newAccommodation()]);
  const [logistics, setLogistics] = useState([newCostItem()]);

  const printHotelProfessional = () => {
    const win = window.open("", "_blank", "width=900,height=650");

    const hotelHTML = hotels
      .map((h, idx) => {
        const night = nights(h.checkIn, h.checkOut);

        const roomRow = (type, pax) => {
          const price = h.rooms[type]?.price || 0;
          const unit = h.rooms[type]?.unit || 0;
          const total = night * price * unit;
          const perPerson = pax ? total / pax : 0;

          return `
          <tr>
            <td>${type.toUpperCase()}</td>
            <td>${price}</td>
            <td>${unit}</td>
            <td>${total}</td>
            <td>${perPerson.toFixed(2)}</td>
          </tr>
        `;
        };

        return `
        <div class="hotel-card">
          <h3>Hotel ${idx + 1}: ${h.name}</h3>
          <p>
            <strong>Negara:</strong> ${h.country}<br/>
            <strong>Check In:</strong> ${h.checkIn} |
            <strong>Check Out:</strong> ${h.checkOut} |
            <strong>Nights:</strong> ${night}
          </p>

          <table>
            <thead>
              <tr>
                <th>Tipe</th>
                <th>Harga/Malam</th>
                <th>Unit</th>
                <th>Total</th>
                <th>Harga / Pax</th>
              </tr>
            </thead>
            <tbody>
              ${roomRow("double", 2)}
              ${roomRow("triple", 3)}
              ${roomRow("quad", 4)}
            </tbody>
          </table>

          <p class="total">
            Total Hotel: <strong>${totalHotelSar(h)} SAR</strong>
          </p>
        </div>
      `;
      })
      .join("");

    win.document.write(`
    <html>
      <head>
        <title>Detail Hotel Umroh</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          h1 {
            text-align: center;
            margin-bottom: 10px;
          }
          .meta {
            text-align: center;
            font-size: 13px;
            margin-bottom: 25px;
          }
          .hotel-card {
            border: 1px solid #000;
            padding: 12px;
            margin-bottom: 20px;
            page-break-inside: avoid;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
          }
          th, td {
            border: 1px solid #000;
            padding: 6px;
            font-size: 12px;
            text-align: center;
          }
          th {
            background: #f2f2f2;
          }
          .total {
            text-align: right;
            margin-top: 8px;
          }
        </style>
      </head>

      <body>
        <h1>Detail Hotel Umroh</h1>

        <div class="meta">
          Paket: <strong>${basic.name}</strong> |
          Tanggal: <strong>${basic.date}</strong> |
          Jamaah: <strong>${basic.jamaah}</strong>
        </div>

        ${hotelHTML}

        <h3 style="text-align:right">
          GRAND TOTAL HOTEL: ${grandHotelSar} SAR
        </h3>
      </body>
    </html>
  `);

    win.document.close();
    win.focus();
    win.print();
  };

  const nights = (ci, co) => {
    if (!ci || !co) return 0;
    const d1 = new Date(ci);
    const d2 = new Date(co);
    return Math.max(0, Math.round((d2 - d1) / (1000 * 3600 * 24)));
  };

  const totalHotelSar = (h) => {
    const n = nights(h.checkIn, h.checkOut);
    const calc = (type) =>
      n *
      (Number(h.rooms[type].price) || 0) *
      (Number(h.rooms[type].unit) || 0);
    return calc("double") + calc("triple") + calc("quad");
  };

  const exportHotelExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsData = [];
    const styles = {};

    const headerStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "5B3FA3" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const cellBorder = {
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const rightAlign = { alignment: { horizontal: "right" } };
    const centerAlign = { alignment: { horizontal: "center" } };

    // ===== HEADER =====
    wsData.push([
      "LA FULL PAKET",
      "",
      "PRICE LA",
      "",
      "TOTAL NIGHT",
      "TOTAL PRICE",
      "PRICE / PERSON",
      "RATE / PERSON",
      "UNIT ROOM",
      "GRAND PRICE",
    ]);

    hotels.forEach((h) => {
      const night = nights(h.checkIn, h.checkOut);
      const hotelTitle = `HOTEL ${h.country.toUpperCase()}\n${h.name}`;
      const dateRange = `${h.checkIn} - ${h.checkOut}`;

      const roomMap = [
        { label: "DBL", pax: 2, room: h.rooms.double },
        { label: "TPL", pax: 3, room: h.rooms.triple },
        { label: "QRD", pax: 4, room: h.rooms.quad },
      ];

      let totalSar = 0;
      let totalRp = 0;

      roomMap.forEach((r, i) => {
        const priceSar = Number(r.room.price || 0);
        const unit = Number(r.room.unit || 0);

        const totalPriceSar = priceSar * night;
        const pricePerPersonSar = r.pax ? totalPriceSar / r.pax : 0;
        const ratePerPersonRp = pricePerPersonSar * rate;
        const grandPriceSar = totalPriceSar * unit;
        const valueRp = grandPriceSar * rate;

        totalSar += grandPriceSar;
        totalRp += valueRp;

        wsData.push([
          i === 0 ? hotelTitle : "",
          i === 0 ? dateRange : "",
          r.label,
          `SAR ${priceSar}`,
          night,
          `SAR ${totalPriceSar}`,
          `SAR ${pricePerPersonSar.toFixed(0)}`,
          `Rp ${ratePerPersonRp.toLocaleString()}`,
          unit,
          `SAR ${grandPriceSar}`,
        ]);
      });

      // GRAND TOTAL
      wsData.push([
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "GRAND TOTAL",
        "",
        `SAR ${totalSar}`,
      ]);

      // VALUE
      wsData.push([
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "VALUE",
        "",
        `Rp ${totalRp.toLocaleString()}`,
      ]);

      wsData.push([]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // ===== MERGE =====
    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } },
    ];

    // ===== STYLE HEADER =====
    for (let c = 0; c <= 9; c++) {
      const cell = XLSX.utils.encode_cell({ r: 0, c });
      if (ws[cell]) ws[cell].s = headerStyle;
    }

    // ===== STYLE BODY =====
    Object.keys(ws).forEach((key) => {
      if (key.startsWith("!")) return;
      if (!ws[key].s) ws[key].s = cellBorder;

      const col = XLSX.utils.decode_cell(key).c;
      if (col >= 3) ws[key].s = { ...ws[key].s, ...rightAlign };
      if (col === 2 || col === 4 || col === 8)
        ws[key].s = { ...ws[key].s, ...centerAlign };
    });

    // ===== COLUMN WIDTH =====
    ws["!cols"] = [
      { wch: 30 },
      { wch: 16 },
      { wch: 10 },
      { wch: 12 },
      { wch: 12 },
      { wch: 14 },
      { wch: 16 },
      { wch: 18 },
      { wch: 10 },
      { wch: 18 },
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Hotel Umroh");
    XLSX.writeFile(wb, `Hotel_Umroh_${basic.name}.xlsx`);
  };

  // ======= STATE =======
  const [basic, setBasic] = useState({
    name: "",
    date: "",
    jamaah: "",
    program: "",
    currency: "SAR",
  });

  const [hotels, setHotels] = useState([]);
  const [rate, setRate] = useState(4100);
  const [isEdit, setIsEdit] = useState(false);
  const [loadingInit, setLoadingInit] = useState(true);

  // ======= HANDLER BASIC INFO =======
  const handleBasic = (e) => {
    const { name, value } = e.target;
    setBasic((prev) => ({ ...prev, [name]: value }));
  };

  // ======= HOTEL HANDLER =======
  const addHotel = () => {
    setHotels((prev) => [
      ...prev,
      {
        id: Date.now(),
        country: "",
        name: "",
        checkIn: "",
        checkOut: "",
        rooms: {
          double: { price: 0, unit: 0 },
          triple: { price: 0, unit: 0 },
          quad: { price: 0, unit: 0 },
        },
      },
    ]);
  };

  const deleteHotel = (id) =>
    setHotels((prev) => prev.filter((h) => h.id !== id));

  const updateHotel = (id, path, value) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === id ? deepUpdate(h, path.split("."), value) : h))
    );
  };

  const deepUpdate = (obj, pathArr, value) => {
    if (pathArr.length === 1) return { ...obj, [pathArr[0]]: value };
    const [key, ...rest] = pathArr;
    return { ...obj, [key]: deepUpdate(obj[key], rest, value) };
  };

  const roomTotal = (h, type) => {
    const n = nights(h.checkIn, h.checkOut);
    return (
      n *
      (Number(h.rooms?.[type]?.price) || 0) *
      (Number(h.rooms?.[type]?.unit) || 0)
    );
  };

  const grandHotelSar = hotels.reduce((a, h) => a + totalHotelSar(h), 0);
  const grandHotelRp = grandHotelSar * rate;

  // ====== INITIALIZE EDIT MODE ======
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        if (id) {
          setIsEdit(true);
          const { data } = await api.get(`/packages/${id}/full`);
          const pkg = data?.packageData || {};

          setBasic({
            name: pkg.name || "",
            date: pkg.departure_date || "",
            jamaah: pkg.jamaah_count?.toString() || "",
            program: pkg.program_days?.toString() || "",
            currency: pkg.currency_used || "SAR",
          });

          setHotels(
            (data.hotels || []).map((h) => ({
              id: h.id || Date.now() + Math.random(),
              country: h.country || "",
              name: h.name || "",
              checkIn: h.checkin || "",
              checkOut: h.checkout || "",
              rooms: {
                double: {
                  price: Number(h.price_double) || 0,
                  unit: Number(h.unit_double) || 0,
                },
                triple: {
                  price: Number(h.price_triple) || 0,
                  unit: Number(h.unit_triple) || 0,
                },
                quad: {
                  price: Number(h.price_quad) || 0,
                  unit: Number(h.unit_quad) || 0,
                },
              },
            }))
          );

          const accs = (data.accommodations || []).map((a) => ({
            id: a.id || crypto.randomUUID(),
            name: a.name || "",
            price: a.price?.toString() || "",
            qty: a.qty?.toString() || "",
            pax: a.pax?.toString() || "",

            check: !!Number(a.checked),
          }));

          setAccommodations(accs.length ? accs : [newAccommodation()]);

          setLogistics(
            (data.logistics || []).map((l) => ({
              id: l.id || crypto.randomUUID(),
              name: l.name || "",
              price: l.price?.toString() || "",
              qty: l.qty?.toString() || "",
              pax: l.pax?.toString() || "",
              check: !!Number(l.checked),
            }))
          );
        }
      } catch (err) {
        console.error("❌ Gagal memuat data edit:", err);
      }
      setLoadingInit(false);
    };
    fetchPackage();
  }, [id]);

  const printSection = (sectionId, title) => {
    const content = document.getElementById(sectionId);
    if (!content) return alert("Section tidak ditemukan");

    const win = window.open("", "_blank", "width=900,height=600");
    win.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial; padding: 20px; }
          h1 { text-align: center; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #000; padding: 6px; font-size: 12px; }
          th { background: #f3f3f3; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        ${content.innerHTML}
      </body>
    </html>
  `);
    win.document.close();
    win.focus();
    win.print();
  };

  // ====== SAVE (POST or PUT) ======
  const savePackage = async () => {
    try {
      const payload = {
        name: basic.name,
        departure_date: basic.date,
        jamaah_count: Number(basic.jamaah) || 0,
        program_days: Number(basic.program) || 0,
        currency_used: basic.currency,
      };

      // UPDATE MODE
      if (isEdit && id) {
        console.log("UPDATE PAYLOAD", {
          packageData: {
            name: basic.name,
            departure_date: basic.date,
            jamaah_count: Number(basic.jamaah),
            program_days: Number(basic.program),
            currency_used: basic.currency,
          },
          hotels,
        });

        if (!Array.isArray(hotels)) {
          alert("Data hotel rusak");
          return;
        }

        await api.put(`/packages/${id}/full`, {
          packageData: {
            name: basic.name,
            departure_date: basic.date,
            jamaah_count: Number(basic.jamaah) || 0,
            program_days: Number(basic.program) || 0,
            currency_used: basic.currency,
          },
          hotels: hotels.map((h) => ({
            country: h.country,
            name: h.name,
            checkin: h.checkIn,
            checkout: h.checkOut,
            nights: nights(h.checkIn, h.checkOut),

            price_double: Number(h.rooms?.double?.price) || 0,
            price_triple: Number(h.rooms?.triple?.price) || 0,
            price_quad: Number(h.rooms?.quad?.price) || 0,

            unit_double: Number(h.rooms?.double?.unit) || 0,
            unit_triple: Number(h.rooms?.triple?.unit) || 0,
            unit_quad: Number(h.rooms?.quad?.unit) || 0,
          })),
          accommodations: accommodations
            .filter((a) => a.name.trim() !== "")
            .map((a) => ({
              name: a.name,
              price: Number(a.price) || 0,
              qty: Number(a.qty) || 0,
              pax: Number(a.pax) || 0,
              checked: a.check ? 1 : 0,
            })),

          logistics: logistics
            .filter((l) => l.name.trim() !== "")
            .map((l) => ({
              name: l.name,
              price: Number(l.price) || 0,
              qty: Number(l.qty) || 0,
              pax: Number(l.pax) || 0,
              checked: l.check ? 1 : 0,
            })),
        });

        alert("✅ Paket berhasil diperbarui!");
        navigate("/dashboard");
        return;
      }

      // CREATE MODE
      const { data: newPkg } = await api.post("/packages", payload);
      const pkgId = newPkg?.id || newPkg?.lastID;

      for (const h of hotels) {
        await api.post("/hotels", {
          package_id: pkgId,
          country: h.country,
          name: h.name,
          checkin: h.checkIn,
          checkout: h.checkOut,
          nights: nights(h.checkIn, h.checkOut),
          price_double: h.rooms.double.price,
          price_triple: h.rooms.triple.price,
          price_quad: h.rooms.quad.price,
          unit_room: h.rooms.double.unit,
          currency: basic.currency,
        });
      }

      for (const a of accommodations) {
        await api.post("/accommodations", {
          package_id: pkgId,
          name: a.name,
          price: a.price,
          qty: a.qty,
          pax: a.pax,
          checked: a.check ? 1 : 0,
        });
      }

      for (const l of logistics) {
        await api.post("/cost-logistics", {
          package_id: pkgId,
          name: l.name,
          price: l.price,
          qty: l.qty,
          pax: l.pax,
          checked: l.check ? 1 : 0,
        });
      }

      alert("✅ Paket baru berhasil disimpan!");
      navigate("/dashboard");
    } catch (err) {
      console.error("❌ Gagal menyimpan:", err);
      alert("❌ Gagal menyimpan data ke server.");
    }
  };

  if (loadingInit) return <div className="p-6">Loading...</div>;

  // ======= RENDER =======
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        {isEdit ? "Edit Paket Umroh" : "Tambah Paket Umroh"}
      </h1>

      {/* Section 1: Basic Info */}
      <section className="p-4 space-y-4 bg-white rounded shadow">
        <h2 className="font-semibold">Section 1: Basic Info</h2>

        <div className="grid grid-cols-2 gap-4">
          <input
            name="name"
            placeholder="Nama Paket"
            value={basic.name}
            onChange={handleBasic}
            className="p-2 border rounded"
          />

          <input
            name="date"
            type="date"
            value={basic.date}
            onChange={handleBasic}
            className="p-2 border rounded"
          />

          <input
            name="jamaah"
            placeholder="Jumlah Jamaah"
            value={basic.jamaah}
            onChange={handleBasic}
            className="p-2 border rounded"
          />

          <input
            name="program"
            placeholder="Program (hari)"
            value={basic.program}
            onChange={handleBasic}
            className="p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1">Mata Uang</label>
          <select
            name="currency"
            value={basic.currency}
            onChange={handleBasic}
            className="p-2 border rounded"
          >
            <option value="SAR">SAR</option>
            <option value="IDR">IDR</option>
          </select>

          <div className="mt-2 text-sm">
            Rate SAR → IDR :
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value) || 0)}
              className="w-24 p-1 ml-2 border"
            />
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: HOTELS ================= */}
      <section
        id="print-hotel"
        className="p-4 space-y-4 bg-white rounded shadow"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Section 2: Hotels</h2>

          <div className="flex gap-2">
            <button
              onClick={addHotel}
              className="px-3 py-1 text-white bg-purple-600 rounded"
            >
              + Tambah Hotel
            </button>

            <button
              onClick={() => printHotelProfessional()}
              className="px-3 py-1 text-white bg-green-600 rounded"
            >
              🖨 Print Hotel
            </button>

            <button
              type="button"
              onClick={exportHotelExcel}
              className="px-3 py-1 text-white rounded bg-emerald-600 hover:bg-emerald-700"
            >
              📊 Export Hotel Excel
            </button>
          </div>
        </div>

        {/* LIST HOTEL */}
        {hotels.map((h) => {
          const night = nights(h.checkIn, h.checkOut);

          return (
            <div key={h.id} className="p-4 space-y-3 border rounded hotel-card">
              {/* BASIC HOTEL INFO */}
              <div className="grid grid-cols-4 gap-2">
                <input
                  placeholder="Negara"
                  value={h.country}
                  onChange={(e) => updateHotel(h.id, "country", e.target.value)}
                  className="p-2 border rounded"
                />

                <input
                  placeholder="Nama Hotel"
                  value={h.name}
                  onChange={(e) => updateHotel(h.id, "name", e.target.value)}
                  className="p-2 border rounded"
                />

                <input
                  type="date"
                  value={h.checkIn}
                  onChange={(e) => updateHotel(h.id, "checkIn", e.target.value)}
                  className="p-2 border rounded"
                />

                <input
                  type="date"
                  value={h.checkOut}
                  onChange={(e) =>
                    updateHotel(h.id, "checkOut", e.target.value)
                  }
                  className="p-2 border rounded"
                />
              </div>

              {/* NIGHT INFO */}
              <div className="text-sm text-gray-600">
                Nights: <span className="font-semibold">{night} malam</span>
              </div>

              {/* ROOM HEADER */}
              <div className="grid grid-cols-5 py-1 font-semibold text-center bg-purple-50">
                <span>Tipe</span>
                <span>Harga / Malam</span>
                <span>Unit</span>
                <span>Total</span>
                <span>Harga / Orang</span>
              </div>

              {/* ROOM ROWS */}
              {["double", "triple", "quad"].map((type) => {
                const total = roomTotal(h, type);
                const pax = type === "double" ? 2 : type === "triple" ? 3 : 4;
                const perPerson = pax ? total / pax : 0;

                return (
                  <div
                    key={type}
                    className="grid items-center grid-cols-5 text-center"
                  >
                    <span className="capitalize">{type}</span>

                    <input
                      type="number"
                      value={h.rooms?.[type]?.price || 0}
                      onChange={(e) =>
                        updateHotel(
                          h.id,
                          `rooms.${type}.price`,
                          Number(e.target.value) || 0
                        )
                      }
                      className="p-1 mx-2 border"
                    />

                    <input
                      type="number"
                      value={h.rooms?.[type]?.unit || 0}
                      onChange={(e) =>
                        updateHotel(
                          h.id,
                          `rooms.${type}.unit`,
                          Number(e.target.value) || 0
                        )
                      }
                      className="p-1 mx-2 border"
                    />

                    <span>{total.toLocaleString()} SAR</span>

                    {/* ===== HARGA / ORANG (SAR + IDR) ===== */}
                    <span className="text-sm font-medium">
                      {perPerson.toLocaleString("en-US")} SAR
                      {" / "}
                      {(perPerson * rate).toLocaleString("id-ID")} IDR
                    </span>
                  </div>
                );
              })}

              {/* FOOTER HOTEL */}
              <div className="flex items-center justify-between mt-2">
                <span className="font-semibold">
                  Total Hotel: {totalHotelSar(h)} SAR /{" "}
                  {(totalHotelSar(h) * rate).toLocaleString()} IDR
                </span>

                <button
                  onClick={() => deleteHotel(h.id)}
                  className="text-red-500"
                >
                  Hapus
                </button>
              </div>
            </div>
          );
        })}

        {/* GRAND TOTAL */}
        {hotels.length > 0 && (
          <div className="pt-2 font-semibold text-right">
            Grand Total Hotel: {grandHotelSar} SAR /{" "}
            {grandHotelRp.toLocaleString()} IDR
          </div>
        )}
      </section>

      {/* Section 3 Accommodations */}
      <SectionCost
        title="Section 3: Accommodations"
        items={accommodations}
        setItems={setAccommodations}
        rate={rate}
      />

      {/* Section 4 Logistics */}
      <SectionCost
        title="Section 4: Cost Logistics"
        items={logistics}
        setItems={setLogistics}
        rate={rate}
      />

      {/* Save Buttons */}
      <div className="flex justify-end gap-2">
        <button
          onClick={savePackage}
          className="px-4 py-2 text-white bg-purple-500 rounded"
        >
          {isEdit ? "Update Paket" : "Simpan Paket"}
        </button>

        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 border rounded"
        >
          Batal
        </button>
      </div>
    </div>
  );
}

function SectionCost({ title, items, setItems, rate }) {
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: "",
        price: "",
        qty: "",
        pax: "",
        check: false,
      },
    ]);
  };

  const updateItem = (id, key, val) => {
    setItems((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [key]: val } : a))
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((a) => a.id !== id));
  };

  const totalSar = items.reduce(
    (a, b) => a + (b.check ? Number(b.price || 0) * Number(b.qty || 0) : 0),
    0
  );

  const totalRp = totalSar * rate;

  return (
    <section className="p-4 space-y-4 bg-white rounded shadow">
      <div className="flex justify-between">
        <h2 className="font-semibold">{title}</h2>
        <button
          onClick={addItem}
          className="px-3 py-1 text-white bg-purple-500 rounded"
        >
          + Tambah
        </button>
      </div>

      <div className="grid grid-cols-6 font-semibold text-center bg-purple-50">
        <span>Nama</span>
        <span>Harga</span>
        <span>Qty</span>
        <span>Pax</span>
        <span>Cek</span>
        <span>Aksi</span>
      </div>

      {items.map((a) => (
        <div key={a.id} className="grid items-center grid-cols-6 text-center">
          <input
            value={a.name}
            onChange={(e) => updateItem(a.id, "name", e.target.value)}
            className="p-1 mx-1 border"
          />

          <input
            value={a.price}
            onChange={(e) => updateItem(a.id, "price", e.target.value)}
            className="p-1 mx-1 border"
          />

          <input
            value={a.qty}
            onChange={(e) => updateItem(a.id, "qty", e.target.value)}
            className="p-1 mx-1 border"
          />

          <input
            value={a.pax}
            onChange={(e) => updateItem(a.id, "pax", e.target.value)}
            className="p-1 mx-1 border"
          />

          <input
            type="checkbox"
            checked={a.check}
            onChange={(e) => updateItem(a.id, "check", e.target.checked)}
          />

          <button onClick={() => deleteItem(a.id)} className="text-red-500">
            Hapus
          </button>
        </div>
      ))}

      <div className="font-semibold text-right">
        Total Checked: {totalSar} SAR / {totalRp.toLocaleString()} IDR
      </div>
    </section>
  );
}
