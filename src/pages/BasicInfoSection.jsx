import React from "react";

export default function SectionBasicInfo({ basic, setBasic, rate, setRate }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBasic((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="p-4 space-y-4 bg-white rounded shadow">
      <h2 className="font-semibold">Section 1: Basic Info</h2>
      <div className="grid grid-cols-2 gap-4">
        <input
          name="name"
          placeholder="Nama Paket"
          value={basic.name}
          onChange={handleChange}
          className="p-2 border rounded"
        />
        <input
          name="date"
          type="date"
          value={basic.date}
          onChange={handleChange}
          className="p-2 border rounded"
        />
        <input
          name="jamaah"
          placeholder="Jumlah Jamaah"
          value={basic.jamaah}
          onChange={handleChange}
          className="p-2 border rounded"
        />
        <input
          name="program"
          placeholder="Program (hari)"
          value={basic.program}
          onChange={handleChange}
          className="p-2 border rounded"
        />
      </div>

      <div>
        <label className="block mb-1">Mata Uang</label>
        <select
          name="currency"
          value={basic.currency}
          onChange={handleChange}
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
  );
}
