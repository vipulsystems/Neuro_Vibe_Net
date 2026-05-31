import React from "react";
import { useNavigate } from "react-router-dom";
import { BrainCircuit, Mic, ShieldCheck, HeartPulse } from "lucide-react";
import { motion } from "framer-motion";
import Footer from "../components/Footer";
import "../styles/pages/home.css";

/* Inline SVG Logo (neural nodes + circuit, energetic purple tech) */
function NeuralLogo({ className = "" }) {
  return (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="NeuroVibeNet logo">
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0" stopColor="#9b6bff" />
          <stop offset="1" stopColor="#4cc6ff" />
        </linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="120" height="120" rx="18" fill="url(#g1)" opacity="0.06" />
      {/* central node */}
      <g filter="url(#glow)">
        <circle cx="60" cy="60" r="12" fill="url(#g1)" />
      </g>

      {/* connecting lines and nodes */}
      <g stroke="#9b6bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="#fff">
        <line x1="60" y1="60" x2="36" y2="36" opacity="0.65" />
        <line x1="60" y1="60" x2="88" y2="42" opacity="0.65" />
        <line x1="60" y1="60" x2="42" y2="86" opacity="0.65" />
        <line x1="60" y1="60" x2="92" y2="86" opacity="0.65" />

        <circle cx="36" cy="36" r="5.4" fill="#fff" stroke="url(#g1)" strokeWidth="2" />
        <circle cx="88" cy="42" r="5.4" fill="#fff" stroke="url(#g1)" strokeWidth="2" />
        <circle cx="42" cy="86" r="5.4" fill="#fff" stroke="url(#g1)" strokeWidth="2" />
        <circle cx="92" cy="86" r="5.4" fill="#fff" stroke="url(#g1)" strokeWidth="2" />
      </g>
    </svg>
  );
}

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <BrainCircuit size={44} />,
      title: "Cognitive Pattern Analysis",
      desc: "Subtle thought & behavior mapping using temporal neural models.",
    },
    {
      icon: <Mic size={44} />,
      title: "Speech & Tone Evaluation",
      desc: "Acoustic biomarkers tracked over time — robust and privacy-first.",
    },
    {
      icon: <HeartPulse size={44} />,
      title: "Early Risk Flagging",
      desc: "Timely alerts for anxiety, burnout and depressive trends.",
    },
    {
      icon: <ShieldCheck size={44} />,
      title: "Encrypted & Clinical",
      desc: "Clinical-grade measurements, encrypted at rest and in transit.",
    },
  ];

  const testimonials = [
    { name: "S. Patel", text: "The assessment helped me act early — an empowering experience." },
    { name: "A. Johnson", text: "Clinically grounded and simple to use — highly recommended." },
    { name: "M. R.", text: "A considerate companion between therapy sessions." },
  ];

  const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: i => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.48, ease: "easeOut" } }),
  };

  return (
    <div className="nvn-page">
      {/* HERO */}
<header className="nvn-hero">
  <div className="nvn-hero-inner">
    <motion.div
      initial={{ scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="nvn-logo-wrap hero-logo-up"
    >
      <NeuralLogo className="nvn-logo big-logo" />
    </motion.div>

    <motion.h1
      className="nvn-title big-title"
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.08 }}
    >
      NeuroVibeNet
    </motion.h1>

    <motion.p
      className="nvn-tagline big-tagline"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.18 }}
    >
      Compassionate AI for early emotional health detection
    </motion.p>

    <motion.p
      className="nvn-sub big-sub"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.28 }}
    >
      Evidence-driven screening that respects privacy — actionable, humane, and clinically minded.
    </motion.p>

    {/* UPDATED BUTTONS ROW */}
    <div className="nvn-hero-ctas closer-btns">
      <motion.button
        className="nvn-btn nvn-btn-contact"
        whileHover={{ scale: 1.04 }}
        onClick={() => navigate("/register")}
      >
        Get in Touch
      </motion.button>

      <motion.button
        className="nvn-btn nvn-btn-assess"
        whileHover={{ scale: 1.04 }}
        onClick={() => navigate("/login")}
      >
        Login
      </motion.button>
    </div>
  </div>

  <div className="nvn-hero-wave" aria-hidden />
</header>


      {/* FEATURES — 4 inline on wide screens */}
      <section className="nvn-features">
        <h2 className="section-heading">How NeuroVibeNet Helps</h2>

        <div className="features-grid">
          {features.map((f, i) => (
            <motion.article
              key={i}
              className="feature-tile"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
            >
              <div className="tile-ribbon" />
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="nvn-testimonials">
        <h2 className="section-heading">Patient Stories</h2>

        <div className="testi-scroll" role="list">
          {testimonials.map((t, i) => (
            <motion.blockquote key={i} className="testi-card" whileHover={{ y: -6 }}>
              <div className="testi-avatar">{t.name.split(" ").map(n => n[0]).slice(0,2).join("")}</div>
              <p className="testi-text">“{t.text}”</p>
              <div className="testi-author">— {t.name}</div>
            </motion.blockquote>
          ))}
        </div>
      </section>

      {/* CLINICAL CTA */}
      <section className="nvn-clinical-cta">
        <div className="cta-inner">
          <motion.h3 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="cta-title">Validated screening. Human-centered care.</motion.h3>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="cta-sub">NeuroVibeNet complements clinical workflows — gentle, accurate and actionable.</motion.p>

          <div className="cta-actions">
            <motion.button className="nvn-btn nvn-btn-assess" whileHover={{ scale: 1.03 }} onClick={() => navigate("/record")}>Begin Assessment</motion.button>
            <motion.button className="nvn-btn nvn-btn-outline" whileHover={{ scale: 1.03 }} onClick={() => navigate("/register")}>Create Account</motion.button>
          </div>
        </div>
      </section>

      <Footer></Footer>

    </div>
  );
}
