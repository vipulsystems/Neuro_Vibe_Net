import React, { useState, useEffect, useMemo } from "react";
import "../styles/components/streak.css";

export default function StreakCalendar({ checkins = [] }) {
  const today = new Date();
  const [monthData, setMonthData] = useState([]);

  /* ------------------------------------
        GENERATE MONTHLY CHECK-IN DATA
  ------------------------------------- */
  useEffect(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const checkMap = {};
    checkins.forEach((c) => (checkMap[c.date] = c.done));

    const list = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = new Date(year, month, d).toISOString().slice(0, 10);
      list.push({
        date: dateStr,
        day: d,
        done: checkMap[dateStr] || false,
      });
    }

    setMonthData(list);
  }, [checkins]);

  /* ------------------------------------
             TOGGLE CHECKBOX
  ------------------------------------- */
  const toggleDay = (index) => {
    const updated = [...monthData];
    updated[index].done = !updated[index].done;
    setMonthData(updated);
  };

  /* ------------------------------------
           SORTED LAST 30 DAYS (Heatmap)
  ------------------------------------- */
  const streakData = useMemo(() => {
    return [...monthData].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [monthData]);

  /* ------------------------------------
        TOTAL CHECK-IN COUNT (NOT STREAK)
  ------------------------------------- */
  const totalCheckins = monthData.filter((d) => d.done).length;

  return (
    <div className="streak-calendar-wrapper">
      <div className="streak-header">
        <h3>Daily Check-In</h3>
        <p className="muted">Track consistency little progress daily.</p>
      </div>

      {/* MONTH TITLE */}
      <div className="month-title">
        {today.toLocaleString("default", { month: "long" })}{" "}
        {today.getFullYear()}
      </div>

      {/* MONTH VIEW CALENDAR */}
      <div className="calendar-grid">
        {monthData.map((item, i) => (
          <div key={i} className="calendar-day">
            <div className={`date-circle ${item.done ? "done" : ""}`}>
              {item.day}
            </div>

            <input
              type="checkbox"
              checked={item.done}
              onChange={() => toggleDay(i)}
              className="day-checkbox"
            />
          </div>
        ))}
      </div>

      {/* HEATMAP OF LAST 30 DAYS */}
      <div className="streak-grid">
        {streakData.slice(-30).map((d, i) => (
          <div
            key={i}
            className={`streak-dot ${d.done ? "done" : "missed"}`}
            title={`${d.date} — ${d.done ? "Completed" : "Missed"}`}
          ></div>
        ))}
      </div>

      {/* FOOTER — TOTAL CHECKED BOXES */}
      <div className="streak-footer">
        🔥 <strong>{totalCheckins}</strong> check-ins this month — great work!
      </div>
    </div>
  );
}
