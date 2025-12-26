import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { PackageProvider } from "./context/PackageContext";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PackageProvider>
          <App />
        </PackageProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
