import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import MoodChart from "../components/MoodChart";
import EmotionPieChart from "../components/EmotionPieChart";
import StreakCalendar from "../components/StreakCalendar";
import Recommendations from "../components/Recommendations";
import JournalCard from "../components/JournalCard";
import "../styles/pages/dashboard.css";
import { FaClipboardList, FaMicrophone, FaVideo, FaFire } from "react-icons/fa";

const QUOTES = [
  {
    text: "Healing begins when you allow yourself to feel.",
    author: "Brene Brown",
  },
  { text: "Small steps every day lead to big change.", author: "James Clear" },
  { text: "Your mind is your home — take care of it.", author: "Unknown" },
  {
    text: "Even the darkest night will end and the sun will rise.",
    author: "Victor Hugo",
  },
  { text: "You matter more than you think.", author: "Unknown" },
];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [range, setRange] = useState("7d");

useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) return;

  const parsedUser = JSON.parse(storedUser);

  setUser({
    ...parsedUser,
    completed_surveys: 5,
    audio_sessions: 3,
    video_sessions: 2,
    last_prediction: "Neutral",
    achievements: [
      "✅ First Assessment",
      "✅ 3-Day Streak",
      "✅ Voice Test Completed",
    ],
    mood_history: generateMockMoodHistory(30),
    emotion_mix: generateMockEmotionMix(),
    checkins: generateMockCheckins(30),
  });
}, []);

  /* ------------------------------------ */
  /* Rotating Quotes */
  /* ------------------------------------ */
  useEffect(() => {
    const i = setInterval(
      () => setQuoteIndex((q) => (q + 1) % QUOTES.length),
      5000
    );
    return () => clearInterval(i);
  }, []);

  /* ------------------------------------ */
  /* Slice mood history by range */
  /* ------------------------------------ */
  const moodData = useMemo(() => {
    if (!user?.mood_history) return [];
    return range === "7d"
      ? user.mood_history.slice(-7)
      : user.mood_history.slice(-30);
  }, [user, range]);

  if (!user) return <p className="loading-text">Loading dashboard...</p>;

  return (
    <motion.div
      className="dashboard-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* ------------------------------------ */}
      {/* HEADER */}
      {/* ------------------------------------ */}
      <div className="header-section">
        <h1 className="title">
          Welcome back, <span className="highlight">{user.name}</span>
        </h1>
        <p className="subtitle">Your wellbeing journey continues today.</p>

        <motion.div
          className="animated-quote"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={quoteIndex}
        >
          <div className="quote-text">“{QUOTES[quoteIndex].text}”</div>
          <div className="quote-author">— {QUOTES[quoteIndex].author}</div>

          <div className="quote-decor"></div>
        </motion.div>
      </div>

      {/* ------------------------------------ */}
      {/* KPI ROW */}
      {/* ------------------------------------ */}
      <motion.div className="kpi-row-4">
        <KPI
          icon={<FaClipboardList />}
          label="Surveys"
          value={user.completed_surveys}
        />
        <KPI
          icon={<FaMicrophone />}
          label="Voice Tests"
          value={user.audio_sessions}
        />
        <KPI
          icon={<FaVideo />}
          label="Video Tests"
          value={user.video_sessions}
        />
        <KPI
          icon={<FaFire />}
          label="Streak"
          value={`${user.checkins.filter((c) => c.done).length} days`}
        />
      </motion.div>

      {/* ------------------------------------ */}
      {/* RECOMMENDATION – STREAK – JOURNAL */}
      {/* ------------------------------------ */}
      {/* MID SECTION CARDS */}
      <div className="mid-section">
        {/* RECOMMENDATIONS */}
        <div className="panel mid-card">
          <h3 className="mid-title">Personal Recommendations</h3>
          <Recommendations user={user} />
        </div>

        {/* STREAK TRACKER */}
        <div className="panel mid-card">
          {/* <h3 className="mid-title">Daily Check-in Streak</h3> */}
          <StreakCalendar checkins={user.checkins} />
        </div>

        {/* JOURNAL */}
        <div className="panel mid-card">
          <h3 className="mid-title">Daily Journal</h3>
          <JournalCard />
        </div>
      </div>

      {/* ------------------------------------ */}
      {/* TWO MAIN CHARTS SIDE BY SIDE */}
      {/* ------------------------------------ */}
      <div className="charts-section">
        {/* Mood Chart */}
        <div className="chart-box">
          <div className="chart-header">
            <h3>Mood Progress</h3>
            <div className="range-selector">
              <button
                className={range === "7d" ? "active" : ""}
                onClick={() => setRange("7d")}
              >
                7d
              </button>
              <button
                className={range === "30d" ? "active" : ""}
                onClick={() => setRange("30d")}
              >
                30d
              </button>
            </div>
          </div>
          <div className="chart-container">
            <MoodChart key={range} data={moodData} />
          </div>
        </div>

        {/* Emotion Pie Chart */}
        <div className="chart-box">
          <div className="chart-header">
            <h3>Emotion Balance</h3>
            <p className="subtitle">Your emotional distribution</p>
          </div>
          <div className="chart-container">
            <EmotionPieChart data={user.emotion_mix} />
          </div>
        </div>
      </div>

      {/* ------------------------------------ */}
      {/* RESTORED BOTTOM GRID */}
      {/* ------------------------------------ */}
      <div className="bottom-grid">
        <div className="panel">
          <h4>Progress Overview</h4>
          <p className="muted">Your activity summary</p>
          <div className="stat-list">
            <div className="stat-item">
              <b>{user.completed_surveys}</b> Surveys
            </div>
            <div className="stat-item">
              <b>{user.audio_sessions}</b> Voice Sessions
            </div>
            <div className="stat-item">
              <b>{user.video_sessions}</b> Video Tests
            </div>
          </div>
        </div>

        <div className="panel">
          <h4>Emotional Snapshot</h4>
          <p className="muted">Latest Prediction</p>
          <div className="{`badge ${user.last_prediction.toLowerCase()}`} h-8 pl-4 py-0.5 text-white text-xl rounded-full w-24 bg-green-500">
            {user.last_prediction}
          </div>
        </div>

        <div className="panel">
          <h4>Achievements</h4>
          <ul className="achievements">
            {user.achievements.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h4>Quick Actions</h4>
          <div className="actions">
            <button
              className="btn-outline"
              onClick={() => (window.location.href = "/survey")}
            >
              Start Survey
            </button>
            <button
              className="btn"
              onClick={() => (window.location.href = "/record")}
            >
              Record Test
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MotionFade({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------ */
/* KPI Component */
/* ------------------------------------ */
function KPI({ icon, value, label }) {
  return (
    <motion.div
      className="kpi-card-4"
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 220 }}
    >
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-value-4">{value}</div>
      <div className="kpi-label-4">{label}</div>
    </motion.div>
  );
}

/* ------------------------------------ */
/* MOCK DATA GENERATORS */
/* ------------------------------------ */
function generateMockMoodHistory(days = 30) {
  const labels = ["Very Low", "Low", "Neutral", "Good", "Great"];
  return Array.from({ length: days }).map((_, i) => {
    const value = Math.floor(Math.random() * 5) + 1;
    return {
      date: new Date(Date.now() - (days - i - 1) * 86400000)
        .toISOString()
        .slice(0, 10),
      value,
      label: labels[value - 1],
    };
  });
}

function generateMockEmotionMix() {
  return [
    { label: "Happy", value: Math.random() * 30 + 10 },
    { label: "Sad", value: Math.random() * 20 + 5 },
    { label: "Neutral", value: Math.random() * 30 + 15 },
    { label: "Angry", value: Math.random() * 15 + 3 },
    { label: "Surprised", value: Math.random() * 15 + 3 },
  ];
}

function generateMockCheckins(days = 30) {
  return Array.from({ length: days }).map((_, i) => ({
    date: new Date(Date.now() - (days - i - 1) * 86400000)
      .toISOString()
      .slice(0, 10),
    done: Math.random() > 0.3,
  }));
}
