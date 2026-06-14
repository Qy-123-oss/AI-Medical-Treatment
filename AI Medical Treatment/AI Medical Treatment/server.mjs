import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, isAbsolute, join, relative, resolve } from "node:path";

const root = resolve(process.cwd());

import { loadDotEnv, getOpenAiConfig, buildConsultationResult } from "./data/openai-consult.mjs";

loadDotEnv(root);

const port = Number(process.env.PORT || 5173);
const dataDir = join(root, "data");
const defaultSqlPath = join(dataDir, "medicalinfo.sql");

function resolveSqlPath() {
  const candidates = [
    process.env.MEDICAL_SQL_PATH,
    defaultSqlPath,
    join(root, "medicalinfo.sql"),
    join(root, "..", "medicalinfo.sql")
  ]
    .filter(Boolean)
    .map((item) => resolve(item));
  return candidates.find((item) => existsSync(item)) || defaultSqlPath;
}

let sqlPath = resolveSqlPath();
const runtimePath = join(dataDir, "runtime.json");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const state = {
  cases: [],
  dataSource: "empty",
  store: {
    appointments: [],
    consultations: []
  },
  lastLoadedAt: null
};

import {
  diseaseKnowledge,
  highRiskRules,
  symptomAliases,
  fuzzySymptomPatterns,
  specialtyBoosters,
  reasoningByDisease,
  legacyTypeMap,
  legacyDepartmentMap,
  legacyGenderMap,
  legacyDurationMap
} from "./data/medical-knowledge.mjs";
import { toEnglishCase } from "./data/sql-english.mjs";

function normalizeCase(record) {
  return toEnglishCase(record);
}

function expandSymptomText(value) {
  let text = String(value || "");
  let lowerText = text.toLowerCase();
  symptomAliases.forEach(([from, to]) => {
    const fromText = String(from).toLowerCase();
    const toText = String(to).toLowerCase();
    if (lowerText.includes(fromText) && !lowerText.includes(toText)) {
      text += ` ${to}`;
      lowerText = text.toLowerCase();
    }
  });
  fuzzySymptomPatterns.forEach(({ pattern, target }) => {
    const targetText = String(target).toLowerCase();
    if (pattern.test(text) && !lowerText.includes(targetText)) {
      text += ` ${target}`;
      lowerText = text.toLowerCase();
    }
  });
  return text;
}

function translateWarning(level) {
  if (level === "High Risk") {
    return "Emergency risk assessment: high-risk warning signs were detected. Please seek urgent offline medical care or call local emergency services.";
  }
  if (level === "Medium Risk") {
    return "Emergency risk assessment: some warning signs were detected. A priority visit is recommended if symptoms worsen.";
  }
  return "Emergency risk assessment: no obvious emergency-priority warning signs were detected. You may book a regular appointment based on the recommended department.";
}

