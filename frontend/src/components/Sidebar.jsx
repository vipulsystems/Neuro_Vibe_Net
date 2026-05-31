import { useEffect, useState } from "react";
import { FiMenu, FiHome, FiClipboard, FiMic, FiBarChart, FiHelpCircle, FiSettings } from "react-icons/fi";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { expanded, setExpanded } = useSidebar();
  const [hovering, setHovering] = useState(false);

  // collapse delay
  useEffect(() => {
    let timer;
    if (!hovering) timer = setTimeout(() => setExpanded(false), 700);
    return () => clearTimeout(timer);
  }, [hovering, setExpanded]);

  const items = [
    { key: "/dashboard", icon: <FiHome />, text: "Dashboard" },
    { key: "/survey", icon: <FiClipboard />, text: "Survey" },
    { key: "/record", icon: <FiMic />, text: "Record Test" },
    { key: "/results", icon: <FiBarChart />, text: "Results" },
  ];

  return (
    <motion.aside
      animate={{ width: expanded ? 250 : 80 }}
      transition={{ duration: 0.3, type: "spring" }}
      className="fixed left-0 top-0 h-full z-50"
      onMouseEnter={() => { setHovering(true); setExpanded(true); }}
      onMouseLeave={() => setHovering(false)}
    >
      <div className="h-full bg-indigo-700 text-white flex flex-col border-r border-indigo-600 shadow-xl py-5">

        {/* Logo + Toggle */}
        <div className="w-full px-3 mb-6 flex items-center justify-between">
          {expanded ? (
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-semibold tracking-wide"
            >
              NeuroVibeNet
            </motion.h2>
          ) : (
            <div className="w-20 h-10 rounded-lg flex items-center justify-center font-bold text-white">
              NV
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setExpanded((p) => !p)}
            className="p-1 rounded-md bg-indigo-600/40 hover:bg-indigo-500/50"
          >
            <FiMenu size={20} />
          </motion.button>
        </div>

        {/* menu items */}
        <nav className="flex flex-col gap-1 px-2 flex-1">
          {items.map((it) => {
            const active = location.pathname === it.key;
            return (
              <motion.button
                key={it.key}
                onClick={() => navigate(it.key)}
                whileHover={{ scale: 1.02 }}
                className={`relative flex items-center py-3 rounded-lg transition-all
                  ${expanded ? "px-4 justify-start gap-4" : "justify-center"}
                  ${active ? "bg-indigo-600" : "hover:bg-indigo-600/40"}`}
              >
                <span className={`text-xl ${active ? "text-white" : "text-indigo-100"}`}>
                  {it.icon}
                </span>

                {expanded && (
                  <span className={`text-base font-medium ${active ? "text-white" : "text-indigo-100"}`}>
                    {it.text}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* bottom HELP + SETTINGS always inside, icons when collapsed */}
        <div className="w-full mt-auto px-3 pb-4">
          <div className="flex flex-col gap-2">
            {/* Help */}
            <button
              onClick={() => alert("Help coming soon...")}
              className={`flex items-center py-3 rounded-lg hover:bg-indigo-600/40 transition-all
                ${expanded ? "px-4 gap-3 justify-start" : "justify-center"}`}
            >
              <FiHelpCircle size={20} />
              {expanded && <span className="text-sm font-medium">Help</span>}
            </button>

            {/* Settings */}
            <button
              onClick={() => navigate("/settings")}
              className={`flex items-center py-3 rounded-lg hover:bg-indigo-600/40 transition-all
                ${expanded ? "px-4 gap-3 justify-start" : "justify-center"}`}
            >
              <FiSettings size={20} />
              {expanded && <span className="text-sm font-medium">Settings</span>}
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
