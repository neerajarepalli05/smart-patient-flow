import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, FileText, BarChart3 } from "lucide-react";
import PatientForm from "@/components/PatientForm";
import TriageResults from "@/components/TriageResults";
import DashboardStats from "@/components/DashboardStats";
import HeroHeader from "@/components/HeroHeader";
import type { PatientData, TriageResult } from "@/types/triage";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [result, setResult] = useState<TriageResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<
    Array<{ patient: PatientData; result: TriageResult; timestamp: Date }>
  >([]);
  const [activeTab, setActiveTab] = useState<"triage" | "dashboard">("triage");
  const { toast } = useToast();

  const handleSubmit = async (patientData: PatientData, documentText?: string) => {
    setIsLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("triage", {
        body: { patientData, documentText },
      });

      if (error) throw error;

      if (data.error) {
        toast({
          title: "Triage Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      setResult(data as TriageResult);
      setHistory((prev) => [
        { patient: patientData, result: data as TriageResult, timestamp: new Date() },
        ...prev,
      ]);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to analyze patient data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: "triage" as const, label: "Patient Triage", icon: Activity },
    { id: "dashboard" as const, label: "Dashboard", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeroHeader />

      {/* Tab Navigation */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === "triage" ? (
          <div className="grid gap-8 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <PatientForm onSubmit={handleSubmit} isLoading={isLoading} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <TriageResults result={result} isLoading={isLoading} />
            </motion.div>
          </div>
        ) : (
          <DashboardStats history={history} />
        )}
      </main>
    </div>
  );
};

export default Index;
