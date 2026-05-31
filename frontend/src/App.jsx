import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import RecordTest from "./pages/RecordTest";
import Survey from "./pages/Survey";
import Results from "./pages/Results";
import Register from "./pages/Register";
import Home from "./pages/Home";
import MainLayout from "./layouts/MainLayout";
import "./index.css";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const location = useLocation(); // detect navigation

  // Re-check token on route change
  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, [location.pathname]);

  return (
    <Routes>
      {/* Public Routes */}
      {!token && (
        <>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" />} />
        </>
      )}

      {/* Protected Routes */}
      {token && (
        <Route
          path="*"
          element={
            <div className="flex-1 overflow-y-auto bg-indigo-50">
              <MainLayout>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/record" element={<RecordTest />} />
                <Route path="/survey" element={<Survey />} />
                <Route path="/results" element={<Results />} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
              </MainLayout>
            </div>
          }
        />
      )}
    </Routes>
  );
}
