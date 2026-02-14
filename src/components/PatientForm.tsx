import { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Heart,
  Thermometer,
  Activity,
  FileUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PatientData } from "@/types/triage";

interface PatientFormProps {
  onSubmit: (data: PatientData, documentText?: string) => void;
  isLoading: boolean;
}

const SYMPTOM_SUGGESTIONS = [
  "Chest pain",
  "Shortness of breath",
  "Headache",
  "Fever",
  "Dizziness",
  "Nausea",
  "Fatigue",
  "Abdominal pain",
  "Cough",
  "Back pain",
  "Joint pain",
  "Confusion",
  "Palpitations",
  "Numbness",
  "Vision changes",
];

const PatientForm = ({ onSubmit, isLoading }: PatientFormProps) => {
  const [formData, setFormData] = useState<PatientData>({
    age: 0,
    gender: "",
    symptoms: "",
    bloodPressure: "",
    heartRate: "",
    temperature: "",
    preExistingConditions: "",
  });
  const [documentText, setDocumentText] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) => {
      const next = prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom];
      setFormData((f) => ({
        ...f,
        symptoms: [...next, f.symptoms.split(",").filter(s => s.trim() && !SYMPTOM_SUGGESTIONS.includes(s.trim()))].filter(Boolean).join(", "),
      }));
      return next;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setDocumentText(text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData, documentText || undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="elevated-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <User className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Patient Information
            </h2>
            <p className="text-sm text-muted-foreground">
              Enter demographics and vital signs
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              placeholder="e.g. 45"
              min={0}
              max={150}
              required
              value={formData.age || ""}
              onChange={(e) =>
                setFormData({ ...formData, age: Number(e.target.value) })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              required
              value={formData.gender}
              onValueChange={(v) => setFormData({ ...formData, gender: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bp" className="flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-destructive" />
              Blood Pressure
            </Label>
            <Input
              id="bp"
              placeholder="e.g. 120/80"
              value={formData.bloodPressure}
              onChange={(e) =>
                setFormData({ ...formData, bloodPressure: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hr" className="flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-risk-medium" />
              Heart Rate (bpm)
            </Label>
            <Input
              id="hr"
              type="number"
              placeholder="e.g. 72"
              value={formData.heartRate}
              onChange={(e) =>
                setFormData({ ...formData, heartRate: e.target.value })
              }
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="temp" className="flex items-center gap-1.5">
              <Thermometer className="h-3.5 w-3.5 text-risk-high" />
              Temperature (°F)
            </Label>
            <Input
              id="temp"
              type="number"
              step="0.1"
              placeholder="e.g. 98.6"
              value={formData.temperature}
              onChange={(e) =>
                setFormData({ ...formData, temperature: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Symptoms */}
      <div className="elevated-card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
            <AlertCircle className="h-4.5 w-4.5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Symptoms & History
            </h2>
            <p className="text-sm text-muted-foreground">
              Select common symptoms or describe freely
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {SYMPTOM_SUGGESTIONS.map((symptom) => (
            <button
              key={symptom}
              type="button"
              onClick={() => toggleSymptom(symptom)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                selectedSymptoms.includes(symptom)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted text-muted-foreground hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {symptom}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="symptoms">Additional Symptoms</Label>
            <Textarea
              id="symptoms"
              placeholder="Describe any other symptoms..."
              rows={2}
              value={formData.symptoms}
              onChange={(e) =>
                setFormData({ ...formData, symptoms: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="conditions">Pre-existing Conditions</Label>
            <Textarea
              id="conditions"
              placeholder="e.g. Diabetes, Hypertension, Asthma..."
              rows={2}
              value={formData.preExistingConditions}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  preExistingConditions: e.target.value,
                })
              }
            />
          </div>
        </div>
      </div>

      {/* Document Upload */}
      <div className="elevated-card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
            <FileUp className="h-4.5 w-4.5 text-secondary-foreground" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Health Document
            </h2>
            <p className="text-sm text-muted-foreground">
              Upload EHR/EMR document (optional)
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-border p-8 transition-colors hover:border-primary/30 hover:bg-muted/50">
          <FileUp className="mb-2 h-8 w-8 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            {documentText ? "Document loaded ✓" : "Click to upload"}
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            .txt, .csv, .json supported
          </span>
          <input
            type="file"
            accept=".txt,.csv,.json"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      <Button
        type="submit"
        disabled={isLoading || !formData.age || !formData.gender}
        className="w-full py-6 text-base font-semibold"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Analyzing Patient Data...
          </>
        ) : (
          <>
            <Activity className="mr-2 h-5 w-5" />
            Run AI Triage Assessment
          </>
        )}
      </Button>
    </form>
  );
};

export default PatientForm;
