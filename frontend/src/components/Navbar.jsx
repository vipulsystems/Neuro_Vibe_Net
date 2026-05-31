import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut, FiUser, FiBell } from "react-icons/fi";
import { motion } from "framer-motion";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notify, setNotify] = useState(true); // blinking bell
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const listener = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, []);

  return (
    <motion.div
      className="flex justify-between items-center px-6 py-3 bg-white/80 backdrop-blur-xl shadow-md border-b border-indigo-200"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Brand Title */}
      <div
        className="flex items-center gap-2 cursor-pointer group"
        onClick={() => navigate("/dashboard")}
      >
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-blue-400 bg-clip-text text-transparent tracking-wide drop-shadow">
          NeuroVibeNet
        </h1>
      </div>

      {/* Right Section */}
      <div className="relative flex items-center gap-6" ref={dropdownRef}>

        {/* 🔔 Notification Bell */}
        <motion.div
          onClick={() => setNotify(false)}
          whileHover={{ scale: 1.1 }}
          className="relative cursor-pointer"
        >
          <FiBell
            size={26}
            className="text-indigo-600 hover:text-purple-500 transition"
          />

          {notify && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full shadow-md animate-pulse"></span>
          )}
        </motion.div>

        {/* Hello Text */}
        <span className="font-semibold text-indigo-700 text-lg hidden md:block">
          Hello,&nbsp;{user?.name}
        </span>

        {/* Profile Circle */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center cursor-pointer"
        >
          <motion.div
            whileHover={{ scale: 1.08 }}
            className="w-11 h-11 rounded-full border-2 border-indigo-500 flex items-center justify-center
              text-indigo-700 font-bold text-xl shadow-sm hover:shadow-md bg-white/70 backdrop-blur-md transition"
          >
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </motion.div>
        </button>

        {/* Dropdown */}
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute right-0 top-14 w-56 bg-white/90 backdrop-blur-xl rounded-xl shadow-2xl p-2 border border-indigo-100 z-50"
          >
            <button
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 text-sm font-semibold transition"
              onClick={() => alert("Edit profile coming soon...")}
            >
              <FiUser size={18} className="text-indigo-600" />
              Edit Profile
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 text-sm font-semibold transition"
            >
              <FiLogOut size={18} />
              Logout
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
