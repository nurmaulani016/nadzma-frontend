import React from "react";
import SectionHeader from "./SectionHeader";
import { printLogistic } from "../utils/printLogistic";
import { exportLogisticExcel } from "../utils/exportLogisticExcel";

export default function LogisticsSection({
  title = "Section Logistic",
  items,
  setItems,
  rate = 0,
  currency = "SAR",
}) {
  const isSar = currency === "SAR";

  const fSar = (v) => `SAR ${Number(v || 0).toLocaleString()}`;
  const fIdr = (v) => `Rp ${(Number(v || 0) * rate).toLocaleString()}`;

  const formatMain = (v) => (isSar ? fSar(v) : fIdr(v));
  const formatConv = (v) => (isSar ? fIdr(v) : fSar(v));

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: "",
        price: "",
        qty: 1,
        check: false,
      },
    ]);
  };

  const updateItem = (id, key, value) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [key]: value } : i))
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const checkedItems = items.filter((i) => i.check);

  const totalSar = checkedItems.reduce(
    (sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0),
    0
  );

  return (
    <section className="p-4 space-y-4 bg-white rounded shadow">
      {/* ===== HEADER SERAGAM ===== */}
      <SectionHeader
        title={title}
        addLabel="+ Tambah Logistic"
        onAdd={addItem}
        onPrint={() => {
          if (!checkedItems.length) {
            alert("Pilih minimal 1 item untuk dicetak");
            return;
          }
          printLogistic(checkedItems, currency);
        }}
        onExport={() =>
          exportLogisticExcel({
            title,
            items: checkedItems,
            currency,
            rate,
          })
        }
      />

      {/* ===== TABLE ===== */}
      {items.length > 0 && (
        <div className="space-y-2">
          {/* HEADER */}
          <div className="grid grid-cols-6 py-2 text-sm font-semibold text-center bg-purple-100 rounded">
            <span>Nama</span>
            <span>Harga</span>
            <span>Konversi</span>
            <span>Qty</span>
            <span>Cek</span>
            <span>Aksi</span>
          </div>

          {/* ROWS */}
          {items.map((i) => (
            <div
              key={i.id}
              className="grid items-center grid-cols-6 gap-2 p-2 text-center rounded bg-gray-50"
            >
              <input
                value={i.name}
                onChange={(e) => updateItem(i.id, "name", e.target.value)}
                className="p-1 border rounded"
                placeholder="Nama item"
              />

              <input
                type="number"
                value={i.price}
                onChange={(e) => updateItem(i.id, "price", e.target.value)}
                className="p-1 border rounded"
              />

              <span className="text-xs text-gray-600">
                {formatConv(i.price)}
              </span>

              <input
                type="number"
                value={i.qty}
                onChange={(e) => updateItem(i.id, "qty", e.target.value)}
                className="p-1 border rounded"
              />

              <input
                type="checkbox"
                checked={i.check}
                onChange={(e) => updateItem(i.id, "check", e.target.checked)}
              />

              <button
                onClick={() => deleteItem(i.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Hapus
              </button>
            </div>
          ))}

          {/* TOTAL */}
          <div className="pt-3 mt-2 text-right border-t">
            <div className="font-semibold">
              Total Checked: {formatMain(totalSar)}
            </div>
            <div className="text-sm text-gray-500">{formatConv(totalSar)}</div>
          </div>
        </div>
      )}

      {items.length === 0 && (
        <div className="italic text-gray-500">Belum ada data logistic</div>
      )}
    </section>
  );
}
