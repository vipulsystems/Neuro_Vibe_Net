import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";

export default function AuthModal({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center
      bg-gradient-to-br from-indigo-900/20 via-purple-700/10 to-cyan-500/10
      backdrop-blur-md px-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, type: "spring" }}
        className="relative w-full max-w-lg p-10 rounded-3xl shadow-[0_0_40px_rgba(107,70,255,0.25)]
          bg-white/60 border border-indigo-400/30 backdrop-blur-2xl"
      >
        {/* Close button (optional) */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-indigo-600/20
              hover:bg-indigo-600/30 transition text-indigo-700"
          >
            <FiX size={20} />
          </button>
        )}

        {children}
      </motion.div>
    </div>
  );
}
