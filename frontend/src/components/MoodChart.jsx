import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Line } from "react-chartjs-2";
import { useMemo } from "react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartDataLabels
);

export default function MoodChart({ data }) {
  const lastIndex = data.length - 1;

  const chartData = useMemo(() => ({
    labels: data.map((d) => d.date),
    datasets: [
      {
        label: "Mood Level",
        data: data.map((d) => d.value),

        fill: true,
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
          g.addColorStop(0, "rgba(124, 58, 237, 0.25)");
          g.addColorStop(1, "rgba(124, 58, 237, 0.03)");
          return g;
        },
        borderColor: "#000", // BLACK OUTLINE
        borderWidth: 3,
        tension: 0.4,

        // Hide marker on last point
        pointRadius: (ctx) =>
          ctx.dataIndex === lastIndex ? 0 : 5,
        pointBackgroundColor: "#000",
        pointBorderColor: "#fff",
        pointHoverRadius: 6,
      },
    ],
  }), [data]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      datalabels: {
        color: "#000",
        font: { weight: "bold" },
        align: "top",
        offset: 6,
      },
      tooltip: {
        backgroundColor: "#000",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 8,
      },
    },

    scales: {
      x: {
        ticks: {
          color: "#000",
          font: { weight: "bold", size: 11 },
        },
        grid: { color: "#ccc" },
      },
      y: {
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          color: "#000",
          font: { weight: "bold", size: 11 },
        },
        grid: { color: "#ccc" },
      },
    },
  };

  return (
    <div className="chart-container">
      <Line data={chartData} options={options} />
    </div>
  );
}
