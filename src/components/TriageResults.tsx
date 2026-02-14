import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Building2,
  Brain,
  TrendingUp,
  Loader2,
  Shield,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { TriageResult } from "@/types/triage";

interface TriageResultsProps {
  result: TriageResult | null;
  isLoading: boolean;
}

const riskConfig = {
  LOW: {
    icon: CheckCircle2,
    label: "Low Risk",
    className: "risk-badge-low",
    border: "border-risk-low/20",
    bg: "bg-risk-low-bg",
    progressColor: "bg-risk-low",
  },
  MEDIUM: {
    icon: AlertCircle,
    label: "Medium Risk",
    className: "risk-badge-medium",
    border: "border-risk-medium/20",
    bg: "bg-risk-medium-bg",
    progressColor: "bg-risk-medium",
  },
  HIGH: {
    icon: AlertTriangle,
    label: "High Risk",
    className: "risk-badge-high",
    border: "border-risk-high/20",
    bg: "bg-risk-high-bg",
    progressColor: "bg-risk-high",
  },
};

const impactColors = {
  HIGH: "text-risk-high bg-risk-high-bg",
  MEDIUM: "text-risk-medium bg-risk-medium-bg",
  LOW: "text-risk-low bg-risk-low-bg",
};

const TriageResults = ({ result, isLoading }: TriageResultsProps) => {
  if (isLoading) {
    return (
      <div className="elevated-card flex flex-col items-center justify-center p-12">
        <div className="relative mb-4">
          <div className="h-16 w-16 rounded-full border-4 border-muted" />
          <Loader2 className="absolute inset-0 m-auto h-10 w-10 animate-spin text-primary" />
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground">
          Analyzing Patient Data
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          AI is evaluating symptoms, vitals and risk factors...
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="elevated-card flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <Shield className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground">
          Triage Results
        </h3>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Fill in patient information and run the AI assessment to see results
          here.
        </p>
      </div>
    );
  }

  const config = riskConfig[result.riskLevel];
  const RiskIcon = config.icon;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="results"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-4"
      >
        {/* Risk Level Card */}
        <div className={`elevated-card overflow-hidden border-2 ${config.border}`}>
          <div className={`${config.bg} p-6`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.className}`}
                >
                  <RiskIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Risk Classification
                  </p>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    {config.label}
                  </h3>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {result.confidenceScore}%
                </p>
              </div>
            </div>
            <div className="mt-4">
              <Progress
                value={result.confidenceScore}
                className="h-2 bg-background/50"
              />
            </div>
          </div>
        </div>

        {/* Department */}
        <div className="elevated-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Recommended Department
              </p>
              <p className="font-display text-lg font-semibold text-foreground">
                {result.recommendedDepartment}
              </p>
            </div>
          </div>
        </div>

        {/* Contributing Factors */}
        <div className="elevated-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h4 className="font-display text-sm font-semibold text-foreground">
              Contributing Factors
            </h4>
          </div>
          <div className="space-y-3">
            {result.contributingFactors.map((factor, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-3 rounded-lg bg-muted/50 p-3"
              >
                <span
                  className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${impactColors[factor.impact]}`}
                >
                  {factor.impact}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {factor.factor}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {factor.explanation}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Reasoning */}
        <div className="elevated-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Brain className="h-4 w-4 text-accent" />
            <h4 className="font-display text-sm font-semibold text-foreground">
              Clinical Reasoning
            </h4>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {result.reasoning}
          </p>
          {result.urgencyNote && (
            <div className="mt-3 rounded-lg bg-risk-high-bg p-3">
              <p className="text-sm font-medium text-risk-high">
                ⚠ {result.urgencyNote}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TriageResults;
