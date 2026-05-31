import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

export default function EmotionPieChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: ["#6366f1", "#fb923c", "#9ca3af", "#ef4444", "#10b981"],
      },
    ],
  };

  return (
    <Pie
      data={chartData}
      options={{
        plugins: {
          legend: { display: false },
          datalabels: {
            color: "#fff",
            formatter: (value) => ((value / total) * 100).toFixed(1) + "%",
            font: { weight: "700", size: 12 },
          },
        },
      }}
    />
  );
}
