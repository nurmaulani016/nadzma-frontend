import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import HotelsSection from "../components/HotelsSection";
import { exportHotelExcel } from "../utils/exportHotelExcel";
import AccommodationsSection from "../components/AccommodationsSection";
import LogisticsSection from "../components/LogisticsSection";
import { printFinalInvoice } from "../utils/printFinalInvoice";
import { exportFinalInvoiceExcel } from "../utils/exportFinalInvoiceExcel";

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

  const [grandTotalSar, setGrandTotalSar] = useState(0);
  const [grandTotalIdr, setGrandTotalIdr] = useState(0);

  const buildHotelInvoiceData = () => {
    if (!hotels || hotels.length === 0) return [];

    return hotels.map((h) => {
      const night = nights(h.checkIn, h.checkOut);

      const rooms = ["double", "triple", "quad"].map((type) => {
        const pax = type === "double" ? 2 : type === "triple" ? 3 : 4;
        const roomData = h.rooms?.[type] || { price: 0, unit: 0 };
        const price = Number(roomData.price || 0);
        const unit = Number(roomData.unit || 0);
        const total = price * unit * night;
        const perPax = pax ? total / pax : 0;

        return {
          type,
          pax,
          priceSar: price,
          unit,
          totalSar: total,
          perPersonSar: perPax,
        };
      });

      const hotelTotalSar = rooms.reduce((a, r) => a + r.totalSar, 0);

      return {
        country: h.country || "",
        name: h.name || "",
        checkIn: h.checkIn || "",
        checkOut: h.checkOut || "",
        nights: night,
        rooms,
        hotelTotalSar,
      };
    });
  };

  const calcHotelReport = () => {
    const isSar = basic.currency === "SAR";

    const calcNights = (ci, co) => {
      if (!ci || !co) return 0;
      return Math.max(0, Math.round((new Date(co) - new Date(ci)) / 86400000));
    };

    let grandSar = 0;

    const hotelsReport = hotels.map((h) => {
      const nights = calcNights(h.checkIn, h.checkOut);

      const rooms = ["double", "triple", "quad"].map((type) => {
        const pax = type === "double" ? 2 : type === "triple" ? 3 : 4;

        const priceSar = Number(h.rooms?.[type]?.price || 0);
        const unit = Number(h.rooms?.[type]?.unit || 0);

        const totalSar = priceSar * unit * nights;
        const perPersonSar = pax ? totalSar / pax : 0;

        return {
          type,
          pax,
          priceSar,
          unit,
          totalSar,
          perPersonSar,
        };
      });

      const hotelTotalSar = rooms.reduce((a, r) => a + r.totalSar, 0);
      grandSar += hotelTotalSar;

      return {
        country: h.country,
        name: h.name,
        checkIn: h.checkIn,
        checkOut: h.checkOut,
        nights,
        rooms,
        hotelTotalSar,
      };
    });

    return {
      isSar,
      rate,
      basic,
      hotels: hotelsReport,
      grandSar,
    };
  };

  const printHotelProfessional = () => {
    const report = calcHotelReport();
    if (!report.hotels.length) {
      alert("Belum ada data hotel");
      return;
    }

    const { hotels, grandSar, rate, isSar, basic } = report;

    const fSar = (v) => `SAR ${v.toLocaleString()}`;
    const fIdr = (v) => `Rp ${(v * rate).toLocaleString()}`;

    const fMain = (sar) => (isSar ? fSar(sar) : fIdr(sar));
    const fConv = (sar) => (isSar ? fIdr(sar) : fSar(sar));

    const html = hotels
      .map(
        (h, i) => `
      <div class="hotel">
        <h3>Hotel ${i + 1}: ${h.name}</h3>
        <p>${h.country} | ${h.checkIn} - ${h.checkOut} (${h.nights} malam)</p>

        <table>
          <tr>
            <th>Tipe</th>
            <th>Harga/Malam</th>
            <th>Unit</th>
            <th>Total</th>
            <th>Harga/Orang</th>
          </tr>
          ${h.rooms
            .map(
              (r) => `
            <tr>
              <td>${r.type.toUpperCase()}</td>
              <td>${fMain(r.priceSar)}<br/><small>${fConv(
                r.priceSar
              )}</small></td>
              <td>${r.unit}</td>
              <td>${fMain(r.totalSar)}<br/><small>${fConv(
                r.totalSar
              )}</small></td>
              <td>${fMain(r.perPersonSar)}<br/><small>${fConv(
                r.perPersonSar
              )}</small></td>
            </tr>
          `
            )
            .join("")}
        </table>

        <p><b>Total Hotel:</b> ${fMain(h.hotelTotalSar)}<br/>
        <small>${fConv(h.hotelTotalSar)}</small></p>
      </div>
    `
      )
      .join("");

    const win = window.open("", "_blank");
    win.document.write(`
    <html>
    <head>
      <style>
        body { font-family: Arial; padding: 20px; }
        table { width:100%; border-collapse: collapse; }
        th,td { border:1px solid #000; padding:6px; text-align:center }
        .hotel { margin-bottom:20px; }
      </style>
    </head>
    <body>
      <h2 style="text-align:center">Detail Hotel Umroh</h2>
      <p style="text-align:center">
        ${basic.name} | ${basic.date} | Jamaah: ${basic.jamaah}
      </p>

      ${html}

      <h3 style="text-align:right">
        GRAND TOTAL: ${fMain(grandSar)}<br/>
        <small>${fConv(grandSar)}</small>
      </h3>
    </body>
    </html>
  `);

    win.document.close();
    win.print();
  };

  const nights = (ci, co) => {
    if (!ci || !co) return 0;
    const d1 = new Date(ci);
    const d2 = new Date(co);
    return Math.max(0, Math.round((d2 - d1) / (1000 * 3600 * 24)));
  };

  const totalHotelSar = (h) => {
    return (
      roomTotalSar(h, "double") +
      roomTotalSar(h, "triple") +
      roomTotalSar(h, "quad")
    );
  };

  const styles = {
    header: {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "6B4FA1" } }, // ungu
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    },

    cell: {
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    },

    grandTotal: {
      font: { bold: true },
      fill: { fgColor: { rgb: "C7D6F1" } }, // biru muda
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    },

    valueBox: {
      font: { bold: true },
      fill: { fgColor: { rgb: "F4C7C3" } }, // pink
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    },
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
    calculateGrandTotal(); // ← tambahkan
  };

  const deleteHotel = (id) =>
    setHotels((prev) => prev.filter((h) => h.id !== id));

  const updateHotel = (id, path, value) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === id ? deepUpdate(h, path.split("."), value) : h))
    );
    calculateGrandTotal(); // ← tambahkan
  };

  const deepUpdate = (obj, pathArr, value) => {
    if (pathArr.length === 1) return { ...obj, [pathArr[0]]: value };
    const [key, ...rest] = pathArr;
    return { ...obj, [key]: deepUpdate(obj[key], rest, value) };
  };

  const roomTotalSar = (hotel, type) => {
    const price = hotel.rooms?.[type]?.price ?? 0;
    const unit = hotel.rooms?.[type]?.unit ?? 0;
    const night = nights(hotel.checkIn, hotel.checkOut);
    return price * unit * night;
  };

  const grandHotelSar = hotels.reduce((sum, h) => sum + totalHotelSar(h), 0);

  const grandHotelRp = grandHotelSar * rate;

  const calculateGrandTotal = () => {
    let totalSar = 0;

    // ===== Hotel =====
    hotels.forEach((h) => {
      ["double", "triple", "quad"].forEach((type) => {
        const room = h.rooms[type] || {};
        const night = nights(h.checkIn, h.checkOut);
        const price = Number(room.price || 0);
        const unit = Number(room.unit || 0);
        totalSar += price * unit * night;
      });
    });

    // ===== Accommodation =====
    accommodations.forEach((a) => {
      totalSar += (a.price || 0) * (a.qty || 0);
    });

    // ===== Logistics =====
    logistics.forEach((l) => {
      totalSar += (l.price || 0) * (l.qty || 0);
    });

    setGrandTotalSar(totalSar);
    setGrandTotalIdr(totalSar * rate); // rate adalah kurs SAR → IDR
  };

  const handleExportHotelExcel = () => {
    exportHotelExcel({
      packageData: {
        name: basic.name,
        departure_date: basic.date,
        jamaah_count: basic.jamaah,
        program_days: basic.program,
        currency_used: basic.currency,
      },
      hotels,
      rate,
    });
  };

  const handlePrintFinalInvoice = () => {
    const hotelData = buildHotelInvoiceData(hotels, rate);

    printFinalInvoice({
      basic,
      rate,
      currency: basic.currency,
      hotels: hotelData,
      accommodations: accommodations.filter((i) => i.check),
      logistics: logistics.filter((i) => i.check),
    });
  };

  const checkedAccommodations = accommodations.filter((a) => a.check);
  const checkedLogistics = logistics.filter((l) => l.check);

  const handleExportFinalInvoice = () => {
    const hotelData = buildHotelInvoiceData();
    console.log("FINAL HOTEL DATA:", hotelData);
    console.log("Checked Accommodations:", checkedAccommodations);
    console.log("Checked Logistics:", checkedLogistics);

    try {
      exportFinalInvoiceExcel({
        basic,
        rate,
        currency: basic.currency,
        hotels: hotelData,
        accommodations: checkedAccommodations,
        logistics: checkedLogistics,
      });
      alert("✅ Export Final Invoice berhasil!");
    } catch (err) {
      console.error("❌ Gagal export:", err);
      alert("❌ Export gagal. Periksa console.");
    }
  };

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

  useEffect(() => {
    calculateGrandTotal();
  }, [hotels, accommodations, logistics, rate]);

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

  const canFinalExport =
    hotels.length > 0 ||
    checkedAccommodations.length > 0 ||
    checkedLogistics.length > 0;

  // ======= RENDER =======
  return (
    <div className="p-6 space-y-6">
      {/* ================= HEADER HALAMAN ================= */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-purple-700">
            {isEdit ? "Edit Paket Umroh" : "Tambah Paket Umroh"}
          </h1>
        </div>

        <div className="flex gap-2">
          <button
            disabled={!canFinalExport}
            onClick={handlePrintFinalInvoice}
            className={`px-4 py-2 rounded text-white
        ${
          canFinalExport
            ? "bg-purple-600 hover:bg-purple-700"
            : "bg-gray-400 cursor-not-allowed"
        }`}
          >
            🖨 Print Final Invoice
          </button>

          <button
            onClick={handleExportFinalInvoice}
            className="px-4 py-2 text-white bg-green-600 rounded hover:bg-green-700"
          >
            📊 Export Final Invoice
          </button>
        </div>
      </header>

      {/* ================= SECTION 1: BASIC INFO ================= */}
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
      <HotelsSection
        hotels={hotels}
        addHotel={addHotel}
        updateHotel={updateHotel}
        deleteHotel={deleteHotel}
        nights={nights}
        rate={rate}
        currency={basic.currency}
        printHotelProfessional={printHotelProfessional}
        exportHotelExcel={handleExportHotelExcel}
      />

      {/* ================= SECTION 3: ACCOMMODATION ================= */}
      <AccommodationsSection
        title="Section 3: Accommodation"
        items={accommodations}
        setItems={(newAcc) => {
          setAccommodations(newAcc);
          calculateGrandTotal(); // ← tambahkan
        }}
        rate={rate}
        currency={basic.currency}
      />

      {/* ================= SECTION 4: LOGISTICS ================= */}
      <LogisticsSection
        title="Section 4: Cost Logistics"
        items={logistics}
        setItems={(newLog) => {
          setLogistics(newLog);
          calculateGrandTotal(); // ← tambahkan
        }}
        rate={rate}
        currency={basic.currency}
      />

      {/* ================= GRAND TOTAL ================= */}
      <div className="p-6 space-y-1 text-right bg-white rounded-lg shadow">
        <h2 className="mb-2 text-lg font-semibold">Grand Total</h2>
        <p>
          Grand Total SAR:{" "}
          <span className="font-bold">{grandTotalSar.toLocaleString()}</span>
        </p>
        <p>
          Grand Total IDR:{" "}
          <span className="font-bold">{grandTotalIdr.toLocaleString()}</span>
        </p>
      </div>

      {/* ================= SAVE BUTTON ================= */}
      <div className="flex justify-end gap-2">
        <button
          onClick={savePackage}
          className="px-4 py-2 text-white bg-purple-500 rounded"
        >
          {isEdit ? "Update Paket" : "Simpan Paket"}
        </button>

        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 text-gray-700 bg-gray-200 border rounded hover:bg-gray-300"
        >
          Batal
        </button>
      </div>
    </div>
  );
}
