import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrollTop from "../components/ScrollTop";
import { useSidebar } from "../context/SidebarContext";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";

export default function MainLayout({ children }) {
  const { expanded } = useSidebar();
  const sidebarWidth = expanded ? 250 : 80;
  const navbarHeight = 70;
  const location = useLocation();

  return (
    <div className="flex w-full h-screen bg-indigo-50">
      <Sidebar />

      <div
        className="flex flex-col flex-1 transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        <div style={{ height: navbarHeight }}>
          <Navbar style={{ width: `calc(100% - ${sidebarWidth}px)` }} />
        </div>

        <div
          className="flex flex-col flex-1 overflow-y-auto transition-all duration-300"
          style={{ marginTop: 0 }}
        >
          <div className="flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.36 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          <Footer />
        </div>
      </div>

      <ScrollTop />
    </div>
  );
}
