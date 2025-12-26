import API from "../api";

// ======================
// Packages
// ======================
export const getPackages = () => API.get("/packages");
export const createPackage = (data) => API.post("/packages", data);
export const updatePackage = (id, data) => API.put(`/packages/${id}`, data);
export const deletePackage = (id) => API.delete(`/packages/${id}`);

// ======================
// Hotels
// ======================
export const getHotels = () => API.get("/hotels");
export const createHotel = (data) => API.post("/hotels", data);
export const updateHotel = (id, data) => API.put(`/hotels/${id}`, data);
export const deleteHotel = (id) => API.delete(`/hotels/${id}`);

// ======================
// Accommodations
// ======================
export const getAccommodations = () => API.get("/accommodations");
export const createAccommodation = (data) => API.post("/accommodations", data);
export const updateAccommodation = (id, data) => API.put(`/accommodations/${id}`, data);
export const deleteAccommodation = (id) => API.delete(`/accommodations/${id}`);

// ======================
// Logistics
// ======================
export const getLogistics = () => API.get("/logistics");
export const createLogistic = (data) => API.post("/logistics", data);
export const updateLogistic = (id, data) => API.put(`/logistics/${id}`, data);
export const deleteLogistic = (id) => API.delete(`/logistics/${id}`);
