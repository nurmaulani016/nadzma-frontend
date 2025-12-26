// src/components/PackageList.jsx
import React, { useEffect, useState } from "react";
import { getPackages } from "../services/PackageService";

const PackageList = () => {
  const [packages, setPackages] = useState([]);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const res = await getPackages();
      setPackages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>All Packages</h2>
      {packages.map((pkg) => (
        <div key={pkg.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px" }}>
          <h3>{pkg.name}</h3>
          <p>Departure: {pkg.departure_date}</p>
          <p>Jamaah: {pkg.jamaah_count}, Program Days: {pkg.program_days}</p>

          <strong>Hotels:</strong>
          <ul>
            {pkg.hotels.map((h) => (
              <li key={h.id}>{h.name} ({h.country}) - {h.nights} nights</li>
            ))}
          </ul>

          <strong>Accommodations:</strong>
          <ul>
            {pkg.accommodations.map((a) => (
              <li key={a.id}>{a.name} - {a.qty} rooms, {a.pax} pax</li>
            ))}
          </ul>

          <strong>Logistics:</strong>
          <ul>
            {pkg.logistics.map((l) => (
              <li key={l.id}>{l.unit} - {l.price}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default PackageList;