function cleanSqlToken(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed || /^null$/i.test(trimmed)) return "";
  return trimmed
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\r/g, " ")
    .replace(/\\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseSqlValues(valuesText) {
  const rows = [];
  let currentRow = [];
  let token = "";
  let inString = false;
  let inRow = false;

  for (let i = 0; i < valuesText.length; i += 1) {
    const char = valuesText[i];
    const next = valuesText[i + 1];

    if (!inString && char === "(") {
      inRow = true;
      currentRow = [];
      token = "";
      continue;
    }

    if (!inString && char === ")" && inRow) {
      currentRow.push(cleanSqlToken(token));
      rows.push(currentRow);
      inRow = false;
      token = "";
      continue;
    }

    if (!inRow) continue;

    if (char === "'" && next === "'") {
      token += "'";
      i += 1;
      continue;
    }

    if (char === "'" && valuesText[i - 1] !== "\\") {
      inString = !inString;
      continue;
    }

    if (!inString && char === ",") {
      currentRow.push(cleanSqlToken(token));
      token = "";
      continue;
    }

    token += char;
  }

  return rows;
}

function parseMedicalSql(sql) {
  const blocks = [...sql.matchAll(/INSERT\s+INTO\s+`?cases`?\s+VALUES\s*([\s\S]*?);/gi)];
  const parsed = [];

  blocks.forEach((block) => {
    parseSqlValues(block[1]).forEach((row) => {
      if (row.length < 14) return;
      parsed.push({
        id: Number(row[0]) || parsed.length + 1,
        type: row[1] || "Unknown Disease",
        gender: row[2] || "Unknown",
        age: Number(row[3]) || 0,
        time: row[4] || "-",
        content: row[5] || "No description",
        docName: row[6] || row[16] || "Unknown Doctor",
        docHospital: row[7] || row[15] || "Unknown Hospital",
        department: row[8] || "Unknown Department",
        detailUrl: row[9] || row[14] || "#",
        height: Number(row[10]) || 0,
        weight: Number(row[11]) || 0,
        illDuration: row[12] || row[17] || "None",
        allergy: row[13] || "None"
      });
    });
  });

  return parsed
    .map(normalizeCase)
    .filter((item) => item.type && item.age)
    .sort((a, b) => a.id - b.id);
}

async function loadCasesFromSql() {
  sqlPath = resolveSqlPath();
  if (!existsSync(sqlPath)) {
    console.warn(`SQL file not found: ${sqlPath}`);
    console.warn("Copy medicalinfo.sql to data/medicalinfo.sql and restart.");
    state.cases = [];
    state.dataSource = "empty";
    state.lastLoadedAt = new Date().toISOString();
    return state.cases;
  }

  const sql = await readFile(sqlPath, "utf8");
  state.cases = parseMedicalSql(sql);
  state.dataSource = state.cases.length ? "sql" : "empty";
  if (!state.cases.length) {
    console.warn(`No case rows parsed from ${sqlPath}. Check INSERT INTO cases format.`);
  }
  state.lastLoadedAt = new Date().toISOString();
  return state.cases;
}

async function loadRuntimeStore() {
  await mkdir(dataDir, { recursive: true });
  if (!existsSync(runtimePath)) {
    await saveRuntimeStore();
    return;
  }

  try {
    const raw = await readFile(runtimePath, "utf8");
    const parsed = JSON.parse(raw);
    state.store.appointments = (Array.isArray(parsed.appointments) ? parsed.appointments : []).map((item) => ({
      ...item,
      department: normalizeEnglish(item.department, legacyDepartmentMap) || item.department,
      gender: normalizeEnglish(item.gender, legacyGenderMap) || item.gender
    }));
    state.store.consultations = Array.isArray(parsed.consultations) ? parsed.consultations : [];
  } catch {
    state.store = { appointments: [], consultations: [] };
    await saveRuntimeStore();
  }
}

async function saveRuntimeStore() {
  await mkdir(dataDir, { recursive: true });
  await writeFile(runtimePath, JSON.stringify(state.store, null, 2), "utf8");
}

function countBy(items, key) {
  return items.reduce((map, item) => {
    const value = typeof key === "function" ? key(item) : item[key];
    if (!value && value !== 0) return map;
    map[value] = (map[value] || 0) + 1;
    return map;
  }, {});
}

function topEntries(map, limit = 8) {
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function ageGroup(age) {
  const n = Number(age) || 0;
  if (n < 10) return "0-10";
  if (n < 20) return "10-20";
  if (n < 30) return "20-30";
  if (n < 40) return "30-40";
  if (n < 50) return "40-50";
  if (n < 60) return "50-60";
  return "60+";
}

function average(items, key) {
  const nums = items.map((item) => Number(item[key])).filter(Number.isFinite);
  if (!nums.length) return 0;
  return Math.round(nums.reduce((sum, value) => sum + value, 0) / nums.length);
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeEnglish(value, map = {}) {
  const text = String(value || "").trim();
  if (!text) return "";
  return map[text] || text;
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), "en"));
}

