// src/pages/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAdminPredictions } from "../services/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#4f46e5", "#f97316", "#ef4444", "#22c55e", "#eab308"];

export default function AdminDashboard() {
  const [data, setData] = useState([]);
  const [severityStats, setSeverityStats] = useState([]);
  const [timeSeries, setTimeSeries] = useState([]);

  useEffect(() => {
    getAdminPredictions()
      .then((res) => res.json())
      .then((payload) => {
        const items = payload.items || [];
        setData(items);

        const severityCount = {};
        items.forEach((p) => {
          const key = p.final_label || "N/A";
          severityCount[key] = (severityCount[key] || 0) + 1;
        });

        setSeverityStats(
          Object.entries(severityCount).map(([name, value]) => ({
            name,
            value,
          }))
        );

        const byDate = {};
        items.forEach((p) => {
          const d = p.created_at?.slice(0, 10) || "Unknown";
          byDate[d] = (byDate[d] || 0) + 1;
        });

        setTimeSeries(
          Object.entries(byDate)
            .sort(([a], [b]) => (a > b ? 1 : -1))
            .map(([date, count]) => ({ date, count }))
        );
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <motion.div
      className="p-8 max-w-5xl mx-auto space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h1 className="text-3xl font-bold text-indigo-700 mb-4">
        Admin Analytics Dashboard
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        <StatCard title="Total Screenings" value={data.length} />
        <StatCard
          title="High Risk (approx)"
          value={
            data.filter((d) =>
              String(d.final_label || "").toLowerCase().includes("high")
            ).length
          }
        />
        <StatCard
          title="Critical / Emergency"
          value={
            data.filter((d) =>
              String(d.final_label || "")
                .toLowerCase()
                .includes("critical")
            ).length
          }
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow p-4 border">
          <h2 className="text-lg font-semibold mb-3">Severity Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={severityStats}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {severityStats.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 border">
          <h2 className="text-lg font-semibold mb-3">
            Screenings Over Time
          </h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={timeSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#4f46e5"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-white rounded-xl shadow p-4 border flex flex-col gap-2">
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-2xl font-bold text-indigo-700">{value}</p>
    </div>
  );
}
