import { useEffect, useState } from "react";
import { FaChevronUp } from "react-icons/fa";
import { motion } from "framer-motion";

export default function ScrollTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  if (!visible) return null;
  return (
    <motion.button
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      onClick={goTop}
      className="fixed right-6 bottom-6 z-60 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-500 text-white shadow-2xl grid place-items-center hover:scale-105"
      aria-label="scroll to top"
    >
      <FaChevronUp />
    </motion.button>
  );
}
