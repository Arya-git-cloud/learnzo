import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const VARK_COLORS: Record<string, string> = {
  V: "#6366f1",
  A: "#22c55e",
  R: "#f59e0b",
  K: "#ec4899",
};

type VarkDistribution = {
  V: number;
  A: number;
  R: number;
  K: number;
};

type Props = {
  distribution: VarkDistribution;
  title?: string;
};

const LABELS: Record<string, string> = {
  V: "Visual",
  A: "Auditory",
  R: "Reading/Writing",
  K: "Kinesthetic",
};

export default function VarkDistributionChart({ distribution, title = "VARK Learning Style Distribution" }: Props) {
  const data = Object.entries(distribution)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({
      name: LABELS[k] || k,
      value: v,
      color: VARK_COLORS[k] || "#94a3b8",
    }));

  if (data.length === 0) {
    return (
      <div className="engagement-chart-container">
        <h3 className="engagement-chart-title">{title}</h3>
        <p className="dashboard-greeting" style={{ marginTop: "0.5rem" }}>No VARK data yet. Students must complete the assessment.</p>
      </div>
    );
  }

  return (
    <div className="engagement-chart-container">
      <h3 className="engagement-chart-title">{title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value, percent }) => `${name}: ${value} (${((percent ?? 0) * 100).toFixed(0)}%)`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
