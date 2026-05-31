import { motion } from "framer-motion";
import { FiHeart, FiShield, FiHelpCircle, FiGlobe } from "react-icons/fi";
import { FaWhatsapp, FaInstagram, FaFacebook, FaTwitter } from "react-icons/fa";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full bg-gradient-to-br from-[#ece7ff] to-[#e4f1ff] border-t border-[#d6d2ff] py-14 px-8 text-gray-700"
    >
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-16 text-center md:text-left">

        {/* Brand */}
        <div>
          <h3 className="text-2xl font-extrabold bg-gradient-to-r from-[#563bff] to-[#8c6aff] bg-clip-text text-transparent">
            NeuroVibeNet 🧠
          </h3>
          <p className="text-base text-gray-500 mt-2 leading-relaxed">
            Nurturing your emotional and mental wellbeing with compassion & science.
          </p>

          {/* Social Icons */}
          <div className="flex justify-center md:justify-start gap-5 mt-5 text-2xl">
            {[ 
              { icon: <FaWhatsapp />, color: "text-green-500" },
              { icon: <FaInstagram />, color: "text-pink-500" },
              { icon: <FaFacebook />, color: "text-blue-600" },
              { icon: <FaTwitter />, color: "text-sky-500" }
            ].map((s, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.2, y: -2 }}
                transition={{ duration: 0.2 }}
                className={`${s.color} cursor-pointer`}
              >
                {s.icon}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Resources */}
        <div>
          <h4 className="font-semibold text-xl text-indigo-700 mb-4">Resources</h4>
          <ul className="space-y-2 text-md">
            {[
              "Mental Wellness Guide",
              "Emergency Help",
              "FAQ",
              "Talk to Therapist"
            ].map((item, i) => (
              <motion.li
                key={i}
                whileHover={{ x: 8 }}
                transition={{ duration: 0.2 }}
                className="hover:text-indigo-600 cursor-pointer"
              >
                {item}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-semibold text-xl text-indigo-700 mb-4">Support</h4>
          <ul className="space-y-3 text-md">
            {[
              { icon: <FiHelpCircle />, label: "Help Center" },
              { icon: <FiShield />, label: "Privacy & Ethics" },
              { icon: <FiGlobe />, label: "Language" }
            ].map((item, i) => (
              <motion.li
                key={i}
                whileHover={{ x: 8 }}
                transition={{ duration: 0.2 }}
                className="hover:text-indigo-600 cursor-pointer flex items-center gap-2 justify-center md:justify-start"
              >
                {item.icon} {item.label}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Wellness */}
        <div>
          <h4 className="font-semibold text-xl text-indigo-700 mb-4">Wellness Path</h4>
          <ul className="space-y-2 text-md">
            {[
              "Daily Mood Tracker",
              "AI Emotional Support",
              "Healing Activities",
              "Meditation & Breathing"
            ].map((item, i) => (
              <motion.li
                key={i}
                whileHover={{ x: 8 }}
                transition={{ duration: 0.2 }}
                className="hover:text-indigo-600 cursor-pointer"
              >
                {item}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Strip */}
      <div className="max-w-6xl mx-auto border-t border-[#cfc8ff] mt-8 pt-5 text-center text-base text-gray-600">
        © {new Date().getFullYear()} <span className="font-semibold">NeuroVibeNet</span> — Made with
        <FiHeart className="inline text-pink-500 mx-1" /> for global mental wellbeing 💙
      </div>
    </motion.footer>
  );
}
