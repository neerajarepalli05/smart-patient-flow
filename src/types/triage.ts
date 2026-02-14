export interface PatientData {
  age: number;
  gender: string;
  symptoms: string;
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  preExistingConditions: string;
}

export interface ContributingFactor {
  factor: string;
  impact: "HIGH" | "MEDIUM" | "LOW";
  explanation: string;
}

export interface TriageResult {
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  confidenceScore: number;
  recommendedDepartment: string;
  contributingFactors: ContributingFactor[];
  reasoning: string;
  urgencyNote?: string;
}
