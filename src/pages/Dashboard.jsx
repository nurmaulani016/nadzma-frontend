// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaEdit, FaEye } from "react-icons/fa";
import api from "../services/api";

export default function Dashboard() {
  const [packages, setPackages] = useState([]);
  const navigate = useNavigate();

  const fetchPackages = async () => {
    try {
      const res = await api.get("/packages");
      setPackages(res.data || []);
    } catch (err) {
      console.error("❌ Gagal memuat data paket:", err);
      alert("Gagal memuat data dari server");
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleEdit = (pkg) => navigate(`/add-package/${pkg.id}`);
  const handleDetail = (pkg) => alert(JSON.stringify(pkg, null, 2));

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin hapus paket ini?")) return;
    try {
      await api.delete(`/packages/${id}`);
      fetchPackages();
      alert("✅ Paket berhasil dihapus");
    } catch (err) {
      console.error(err);
      alert("❌ Gagal hapus paket");
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("Yakin hapus semua paket?")) return;
    try {
      await api.delete("/packages");
      fetchPackages();
      alert("✅ Semua paket berhasil dihapus");
    } catch (err) {
      console.error(err);
      alert("❌ Gagal hapus semua paket");
    }
  };

  const handleAddNew = () => {
    localStorage.removeItem("editFullPackage");
    localStorage.removeItem("editMode");
    navigate("/add-package");
  };

  return (
    <div className="max-w-6xl min-h-screen p-8 mx-auto bg-gray-50">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <img
            src="/logo.jpg"
            alt="Logo PT Nadzma Zakia Travel"
            className="w-auto h-12"
          />
          <h1 className="text-3xl font-bold text-purple-700">Dashboard</h1>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleAddNew}
            className="px-4 py-2 text-white bg-purple-600 rounded hover:bg-purple-700"
          >
            Tambah Paket
          </button>
          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 text-white bg-red-500 rounded hover:bg-red-600"
          >
            Hapus Semua
          </button>
        </div>
      </div>

      {/* TABEL DATA PAKET */}
      <table className="w-full overflow-hidden text-sm border border-gray-300 rounded">
        <thead className="bg-purple-50">
          <tr>
            <th className="p-2 border">No</th>
            <th className="p-2 border">Nama Paket</th>
            <th className="p-2 border">Jumlah Jamaah</th>
            <th className="p-2 border">Tanggal Berangkat</th>
            <th className="p-2 border">Program (hari)</th>
            <th className="p-2 border">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {(!packages || packages.length === 0) && (
            <tr>
              <td colSpan="6" className="p-3 text-center text-gray-400">
                Belum ada paket
              </td>
            </tr>
          )}

          {packages &&
            packages.map((pkg, idx) => (
              <tr
                key={pkg.id}
                className="transition odd:bg-white even:bg-gray-50 hover:bg-purple-50"
              >
                <td className="p-2 text-center border">{idx + 1}</td>
                <td className="p-2 border">{pkg.name}</td>
                <td className="p-2 text-center border">{pkg.jamaah_count}</td>
                <td className="p-2 border">{pkg.departure_date}</td>
                <td className="p-2 text-center border">{pkg.program_days}</td>
                <td className="flex justify-center gap-2 p-2 text-center border">
                  <button
                    onClick={() => handleDetail(pkg)}
                    className="px-2 py-1 text-xs text-blue-500 border border-blue-500 rounded hover:bg-blue-50"
                  >
                    <FaEye />
                  </button>

                  <button
                    onClick={() => handleEdit(pkg)}
                    className="px-2 py-1 text-xs text-yellow-500 border border-yellow-500 rounded hover:bg-yellow-50"
                  >
                    <FaEdit />
                  </button>

                  <button
                    onClick={() => handleDelete(pkg.id)}
                    className="px-2 py-1 text-xs text-gray-500 border border-gray-500 rounded hover:bg-gray-100"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
