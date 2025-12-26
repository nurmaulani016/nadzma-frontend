// src/context/PackageContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";

const PackageContext = createContext();

export const PackageProvider = ({ children }) => {
  const [packages, setPackages] = useState([]);
  const [editPackage, setEditPackage] = useState(null);
  const [exchangeRate, setExchangeRate] = useState(4200);

  const convertSarToIdr = (sar) => {
    const num = parseFloat(sar);
    return isNaN(num) ? "" : (num * exchangeRate).toFixed(0);
  };
  const convertIdrToSar = (idr) => {
    const num = parseFloat(idr);
    return isNaN(num) || exchangeRate === 0 ? "" : (num / exchangeRate).toFixed(2);
  };

  // Helper: normalisasi response API jadi array
  const normalizeToArray = (resBody) => {
    if (!resBody) return [];
    if (Array.isArray(resBody)) return resBody;
    if (Array.isArray(resBody.data)) return resBody.data;
    // jika backend mengembalikan object single pkg -> bungkus jadi array
    if (typeof resBody === "object" && resBody.id) return [resBody];
    return [];
  };

  // Ambil paket dari backend
  const fetchPackages = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/packages");
      if (!res.ok) throw new Error("Gagal memuat packages");
      const data = await res.json();
      const list = normalizeToArray(data);
      setPackages(list);
      return list;
    } catch (err) {
      console.error("Error load packages:", err);
      setPackages([]);
      return [];
    }
  };

  useEffect(() => {
    fetchPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tambah package
  const addPackage = async (pkg) => {
    try {
      const res = await fetch("http://localhost:5000/api/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pkg),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Gagal menyimpan paket: ${txt || res.status}`);
      }
      const saved = await res.json();
      // backend mungkin return object baru atau { data: {...} }
      const newPkg = saved?.data || saved;
      // jika backend mengembalikan id + fields, gunakan itu; jika tidak, lakukan reload
      if (newPkg && newPkg.id) {
        setPackages((p) => [...p, newPkg]);
        return newPkg;
      } else {
        // fallback: reload semua dari server
        await fetchPackages();
        return null;
      }
    } catch (err) {
      console.error("Error menambah paket:", err);
      throw err;
    }
  };

  // Update package
  const updatePackage = async (updatedPkg) => {
    try {
      const res = await fetch(`http://localhost:5000/api/packages/${updatedPkg.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPkg),
      });
      if (!res.ok) throw new Error("Gagal update paket");
      const saved = await res.json();
      const newPkg = saved?.data || saved || updatedPkg;
      setPackages((prev) => prev.map((p) => (p.id === newPkg.id ? newPkg : p)));
      setEditPackage(null);
      return newPkg;
    } catch (err) {
      console.error("Error update paket:", err);
      throw err;
    }
  };

  // Hapus paket
  const removePackage = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/packages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal hapus paket");
      setPackages((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error hapus paket:", err);
      throw err;
    }
  };

  // Hapus semua paket
  const removeAllPackages = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/packages/deleteAll", {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal hapus semua paket");
      setPackages([]);
    } catch (err) {
      console.error("Error hapus semua paket:", err);
      throw err;
    }
  };

  return (
    <PackageContext.Provider
      value={{
        packages,
        fetchPackages,
        addPackage,
        updatePackage,
        removePackage,
        removeAllPackages,
        editPackage,
        setEditPackage,
        exchangeRate,
        setExchangeRate,
        convertSarToIdr,
        convertIdrToSar,
      }}
    >
      {children}
    </PackageContext.Provider>
  );
};

export const usePackage = () => useContext(PackageContext);
