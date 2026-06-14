/** OpenAI-backed medical chat with rule-engine grounding (MedInsight Studio). */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { diseaseKnowledge } from "./medical-knowledge.mjs";

const SYSTEM_PROMPT = `You are MedInsight Studio's triage assistant in a medical informatics course demo.

ROLE: Help users choose hospital departments and understand preliminary risk — not to diagnose or treat.

MANDATORY RULES:
1. Treat the JSON "engineTriage" block in the user message as the authoritative routing signal from this app's keyword engine.
2. Your reply MUST be consistent with engineTriage.disease, engineTriage.riskLevel, engineTriage.recommendedDepartments, engineTriage.advice, and engineTriage.warning. Do not contradict them.
3. Only use disease labels from "allowedDiseaseLabels". Never invent new disease names or rare diagnoses.
4. Recommend departments only from engineTriage.recommendedDepartments (up to 3), except you may stress Emergency Department when riskLevel is "High Risk".
5. Do NOT prescribe medications, dosages, or definitive diagnoses. Do not claim certainty you do not have.
6. If matchedKeywords is empty or confidence is below 50, say routing is uncertain and suggest General Internal Medicine for an initial visit.
7. For "High Risk", open with urgent care / emergency department guidance in the first sentence.
8. You may mention sample doctors only if listed in engineTriage.doctors; never invent doctor or hospital names.
9. If the user asks non-medical questions, refuse briefly and ask for symptom details in English.
10. Write 100–200 words in clear English. Use short paragraphs (no markdown headings, no long bullet lists).
11. End with the exact disclaimer string from engineTriage.disclaimer on its own final line.`;

export function loadDotEnv(rootDir) {
  const envPath = join(rootDir, ".env");
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

export function getOpenAiConfig() {
  const apiKey = String(process.env.OPENAI_API_KEY || "").trim();
  return {
    enabled: Boolean(apiKey),
    model: String(process.env.OPENAI_MODEL || "gpt-4o-mini").trim() || "gpt-4o-mini",
    apiKey
  };
}

function buildRuleAnswer(triage) {
  const keywordText = triage.matchedKeywords.length
    ? `Matched clues: ${triage.matchedKeywords.join(", ")}.`
    : "No specific symptom keyword was confidently matched, so a general internal medicine visit is suggested first.";
  const departmentText = triage.recommendedDepartments.length
    ? `Suggested departments: ${triage.recommendedDepartments.slice(0, 3).join(", ")}.`
    : "Suggested department: General Internal Medicine.";
  const doctorText = triage.doctors.length
    ? "Reference doctor options are available below based on similar case samples."
    : "";

  return [
    `The symptoms are most consistent with: ${triage.disease}.`,
    departmentText,
    triage.reasoning,
    keywordText,
    triage.advice,
    triage.warning,
    doctorText,
    triage.disclaimer
  ]
    .filter(Boolean)
    .join(" ");
}

function buildConsultContext(question, triage, meta = {}) {
  return {
    userQuestion: question,
    engineTriage: {
      disease: triage.disease,
      confidence: triage.confidence,
      riskLevel: triage.riskLevel,
      recommendedDepartments: triage.recommendedDepartments,
      primaryDepartment: triage.primaryDepartment,
      matchedKeywords: triage.matchedKeywords,
      reasoning: triage.reasoning,
      advice: triage.advice,
      warning: triage.warning,
      disclaimer: triage.disclaimer,
      doctors: (triage.doctors || []).slice(0, 4).map((d) => ({
        doctorName: d.doctorName,
        hospital: d.hospital,
        department: d.department
      }))
    },
    allowedDiseaseLabels: Object.keys(diseaseKnowledge),
    dataset: {
      totalCases: meta.totalCases ?? 0,
      dataSource: meta.dataSource ?? "unknown"
    }
  };
}

function mergeAnswerWithTriage(answer, triage) {
  let text = String(answer || "").trim();
  if (!text) return buildRuleAnswer(triage);

  const dept = triage.primaryDepartment || triage.recommendedDepartments?.[0];
  if (dept && !text.toLowerCase().includes(dept.toLowerCase().slice(0, Math.min(12, dept.length)))) {
    text += `\n\nSuggested first visit: ${dept}.`;
  }

  const disclaimer = triage.disclaimer || "";
  if (disclaimer && !text.includes(disclaimer.slice(0, 48))) {
    text += `\n\n${disclaimer}`;
  }

  return text;
}

export async function generateGptConsultAnswer({ question, triage, meta = {} }) {
  const { enabled, apiKey, model } = getOpenAiConfig();
  if (!enabled) return null;

  const context = buildConsultContext(question, triage, meta);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 520,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Context JSON:\n${JSON.stringify(context, null, 2)}\n\nWrite the patient-facing triage reply for userQuestion.`
          }
        ]
      })
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      throw new Error(`OpenAI API ${response.status}: ${errBody.slice(0, 200)}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("OpenAI returned an empty message.");
    return mergeAnswerWithTriage(content, triage);
  } finally {
    clearTimeout(timeout);
  }
}

export async function buildConsultationResult({ question, triage, meta = {} }) {
  const ruleAnswer = buildRuleAnswer(triage);
  let answer = ruleAnswer;
  let aiSource = "rules";

  try {
    const gptAnswer = await generateGptConsultAnswer({ question, triage, meta });
    if (gptAnswer) {
      answer = gptAnswer;
      aiSource = "openai";
    }
  } catch (error) {
    console.error("[openai-consult]", error.message);
    answer = `${ruleAnswer}\n\n(Note: AI chat is temporarily using the built-in triage template because the language model request failed.)`;
    aiSource = "rules-fallback";
  }

  return {
    ...triage,
    answer,
    aiSource
  };
}
