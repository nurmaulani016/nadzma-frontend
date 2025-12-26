import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddPackage from "./pages/AddPackage";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/" element={<Login />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      {/* Tambah Paket */}
      <Route
        path="/add-package"
        element={
          <PrivateRoute>
            <AddPackage />
          </PrivateRoute>
        }
      />

      {/* Edit Paket */}
      <Route
        path="/add-package/:id"
        element={
          <PrivateRoute>
            <AddPackage />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default App;
