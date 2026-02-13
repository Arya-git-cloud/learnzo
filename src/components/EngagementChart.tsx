import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

type EngagementData = {
  name: string;
  value: number;
  color: string;
};

type Props = {
  data: EngagementData[];
  title: string;
};

export default function EngagementChart({ data, title }: Props) {
  return (
    <div className="engagement-chart-container">
      <h3 className="engagement-chart-title">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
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

export function EngagementBreakdownChart({ scores }: { scores: { session_duration_score: number; interaction_frequency_score: number; completion_score: number; feedback_score: number } }) {
  const data = [
    { name: "Duration", value: scores.session_duration_score, color: "#1a5f7a" },
    { name: "Frequency", value: scores.interaction_frequency_score, color: "#2d7a99" },
    { name: "Completion", value: scores.completion_score, color: "#4a7c8c" },
    { name: "Feedback", value: scores.feedback_score, color: "#6b9bb8" },
  ];
  return (
    <div className="engagement-chart-container">
      <h3 className="engagement-chart-title">Engagement Breakdown</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value.toFixed(0)}%`}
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