function uniqueInOrder(values) {
  const seen = new Set();
  return values.filter((value) => {
    if (!value || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

function filterCases(searchParams) {
  const type = searchParams.get("type") || "All";
  const department = searchParams.get("department") || "All";
  const gender = searchParams.get("gender") || "All";
  const keyword = normalizeText(searchParams.get("q"));

  return state.cases.filter((item) => {
    const typeOk = type === "All" || item.type === type;
    const departmentOk = department === "All" || item.department === department;
    const genderOk = gender === "All" || item.gender === gender;
    const keywordOk = !keyword || [
      item.type,
      item.gender,
      item.content,
      item.docName,
      item.docHospital,
      item.department,
      item.illDuration,
      item.allergy
    ].some((field) => normalizeText(field).includes(keyword));
    return typeOk && departmentOk && genderOk && keywordOk;
  });
}

function buildStats(cases = state.cases) {
  const diseaseCounts = countBy(cases, "type");
  const departmentCounts = countBy(cases, "department");
  const genderCounts = countBy(cases, "gender");
  const ageOrder = ["0-10", "10-20", "20-30", "30-40", "40-50", "50-60", "60+"];
  const ageCounts = countBy(cases, (item) => ageGroup(item.age));
  const topDisease = topEntries(diseaseCounts, 1)[0] || ["-", 0];
  const topDepartment = topEntries(departmentCounts, 1)[0] || ["-", 0];
  const ages = cases.map((item) => Number(item.age)).filter(Number.isFinite);
  const diseaseNames = topEntries(diseaseCounts, 8).map(([name]) => name);

  return {
    total: cases.length,
    diseaseCount: Object.keys(diseaseCounts).length,
    topDisease: topDisease[0],
    topDepartment: topDepartment[0],
    maxAge: ages.length ? Math.max(...ages) : 0,
    minAge: ages.length ? Math.min(...ages) : 0,
    avgHeight: average(cases, "height"),
    avgWeight: average(cases, "weight"),
    femalePercent: cases.length ? Math.round(((genderCounts.Female || 0) / cases.length) * 100) : 0,
    diseaseDistribution: topEntries(diseaseCounts, 12).map(([name, value]) => ({ name, value })),
    departmentDistribution: topEntries(departmentCounts, 12).map(([name, value]) => ({ name, value })),
    genderDistribution: Object.entries(genderCounts).map(([name, value]) => ({ name, value })),
    ageDistribution: ageOrder.map((name) => ({ name, value: ageCounts[name] || 0 })),
    rotating: {
      names: diseaseNames,
      averageHeight: diseaseNames.map((name) => average(cases.filter((item) => item.type === name), "height")),
      averageWeight: diseaseNames.map((name) => average(cases.filter((item) => item.type === name), "weight")),
      averageAge: diseaseNames.map((name) => average(cases.filter((item) => item.type === name), "age")),
      counts: diseaseNames.map((name) => diseaseCounts[name] || 0)
    },
    filters: {
      diseaseTypes: ["All", ...uniqueSorted(cases.map((item) => item.type))],
      departments: ["All", ...uniqueSorted(cases.map((item) => item.department))],
      genders: ["All", ...uniqueSorted(cases.map((item) => item.gender))]
    },
    aiKnowledge: diseaseKnowledge
  };
}

function recommendDoctors(department, diseaseType = "") {
  const departmentText = String(department || "");
  const diseaseText = String(diseaseType || "");
  const matches = state.cases.filter((item) => {
    const departmentOk = departmentText && (item.department === departmentText || item.department.includes(departmentText) || departmentText.includes(item.department));
    const diseaseOk = diseaseText && item.type === diseaseText;
    return departmentOk || diseaseOk;
  });

  const grouped = new Map();
  matches.forEach((item) => {
    const key = `${item.docName}-${item.docHospital}-${item.department}`;
    const current = grouped.get(key) || {
      doctorName: item.docName,
      hospital: item.docHospital,
      department: item.department,
      cases: 0
    };
    current.cases += 1;
    grouped.set(key, current);
  });

  return [...grouped.values()].sort((a, b) => b.cases - a.cases).slice(0, 6);
}

function detectRisk(text) {
  const matched = highRiskRules.find((rule) => rule.pattern.test(text));
  if (!matched) {
    return {
      riskLevel: "Routine",
      warning: "Emergency risk assessment: no obvious emergency-priority warning signs were detected."
    };
  }

  return {
    riskLevel: matched.level,
    warning: matched.message
  };
}

function analyzeSymptoms(input = {}) {
  const symptoms = String(input.symptoms || input.question || "");
  const diseaseType = String(input.diseaseType || "");
  const text = expandSymptomText(`${symptoms} ${diseaseType}`).toLowerCase();
  const scores = Object.entries(diseaseKnowledge).map(([name, info]) => {
    const keywordHits = info.keywords.filter((keyword) => text.includes(keyword.toLowerCase()));
    const diseaseHit = diseaseType && (name === diseaseType || name.includes(diseaseType)) ? 2 : 0;
    const specialtyBoost = specialtyBoosters[name]?.test(text) ? 4 : 0;
    const caseSupport = state.cases.filter((item) => item.type === name).length;
    const matchScore = keywordHits.length * 2 + diseaseHit + specialtyBoost;
    return {
      name,
      score: matchScore ? matchScore + Math.min(3, Math.floor(caseSupport / 30)) : 0,
      keywordHits: keywordHits.filter((k) => /^[a-z0-9\s./-]+$/i.test(k)),
      caseSupport,
      ...info
    };
  }).sort((a, b) => b.score - a.score || b.caseSupport - a.caseSupport);

  const matched = scores.filter((item) => item.score > 0).slice(0, 3);
  const fallback = {
    name: "General Internal Medicine Evaluation",
    departments: ["General Internal Medicine"],
    keywordHits: [],
    caseSupport: 0,
    score: 0,
    advice: "A general internal medicine visit can provide an initial assessment and guide further specialty referral."
  };
  const primary = matched[0] || fallback;
  const risk = detectRisk(text);
  let recommendedDepartments = uniqueInOrder(matched.flatMap((item) => item.departments)).slice(0, 5);
  if (risk.riskLevel === "High Risk") {
    recommendedDepartments = uniqueInOrder(["Emergency Department", ...recommendedDepartments]).slice(0, 5);
  }
  if (!recommendedDepartments.length) {
    recommendedDepartments.push(primary.departments[0] || "General Internal Medicine");
  }
  const confidence = matched.length ? Math.max(48, Math.min(96, 52 + primary.score * 9 + Math.min(10, primary.caseSupport / 8))) : 45;
  const relatedCases = state.cases
    .filter((item) => item.type === primary.name || primary.keywordHits.some((keyword) => item.content.toLowerCase().includes(keyword.toLowerCase())))
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      type: item.type,
      age: item.age,
      gender: item.gender,
      department: item.department,
      doctorName: item.docName,
      hospital: item.docHospital,
      content: item.content
    }));
  const doctorKeys = new Set();
  const doctors = recommendedDepartments.flatMap((department) => recommendDoctors(department, primary.name))
    .filter((doctor) => {
      const key = `${doctor.doctorName}-${doctor.hospital}-${doctor.department}`;
      if (doctorKeys.has(key)) return false;
      doctorKeys.add(key);
      return true;
    })
    .slice(0, 6);

  return {
    disease: primary.name,
    confidence: Math.round(confidence),
    riskLevel: risk.riskLevel,
    warning: translateWarning(risk.riskLevel),
    matchedKeywords: uniqueInOrder(uniqueSorted(matched.flatMap((item) => item.keywordHits))),
    recommendedDepartments,
    primaryDepartment: recommendedDepartments[0],
    reasoning: reasoningByDisease[primary.name] || reasoningByDisease["General Internal Medicine Evaluation"],
    advice: primary.advice,
    doctors,
    relatedCases,
    disclaimer: "Triage guidance is for preliminary routing in this course project only and does not replace an in-person diagnosis by a licensed clinician."
  };
}

function appointmentSummary() {
  const counts = countBy(state.store.appointments, "status");
  return {
    total: state.store.appointments.length,
    waiting: counts.Pending || 0,
    booked: counts.Booked || 0,
    urgent: counts["Emergency Priority"] || 0
  };
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new Error("Request body is too large.");
    chunks.push(chunk);
  }

  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

function isSafePath(filePath) {
  const rel = relative(root, filePath);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

async function handleApi(req, res, url) {
  const { pathname, searchParams } = url;

  if (req.method === "GET" && pathname === "/api/health") {
    const ai = getOpenAiConfig();
    sendJson(res, 200, {
      ok: true,
      totalCases: state.cases.length,
      appointments: state.store.appointments.length,
      consultations: state.store.consultations.length,
      dataSource: state.dataSource,
      sqlPath,
      lastLoadedAt: state.lastLoadedAt,
      aiChat: {
        enabled: ai.enabled,
        provider: ai.enabled ? "openai" : "rules",
        model: ai.enabled ? ai.model : null
      },
      message: state.dataSource === "sql"
        ? `SQL dataset loaded (${state.cases.length} cases, English display).`
        : "No case data loaded. Copy medicalinfo.sql to data/medicalinfo.sql and restart."
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/cases") {
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(1000, Math.max(1, Number(searchParams.get("pageSize") || 20)));
    const filtered = filterCases(searchParams);
    const start = (page - 1) * pageSize;

    sendJson(res, 200, {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      records: filtered.slice(start, start + pageSize),
      filters: buildStats(state.cases).filters,
      dataSource: state.dataSource
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/stats") {
    sendJson(res, 200, { ...buildStats(state.cases), dataSource: state.dataSource });
    return;
  }

  if (req.method === "POST" && pathname === "/api/reload") {
    await loadCasesFromSql();
    sendJson(res, 200, {
      message: `Case sample refreshed: ${state.cases.length} records available.`,
      stats: buildStats(state.cases)
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/ai/triage") {
    const body = await readJsonBody(req);
    sendJson(res, 200, analyzeSymptoms(body));
    return;
  }

  if (req.method === "POST" && pathname === "/api/ai/consult") {
    const body = await readJsonBody(req);
    const question = String(body.question || body.symptoms || "").trim();
    if (!question) {
      sendError(res, 400, "Please enter your question.");
      return;
    }

    const triage = analyzeSymptoms({ ...body, symptoms: question });
    const result = await buildConsultationResult({
      question,
      triage,
      meta: { totalCases: state.cases.length, dataSource: state.dataSource }
    });
    const record = {
      id: nextId(state.store.consultations),
      question,
      patientName: body.patientName || "",
      result,
      createdAt: new Date().toISOString()
    };
    state.store.consultations.unshift(record);
    state.store.consultations = state.store.consultations.slice(0, 100);
    await saveRuntimeStore();
    sendJson(res, 201, record);
    return;
  }

  if (req.method === "GET" && pathname === "/api/consultations") {
    sendJson(res, 200, {
      total: state.store.consultations.length,
      records: state.store.consultations.slice(0, 30)
    });
    return;
  }

  const consultationDeleteMatch = pathname.match(/^\/api\/consultations\/(\d+)$/);
  if (req.method === "DELETE" && consultationDeleteMatch) {
    const id = Number(consultationDeleteMatch[1]);
    const before = state.store.consultations.length;
    state.store.consultations = state.store.consultations.filter((item) => Number(item.id) !== id);

    if (state.store.consultations.length === before) {
      sendError(res, 404, "Consultation record not found.");
      return;
    }

    await saveRuntimeStore();
    sendJson(res, 200, {
      message: "Consultation record deleted.",
      total: state.store.consultations.length,
      records: state.store.consultations.slice(0, 30)
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/appointments") {
    sendJson(res, 200, {
      summary: appointmentSummary(),
      records: state.store.appointments.slice(0, 50)
    });
    return;
  }

  const appointmentDeleteMatch = pathname.match(/^\/api\/appointments\/(\d+)$/);
  if (req.method === "DELETE" && appointmentDeleteMatch) {
    const id = Number(appointmentDeleteMatch[1]);
    const before = state.store.appointments.length;
    state.store.appointments = state.store.appointments.filter((item) => Number(item.id) !== id);

    if (state.store.appointments.length === before) {
      sendError(res, 404, "Appointment record not found.");
      return;
    }

    await saveRuntimeStore();
    sendJson(res, 200, {
      message: "Appointment record deleted.",
      summary: appointmentSummary(),
      records: state.store.appointments.slice(0, 50)
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/appointments") {
    const body = await readJsonBody(req);
    const username = String(body.username || "").trim();
    const idCard = String(body.idCard || body.id_card || "").trim();
    const symptoms = String(body.symptoms || "").trim();
    const date = String(body.date || "").trim();
    const time = String(body.time || "").trim();

    if (!username || !idCard || !date || !time || !symptoms) {
      sendError(res, 400, "Name, ID number, symptoms, date, and time are required.");
      return;
    }

    const aiSuggestion = analyzeSymptoms(body);
    const department = String(body.department || aiSuggestion.primaryDepartment || "General Internal Medicine").trim();
    const doctorName = String(body.doctorName || body.doctor_name || aiSuggestion.doctors[0]?.doctorName || "Recommended Clinician").trim();
    const sameSlotCount = state.store.appointments.filter((item) => item.date === date && item.department === department).length;
    const status = aiSuggestion.riskLevel === "High Risk" ? "Emergency Priority" : "Booked";
    const appointment = {
      id: nextId(state.store.appointments),
      username,
      idCard,
      gender: body.gender || "",
      age: Number(body.age) || "",
      phone: body.phone || "",
      symptoms,
      department,
      date,
      time,
      doctorName,
      status,
      queueNo: sameSlotCount + 1,
      aiSuggestion,
      createdAt: new Date().toISOString()
    };

    state.store.appointments.unshift(appointment);
    state.store.appointments = state.store.appointments.slice(0, 200);
    await saveRuntimeStore();
    sendJson(res, 201, {
      appointment,
      aiSuggestion,
      message: status === "Emergency Priority" ? "AI detected urgent risk signals and marked this booking as emergency priority." : "Appointment saved."
    });
    return;
  }

  sendError(res, 404, "API endpoint not found.");
}

async function handleStatic(req, res, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = resolve(join(root, requested));

  if (!isSafePath(filePath)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    res.writeHead(200, { "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream" });
    res.end(file);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

async function boot() {
  await loadRuntimeStore();
  await loadCasesFromSql();
}

await boot();

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://localhost:${port}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }
    await handleStatic(req, res, url);
  } catch (error) {
    sendError(res, 500, error.message || "Server error.");
  }
}).listen(port, () => {
  console.log(`AI Medical System running at http://localhost:${port}`);
  if (state.dataSource === "sql") {
    console.log(`Loaded ${state.cases.length} cases from ${sqlPath} (English-normalized display).`);
  } else {
    console.log(`No case data loaded. Place medicalinfo.sql at ${defaultSqlPath} or set MEDICAL_SQL_PATH.`);
  }
});
