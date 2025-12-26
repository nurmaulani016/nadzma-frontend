import React from "react";
import SectionHeader from "./SectionHeader";

export default function HotelsSection({
  hotels = [],
  addHotel,
  updateHotel,
  deleteHotel,
  nights,
  rate = 0,
  currency = "SAR",
  printHotelProfessional,
  exportHotelExcel,
}) {
  const paxMap = { double: 2, triple: 3, quad: 4 };
  const isSar = currency === "SAR";

  const formatSar = (v) => `SAR ${Number(v || 0).toLocaleString()}`;
  const formatIdr = (v) => `Rp ${Number(v || 0).toLocaleString()}`;

  const formatMain = (sar) => (isSar ? formatSar(sar) : formatIdr(sar * rate));
  const formatConvert = (sar) =>
    isSar ? formatIdr(sar * rate) : formatSar(sar);

  const roomTotalSar = (h, type) => {
    const n = nights(h.checkIn, h.checkOut);
    const price = Number(h.rooms?.[type]?.price || 0);
    const unit = Number(h.rooms?.[type]?.unit || 0);
    return n * price * unit;
  };

  const totalHotelSar = (h) =>
    roomTotalSar(h, "double") +
    roomTotalSar(h, "triple") +
    roomTotalSar(h, "quad");

  const grandHotelSar = hotels.reduce(
    (sum, h) => sum + totalHotelSar(h),
    0
  );

  return (
    <section className="p-4 space-y-4 bg-white rounded shadow">
      {/* ✅ HEADER SERAGAM */}
      <SectionHeader
        title="Section 2: Hotels"
        addLabel="+ Tambah"
        onAdd={addHotel}
        onPrint={printHotelProfessional}
        onExport={exportHotelExcel}
      />

      {hotels.length === 0 && (
        <div className="italic text-gray-500">
          Belum ada hotel ditambahkan
        </div>
      )}

      {hotels.map((h) => {
        const night = nights(h.checkIn, h.checkOut);

        return (
          <div key={h.id} className="p-4 space-y-3 border rounded bg-gray-50">
            {/* BASIC INFO */}
            <div className="grid grid-cols-4 gap-2">
              <input
                value={h.country || ""}
                onChange={(e) =>
                  updateHotel(h.id, "country", e.target.value)
                }
                className="p-2 border rounded"
                placeholder="Kota / Negara"
              />
              <input
                value={h.name || ""}
                onChange={(e) =>
                  updateHotel(h.id, "name", e.target.value)
                }
                className="p-2 border rounded"
                placeholder="Nama Hotel"
              />
              <input
                type="date"
                value={h.checkIn || ""}
                onChange={(e) =>
                  updateHotel(h.id, "checkIn", e.target.value)
                }
                className="p-2 border rounded"
              />
              <input
                type="date"
                value={h.checkOut || ""}
                onChange={(e) =>
                  updateHotel(h.id, "checkOut", e.target.value)
                }
                className="p-2 border rounded"
              />
            </div>

            <div className="text-sm">
              Nights: <b>{night}</b> malam
            </div>

            {/* TABLE HEADER */}
            <div className="grid grid-cols-6 py-2 font-semibold text-center bg-purple-100 rounded">
              <span>Tipe</span>
              <span>Harga / Malam</span>
              <span>Konversi</span>
              <span>Unit</span>
              <span>Total</span>
              <span>Harga / Orang</span>
            </div>

            {["double", "triple", "quad"].map((type) => {
              const priceSar = Number(h.rooms?.[type]?.price || 0);
              const unit = Number(h.rooms?.[type]?.unit || 0);
              const pax = paxMap[type];

              const totalSar = roomTotalSar(h, type);
              const perSar = pax ? totalSar / pax : 0;

              return (
                <div
                  key={type}
                  className="grid items-center grid-cols-6 text-sm text-center"
                >
                  <span className="capitalize">{type}</span>

                  <input
                    type="number"
                    value={isSar ? priceSar : priceSar * rate}
                    onChange={(e) =>
                      updateHotel(
                        h.id,
                        `rooms.${type}.price`,
                        isSar
                          ? Number(e.target.value)
                          : Number(e.target.value) / rate
                      )
                    }
                    className="p-1 border rounded"
                  />

                  <span className="text-xs text-gray-600">
                    {formatConvert(priceSar)}
                  </span>

                  <input
                    type="number"
                    value={unit}
                    onChange={(e) =>
                      updateHotel(
                        h.id,
                        `rooms.${type}.unit`,
                        Number(e.target.value)
                      )
                    }
                    className="p-1 border rounded"
                  />

                  <div className="text-xs">
                    {formatMain(totalSar)}
                    <br />
                    <span className="text-gray-500">
                      {formatConvert(totalSar)}
                    </span>
                  </div>

                  <div className="text-xs">
                    {formatMain(perSar)}
                    <br />
                    <span className="text-gray-500">
                      {formatConvert(perSar)}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="flex justify-between pt-2 font-semibold border-t">
              <div>
                Total Hotel: {formatMain(totalHotelSar(h))} /{" "}
                {formatConvert(totalHotelSar(h))}
              </div>
              <button
                onClick={() => deleteHotel(h.id)}
                className="text-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        );
      })}

      {hotels.length > 0 && (
        <div className="pt-3 font-bold text-right">
          GRAND TOTAL HOTEL: {formatMain(grandHotelSar)} /{" "}
          {formatConvert(grandHotelSar)}
        </div>
      )}
    </section>
  );
}
