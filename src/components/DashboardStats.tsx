import { motion } from "framer-motion";
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Building2,
  Clock,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { PatientData, TriageResult } from "@/types/triage";

interface DashboardStatsProps {
  history: Array<{
    patient: PatientData;
    result: TriageResult;
    timestamp: Date;
  }>;
}

const RISK_COLORS = {
  LOW: "hsl(152, 60%, 42%)",
  MEDIUM: "hsl(38, 92%, 50%)",
  HIGH: "hsl(0, 72%, 51%)",
};

const DashboardStats = ({ history }: DashboardStatsProps) => {
  const riskCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  const deptCounts: Record<string, number> = {};

  history.forEach(({ result }) => {
    riskCounts[result.riskLevel]++;
    deptCounts[result.recommendedDepartment] =
      (deptCounts[result.recommendedDepartment] || 0) + 1;
  });

  const pieData = [
    { name: "Low", value: riskCounts.LOW },
    { name: "Medium", value: riskCounts.MEDIUM },
    { name: "High", value: riskCounts.HIGH },
  ].filter((d) => d.value > 0);

  const barData = Object.entries(deptCounts)
    .map(([name, count]) => ({ name: name.length > 12 ? name.slice(0, 12) + "…" : name, count, fullName: name }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const statCards = [
    {
      label: "Total Assessed",
      value: history.length,
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      label: "High Risk",
      value: riskCounts.HIGH,
      icon: AlertTriangle,
      color: "bg-risk-high-bg text-risk-high",
    },
    {
      label: "Medium Risk",
      value: riskCounts.MEDIUM,
      icon: AlertCircle,
      color: "bg-risk-medium-bg text-risk-medium",
    },
    {
      label: "Low Risk",
      value: riskCounts.LOW,
      icon: CheckCircle2,
      color: "bg-risk-low-bg text-risk-low",
    },
  ];

  if (history.length === 0) {
    return (
      <div className="elevated-card flex flex-col items-center justify-center p-16 text-center">
        <Clock className="mb-4 h-12 w-12 text-muted-foreground/40" />
        <h3 className="font-display text-xl font-semibold text-foreground">
          No Assessments Yet
        </h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Run patient triage assessments to see analytics and insights here.
          Switch to the Patient Triage tab to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="elevated-card p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="elevated-card p-6">
          <h3 className="mb-4 font-display text-base font-semibold text-foreground">
            Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      RISK_COLORS[
                        entry.name.toUpperCase() as keyof typeof RISK_COLORS
                      ]
                    }
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="elevated-card p-6">
          <h3 className="mb-4 font-display text-base font-semibold text-foreground">
            Department Referrals
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                dataKey="name"
                type="category"
                width={90}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value: number, _name: string, props: any) => [
                  value,
                  props.payload.fullName,
                ]}
              />
              <Bar dataKey="count" fill="hsl(210, 65%, 28%)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent History */}
      <div className="elevated-card p-6">
        <h3 className="mb-4 font-display text-base font-semibold text-foreground">
          Recent Assessments
        </h3>
        <div className="space-y-2">
          {history.slice(0, 10).map((item, i) => {
            const riskClass =
              item.result.riskLevel === "HIGH"
                ? "risk-badge-high"
                : item.result.riskLevel === "MEDIUM"
                ? "risk-badge-medium"
                : "risk-badge-low";
            return (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg bg-muted/40 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-bold ${riskClass}`}
                  >
                    {item.result.riskLevel}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.patient.gender}, {item.patient.age}y
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.patient.symptoms.slice(0, 40)}
                      {item.patient.symptoms.length > 40 ? "…" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {item.result.recommendedDepartment}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
