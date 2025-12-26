import React from "react";
import SectionHeader from "./SectionHeader";
import { printAccommodation } from "../utils/printAccommodation";
import { exportSectionExcel } from "../utils/exportSectionExcel";

export default function AccommodationsSection({
  title = "Section Accommodation",
  packageData,
  items,
  setItems,
  rate,
  currency = "SAR",
}) {
  const isSar = currency === "SAR";

  const fSar = (v) => `SAR ${Number(v || 0).toLocaleString()}`;
  const fIdr = (v) => `Rp ${(Number(v || 0) * rate).toLocaleString()}`;

  const formatMain = (v) => (isSar ? fSar(v) : fIdr(v));
  const formatConv = (v) => (isSar ? fIdr(v) : fSar(v));

  /* ======================================================
     DATA & SELECT ALL (VISIBLE ONLY)
  ====================================================== */

  // saat ini belum ada filter → visible = semua item
  const visibleItems = items;

  const visibleIds = visibleItems.map((i) => i.id);

  const allChecked =
    visibleItems.length > 0 &&
    visibleItems.every((i) => i.check);

  const someChecked =
    visibleItems.some((i) => i.check) && !allChecked;

  const toggleAllVisible = (checked) => {
    setItems((prev) =>
      prev.map((i) =>
        visibleIds.includes(i.id)
          ? { ...i, check: checked }
          : i
      )
    );
  };

  const checkedItems = items.filter((i) => i.check);

  /* ======================================================
     CRUD
  ====================================================== */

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

  const updateItem = (id, key, value) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [key]: value } : i))
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalMain = checkedItems.reduce(
    (sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0),
    0
  );

  const disableAction = checkedItems.length === 0;

  /* ======================================================
     RENDER
  ====================================================== */

  return (
    <section className="p-4 space-y-4 bg-white rounded shadow">
      {/* ===== HEADER SERAGAM ===== */}
      <SectionHeader
        title={title}
        addLabel="+ Tambah"
        onAdd={addItem}
        onPrint={() => printAccommodation(checkedItems, currency)}
        onExport={() =>
          exportSectionExcel({
            title,
            packageData,
            items: checkedItems,
            rate,
            currency,
          })
        }
        disablePrint={disableAction}
        disableExport={disableAction}
      />

      {/* ===== EMPTY STATE ===== */}
      {items.length === 0 && (
        <div className="italic text-gray-500">
          Belum ada data akomodasi
        </div>
      )}

      {/* ===== TABLE ===== */}
      {items.length > 0 && (
        <div className="space-y-2">
          {/* HEADER */}
          <div className="grid grid-cols-7 py-2 text-sm font-semibold text-center bg-purple-100 rounded">
            <span>Nama</span>
            <span>Harga</span>
            <span>Konversi</span>
            <span>Qty</span>
            <span>Pax</span>

            {/* SELECT ALL (VISIBLE ONLY) */}
            <span className="flex justify-center">
              <input
                type="checkbox"
                checked={allChecked}
                ref={(el) => {
                  if (el) el.indeterminate = someChecked;
                }}
                onChange={(e) =>
                  toggleAllVisible(e.target.checked)
                }
              />
            </span>

            <span>Aksi</span>
          </div>

          {/* ROWS */}
          {visibleItems.map((i) => (
            <div
              key={i.id}
              className="grid items-center grid-cols-7 gap-2 p-2 text-center rounded bg-gray-50"
            >
              <input
                value={i.name}
                onChange={(e) =>
                  updateItem(i.id, "name", e.target.value)
                }
                className="p-1 border rounded"
                placeholder="Nama"
              />

              <input
                type="number"
                value={i.price}
                onChange={(e) =>
                  updateItem(i.id, "price", e.target.value)
                }
                className="p-1 border rounded"
              />

              <span className="text-xs text-gray-600">
                {formatConv(i.price)}
              </span>

              <input
                type="number"
                value={i.qty}
                onChange={(e) =>
                  updateItem(i.id, "qty", e.target.value)
                }
                className="p-1 border rounded"
              />

              <input
                type="number"
                value={i.pax}
                onChange={(e) =>
                  updateItem(i.id, "pax", e.target.value)
                }
                className="p-1 border rounded"
              />

              <input
                type="checkbox"
                checked={i.check}
                onChange={(e) =>
                  updateItem(i.id, "check", e.target.checked)
                }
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
              Total Checked: {formatMain(totalMain)}
            </div>
            <div className="text-sm text-gray-500">
              {formatConv(totalMain)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
