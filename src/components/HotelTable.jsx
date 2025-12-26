import React from "react";

const HotelTable = ({ hotels, setHotels }) => {
  const handleChange = (index, field, value) => {
    const updated = [...hotels];
    updated[index][field] = field === "nights" || field.includes("price") || field === "unit_room" ? Number(value) : value;
    setHotels(updated);
  };

  const handleAdd = () => {
    setHotels([...hotels, { country: "", name: "", checkin: "", checkout: "", nights: 0, price_double: 0, price_triple: 0, price_quad: 0, unit_room: 1 }]);
  };

  const handleRemove = (index) => {
    const updated = [...hotels];
    updated.splice(index, 1);
    setHotels(updated);
  };

  return (
    <div>
      <h3>Hotels</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Country</th>
            <th>Name</th>
            <th>Checkin</th>
            <th>Checkout</th>
            <th>Nights</th>
            <th>Price Double</th>
            <th>Price Triple</th>
            <th>Price Quad</th>
            <th>Unit Room</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {hotels.map((h, idx) => (
            <tr key={idx}>
              <td><input value={h.country} onChange={(e) => handleChange(idx, "country", e.target.value)} /></td>
              <td><input value={h.name} onChange={(e) => handleChange(idx, "name", e.target.value)} /></td>
              <td><input type="date" value={h.checkin} onChange={(e) => handleChange(idx, "checkin", e.target.value)} /></td>
              <td><input type="date" value={h.checkout} onChange={(e) => handleChange(idx, "checkout", e.target.value)} /></td>
              <td><input type="number" value={h.nights} onChange={(e) => handleChange(idx, "nights", e.target.value)} /></td>
              <td><input type="number" value={h.price_double} onChange={(e) => handleChange(idx, "price_double", e.target.value)} /></td>
              <td><input type="number" value={h.price_triple} onChange={(e) => handleChange(idx, "price_triple", e.target.value)} /></td>
              <td><input type="number" value={h.price_quad} onChange={(e) => handleChange(idx, "price_quad", e.target.value)} /></td>
              <td><input type="number" value={h.unit_room} onChange={(e) => handleChange(idx, "unit_room", e.target.value)} /></td>
              <td><button type="button" onClick={() => handleRemove(idx)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={handleAdd}>Add Hotel</button>
    </div>
  );
};

export default HotelTable;
