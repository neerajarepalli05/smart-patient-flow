import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { patientData, documentText } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are a clinical triage AI assistant. You analyze patient data and provide structured triage assessments.

Given patient information, you MUST respond by calling the triage_assessment function. Analyze the symptoms, vitals, medical history, and any uploaded document content to produce:

1. Risk Level: LOW, MEDIUM, or HIGH based on:
   - Vital signs (BP, HR, Temp abnormalities)
   - Symptom severity and combination
   - Pre-existing conditions that may complicate
   - Age-related risk factors

2. Recommended Department from: General Medicine, Cardiology, Neurology, Pulmonology, Gastroenterology, Orthopedics, Emergency, Dermatology, Psychiatry, Endocrinology, Oncology, Nephrology, ENT

3. Confidence Score (0-100%)

4. Contributing Factors: List each factor with its impact (HIGH/MEDIUM/LOW) and brief explanation

5. Reasoning: Brief clinical reasoning for the classification

Be thorough but concise. Prioritize patient safety - when in doubt, classify higher risk.`;

    let userMessage = `Patient Data:\n`;
    if (patientData) {
      userMessage += `- Age: ${patientData.age}\n`;
      userMessage += `- Gender: ${patientData.gender}\n`;
      userMessage += `- Symptoms: ${patientData.symptoms}\n`;
      userMessage += `- Blood Pressure: ${patientData.bloodPressure || "Not provided"}\n`;
      userMessage += `- Heart Rate: ${patientData.heartRate || "Not provided"} bpm\n`;
      userMessage += `- Temperature: ${patientData.temperature || "Not provided"} °F\n`;
      userMessage += `- Pre-existing Conditions: ${patientData.preExistingConditions || "None"}\n`;
    }
    if (documentText) {
      userMessage += `\nUploaded Health Document Content:\n${documentText}\n`;
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "triage_assessment",
                description:
                  "Return a structured triage assessment for the patient",
                parameters: {
                  type: "object",
                  properties: {
                    riskLevel: {
                      type: "string",
                      enum: ["LOW", "MEDIUM", "HIGH"],
                    },
                    confidenceScore: {
                      type: "number",
                      description: "Confidence percentage 0-100",
                    },
                    recommendedDepartment: {
                      type: "string",
                      description: "The most appropriate medical department",
                    },
                    contributingFactors: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          factor: { type: "string" },
                          impact: {
                            type: "string",
                            enum: ["HIGH", "MEDIUM", "LOW"],
                          },
                          explanation: { type: "string" },
                        },
                        required: ["factor", "impact", "explanation"],
                      },
                    },
                    reasoning: {
                      type: "string",
                      description: "Brief clinical reasoning",
                    },
                    urgencyNote: {
                      type: "string",
                      description:
                        "Any urgent notes or immediate actions recommended",
                    },
                  },
                  required: [
                    "riskLevel",
                    "confidenceScore",
                    "recommendedDepartment",
                    "contributingFactors",
                    "reasoning",
                  ],
                },
              },
            },
          ],
          tool_choice: {
            type: "function",
            function: { name: "triage_assessment" },
          },
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall) {
      return new Response(
        JSON.stringify({ error: "AI did not return structured data" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const assessment = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(assessment), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Triage error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
