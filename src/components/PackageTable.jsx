import React from 'react';

const dummyData = [
  { id: 1, tanggal: '2025-08-15', nama: 'Paket Agustus Hemat' },
  { id: 2, tanggal: '2025-09-02', nama: 'Paket Reguler Madinah' },
];

function PackageTable() {
  return (
    <div className="overflow-hidden bg-white rounded-lg shadow-md">
      <table className="min-w-full text-sm text-left">
        <thead className="text-gray-700 bg-gray-200">
          <tr>
            <th className="px-4 py-2">No</th>
            <th className="px-4 py-2">Tanggal Berangkat</th>
            <th className="px-4 py-2">Nama Paket</th>
            <th className="px-4 py-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {dummyData.map((paket, index) => (
            <tr key={paket.id} className="border-b">
              <td className="px-4 py-2">{index + 1}</td>
              <td className="px-4 py-2">{paket.tanggal}</td>
              <td className="px-4 py-2">{paket.nama}</td>
              <td className="px-4 py-2 space-x-2">
                <button className="text-blue-600 hover:underline">Detail</button>
                <button className="text-yellow-600 hover:underline">Edit</button>
                <button className="text-red-600 hover:underline">Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PackageTable;
