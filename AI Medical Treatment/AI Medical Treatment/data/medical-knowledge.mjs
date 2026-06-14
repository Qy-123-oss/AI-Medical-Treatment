/** English-only medical knowledge base for triage and demo data generation. */

export const diseaseKnowledge = {
  Hypertension: {
    icon: "BP",
    keyword: "High blood pressure",
    risk: "74%",
    departments: ["Cardiology", "General Internal Medicine"],
    keywords: ["hypertension", "blood pressure", "high bp", "dizziness", "palpitation", "chest tightness", "血压", "高血压"],
    advice: "Track recent blood pressure readings and consider ECG or cardiovascular evaluation. Bring a home blood-pressure log to the visit."
  },
  "Abdominal Pain / GI Discomfort": {
    icon: "ABD",
    keyword: "Abdominal pain",
    risk: "56%",
    departments: ["Gastroenterology", "General Surgery", "General Internal Medicine", "Emergency Department"],
    keywords: ["abdominal pain", "belly pain", "stomach pain", "nausea", "vomit", "diarrhea", "bloating", "腹痛", "肚子疼"],
    advice: "Abdominal pain may relate to digestive, gallbladder, appendix, or urinary causes. Seek urgent care if pain worsens, fever rises, or bloody stool appears."
  },
  "Joint Pain": {
    icon: "JNT",
    keyword: "Joint pain",
    risk: "49%",
    departments: ["Rheumatology and Immunology", "Orthopedics", "General Internal Medicine"],
    keywords: ["joint pain", "knee pain", "ankle pain", "gout", "stiffness", "swelling", "关节疼"],
    advice: "Joint pain may come from strain, osteoarthritis, gout, or rheumatic disease. Redness, swelling, or morning stiffness favors rheumatology or orthopedics."
  },
  "Chest Pain / Chest Tightness": {
    icon: "CHE",
    keyword: "Chest pain",
    risk: "82%",
    departments: ["Emergency Department", "Cardiology", "Respiratory Medicine"],
    keywords: ["chest pain", "chest tightness", "shortness of breath", "pressure", "胸痛", "胸闷"],
    advice: "Chest pain can involve cardiovascular or respiratory risk. Pressure, sweating, radiating pain, or shortness of breath should be treated as urgent."
  },
  "Headache / Dizziness": {
    icon: "NEU",
    keyword: "Headache",
    risk: "57%",
    departments: ["Neurology", "General Internal Medicine", "Emergency Department"],
    keywords: ["headache", "head hurts", "brain hurts", "dizzy", "dizziness", "migraine", "vertigo", "头痛", "头晕"],
    advice: "Headache and dizziness may relate to blood pressure, neurology, vestibular issues, sleep, or stress. Sudden severe headache or limb weakness needs urgent care."
  },
  "Urinary System Discomfort": {
    icon: "URN",
    keyword: "Urinary pain",
    risk: "43%",
    departments: ["Urology", "Nephrology", "General Internal Medicine"],
    keywords: ["urinary pain", "frequent urination", "burning urine", "blood in urine", "flank pain", "尿痛", "尿频"],
    advice: "Urinary symptoms may involve infection, stones, or kidney disease. Urinalysis, kidney function tests, or imaging may be needed."
  },
  "Endocrine / Metabolic Issue": {
    icon: "END",
    keyword: "Blood sugar",
    risk: "48%",
    departments: ["Endocrinology", "General Internal Medicine"],
    keywords: ["low blood sugar", "high blood sugar", "diabetes", "thyroid", "thirst", "palpitation", "血糖"],
    advice: "Blood sugar or thyroid-related symptoms are usually evaluated by endocrinology with glucose, HbA1c, or thyroid labs."
  },
  "Skin Allergy / Rash": {
    icon: "SKN",
    keyword: "Rash / itch",
    risk: "35%",
    departments: ["Dermatology", "General Internal Medicine"],
    keywords: ["rash", "itch", "allergy", "hives", "redness", "皮疹", "瘙痒"],
    advice: "Assess possible allergens and medication history. Breathing trouble or facial swelling needs emergency care."
  },
  "ENT Discomfort": {
    icon: "ENT",
    keyword: "Sore throat",
    risk: "38%",
    departments: ["ENT", "General Internal Medicine"],
    keywords: ["sore throat", "nasal congestion", "runny nose", "ear pain", "hoarseness", "咽痛", "鼻塞"],
    advice: "Throat, nasal, or ear symptoms can be evaluated by ENT. Prominent fever and cough may also fit respiratory medicine."
  },
  "Fever Evaluation": {
    icon: "TMP",
    keyword: "Fever",
    risk: "60%",
    departments: ["Fever Clinic", "Respiratory Medicine", "Infectious Disease", "General Internal Medicine"],
    keywords: ["fever", "high fever", "chills", "body aches", "发烧", "发热", "畏寒"],
    advice: "Evaluate fever by temperature, duration, and associated symptoms. Persistent high fever or poor general condition needs timely care."
  },
  "Respiratory Infection / Cold": {
    icon: "FLU",
    keyword: "Cold / cough",
    risk: "52%",
    departments: ["Respiratory Medicine", "General Internal Medicine", "Fever Clinic"],
    keywords: ["cold", "cough", "sore throat", "runny nose", "nasal congestion", "sneeze", "感冒", "咳嗽"],
    advice: "Monitor temperature, cough duration, breathing, and throat symptoms. Further labs may be needed if symptoms persist."
  },
  "Gynecological Discomfort": {
    icon: "GYN",
    keyword: "Pelvic pain",
    risk: "42%",
    departments: ["Gynecology", "General Internal Medicine"],
    keywords: ["menstrual", "period", "pregnancy", "pelvic pain", "discharge", "月经", "痛经"],
    advice: "Lower abdominal pain, menstrual changes, or pregnancy-related symptoms should be evaluated by gynecology."
  },
  "Pediatric Concern": {
    icon: "PED",
    keyword: "Child symptoms",
    risk: "50%",
    departments: ["Pediatrics", "Child Health Care", "Emergency Department"],
    keywords: ["child", "baby", "toddler", "kid", "孩子", "儿童", "宝宝"],
    advice: "Assess children by age, temperature, mental status, breathing, and feeding. Poor energy or breathing difficulty needs pediatric urgent care."
  },
  "Lumbar Disc Herniation": {
    icon: "LSP",
    keyword: "Low back pain",
    risk: "67%",
    departments: ["Orthopedics", "Spine Surgery", "Pain Clinic"],
    keywords: ["low back pain", "sciatica", "leg numbness", "disc", "腰腿痛", "腰痛"],
    advice: "Back and leg pain with numbness may require imaging review and spine or orthopedic evaluation."
  },
  "Fracture / Trauma": {
    icon: "ORT",
    keyword: "Fracture follow-up",
    risk: "46%",
    departments: ["Orthopedics", "Trauma Orthopedics", "Pediatric Orthopedics"],
    keywords: ["fracture", "injury", "sprain", "trauma", "swelling", "骨折", "外伤"],
    advice: "Bring imaging results if available. Orthopedics should assess fracture location, displacement, and fixation needs."
  },
  "Cervical Spine Disorder": {
    icon: "CSP",
    keyword: "Neck discomfort",
    risk: "61%",
    departments: ["Spine Surgery", "Orthopedics", "Rehabilitation Medicine"],
    keywords: ["neck pain", "cervical", "arm numbness", "shoulder pain", "颈椎病", "颈肩"],
    advice: "Neck and shoulder symptoms with numbness may need cervical imaging and spine or orthopedic evaluation."
  },
  Gastritis: {
    icon: "GI",
    keyword: "Stomach discomfort",
    risk: "39%",
    departments: ["Gastroenterology", "General Internal Medicine"],
    keywords: ["gastritis", "stomach pain", "acid reflux", "bloating", "belching", "胃炎", "胃痛"],
    advice: "Record food triggers and symptom duration. H. pylori testing or gastroscopy may be considered if symptoms persist."
  },
  "Depression / Anxiety": {
    icon: "PSY",
    keyword: "Low mood",
    risk: "58%",
    departments: ["Psychiatry", "Psychology", "Mental Health Center"],
    keywords: ["depression", "anxiety", "insomnia", "low mood", "self harm", "抑郁", "焦虑"],
    advice: "Mood, sleep, anxiety, and safety risk should be assessed by mental health services. Self-harm thoughts require immediate offline support."
  }
};

export const highRiskRules = [
  { level: "High Risk", pattern: /chest pain|shortness of breath|trouble breathing|unconscious|severe headache|limb weakness|seizure|胸痛|呼吸困难/, message: "Emergency warning signs were detected." },
  { level: "High Risk", pattern: /blood pressure[^0-9]*(18[0-9]|19[0-9]|2[0-9]{2})|bp[^0-9]*(18[0-9]|19[0-9]|2[0-9]{2})|血压[^0-9]*(18[0-9]|19[0-9]|2[0-9]{2})/, message: "Blood pressure may be in a dangerous range." },
  { level: "High Risk", pattern: /high fever|fever.*40|temperature.*40|fever.*103|高烧|高热|发烧.*40/, message: "Persistent high fever needs timely medical evaluation." },
  { level: "High Risk", pattern: /abdominal pain.*(severe|worse|bloody stool|black stool|faint)|vomiting blood|腹痛.*(剧烈|便血)/, message: "Abdominal pain with warning signs needs urgent evaluation." },
  { level: "High Risk", pattern: /suicide|self harm|hurt myself|do not want to live|自杀|轻生/, message: "Self-harm risk signals were detected." },
  { level: "Medium Risk", pattern: /fracture.*deformity|serious injury|cannot stand|numbness worse|bowel.*bladder/, message: "The symptoms may need priority evaluation." }
];

/** Colloquial (any language) -> English symptom tokens for matching. */
export const symptomAliases = [
  ["brain hurts", "headache"],
  ["head hurts", "headache"],
  ["belly pain", "abdominal pain"],
  ["tummy pain", "abdominal pain"],
  ["stomach pain", "abdominal pain"],
  ["脑子疼", "headache"],
  ["头疼", "headache"],
  ["头晕", "dizziness"],
  ["肚子疼", "abdominal pain"],
  ["肚子痛", "abdominal pain"],
  ["发烧", "fever"],
  ["发热", "fever"],
  ["胸痛", "chest pain"],
  ["胸闷", "chest tightness"],
  ["尿痛", "urinary pain"],
  ["嗓子疼", "sore throat"],
  ["流鼻涕", "runny nose"]
];

export const fuzzySymptomPatterns = [
  { pattern: /(head|brain).{0,18}(hurt|pain|ache|heavy|pressure)/i, target: "headache" },
  { pattern: /(dizz|vertigo|light.?headed)/i, target: "dizziness" },
  { pattern: /(belly|tummy|stomach|abdomen).{0,18}(hurt|pain|ache|cramp|bloated)/i, target: "abdominal pain" },
  { pattern: /(joint|knee|ankle|wrist|shoulder).{0,18}(hurt|pain|ache|swollen|stiff)/i, target: "joint pain" },
  { pattern: /(throat).{0,18}(hurt|pain|sore|dry)/i, target: "sore throat" },
  { pattern: /(chest).{0,18}(pain|tight|pressure|heavy)/i, target: "chest pain chest tightness" },
  { pattern: /(尿|小便).{0,8}(疼|痛|频|急|血)/, target: "urinary pain frequent urination" }
];

export const specialtyBoosters = Object.fromEntries(
  Object.entries(diseaseKnowledge).map(([name, info]) => [
    name,
    new RegExp(info.keywords.slice(0, 12).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i")
  ])
);

export const reasoningByDisease = {
  Hypertension: "Keywords point toward blood-pressure monitoring, so cardiology or internal medicine fits better than a respiratory clinic.",
  "Abdominal Pain / GI Discomfort": "Symptoms align with digestive or abdominal pain patterns, so gastroenterology is prioritized.",
  "Joint Pain": "Joint swelling, gout-like pain, or stiffness favors rheumatology or orthopedics.",
  "Chest Pain / Chest Tightness": "Chest pressure or breathing difficulty may involve urgent heart or lung causes.",
  "Headache / Dizziness": "Headache, dizziness, or migraine-like wording is grouped as neurological symptoms.",
  "Urinary System Discomfort": "Urinary pain or flank pain points toward urology or nephrology.",
  "Endocrine / Metabolic Issue": "Blood sugar or thyroid wording suggests endocrine evaluation.",
  "Skin Allergy / Rash": "Rash or itching points toward dermatology unless breathing difficulty occurs.",
  "ENT Discomfort": "Sore throat, congestion, or ear pain maps to ENT.",
  "Fever Evaluation": "Fever with chills is treated as a fever pathway rather than automatically labeling a cold.",
  "Respiratory Infection / Cold": "Cough, sore throat, and congestion form a respiratory-infection pattern.",
  "Gynecological Discomfort": "Menstrual or pregnancy clues route toward gynecology.",
  "Pediatric Concern": "Child or infant wording shifts recommendations toward pediatrics.",
  "Lumbar Disc Herniation": "Low-back pain with leg numbness points toward spine or orthopedics.",
  "Fracture / Trauma": "Injury or fracture follow-up wording points toward orthopedics.",
  "Cervical Spine Disorder": "Neck and arm numbness points toward spine surgery or orthopedics.",
  Gastritis: "Stomach pain or reflux points toward gastroenterology.",
  "Depression / Anxiety": "Sleep, mood, or self-harm language points toward mental health support.",
  "General Internal Medicine Evaluation": "The input is still broad, so general internal medicine is the first step."
};

export const legacyTypeMap = {
  高血压: "Hypertension",
  腹痛胃肠不适: "Abdominal Pain / GI Discomfort",
  关节疼痛: "Joint Pain",
  胸痛胸闷: "Chest Pain / Chest Tightness",
  头痛头晕: "Headache / Dizziness",
  泌尿系统不适: "Urinary System Discomfort",
  内分泌代谢问题: "Endocrine / Metabolic Issue",
  皮肤过敏: "Skin Allergy / Rash",
  耳鼻喉不适: "ENT Discomfort",
  发热待查: "Fever Evaluation",
  感冒: "Respiratory Infection / Cold",
  妇科不适: "Gynecological Discomfort",
  儿科常见问题: "Pediatric Concern",
  腰椎间盘突出: "Lumbar Disc Herniation",
  骨折: "Fracture / Trauma",
  颈椎病: "Cervical Spine Disorder",
  胃炎: "Gastritis",
  抑郁症: "Depression / Anxiety",
  常规内科评估: "General Internal Medicine Evaluation"
};

export const legacyDepartmentMap = {
  心血管内科: "Cardiology",
  心内科: "Cardiology",
  普通内科: "General Internal Medicine",
  综合内科: "General Internal Medicine",
  内科: "Internal Medicine",
  消化内科: "Gastroenterology",
  普通外科: "General Surgery",
  急诊科: "Emergency Department",
  急诊医学科: "Emergency Medicine",
  风湿免疫科: "Rheumatology and Immunology",
  骨科: "Orthopedics",
  创伤骨科: "Trauma Orthopedics",
  儿童骨科: "Pediatric Orthopedics",
  呼吸内科: "Respiratory Medicine",
  呼吸科: "Respiratory Medicine",
  感染科: "Infectious Disease",
  发热门诊: "Fever Clinic",
  神经内科: "Neurology",
  泌尿外科: "Urology",
  肾内科: "Nephrology",
  内分泌科: "Endocrinology",
  皮肤科: "Dermatology",
  耳鼻喉科: "ENT",
  妇科: "Gynecology",
  儿科: "Pediatrics",
  儿童保健科: "Child Health Care",
  脊柱外科: "Spine Surgery",
  康复医学科: "Rehabilitation Medicine",
  疼痛科: "Pain Clinic",
  心理科: "Psychology",
  精神科: "Psychiatry",
  精神卫生中心: "Mental Health Center",
  未知科室: "Unknown Department"
};

export const legacyGenderMap = { 男: "Male", 女: "Female", 未知: "Unknown" };
export const legacyDurationMap = {
  无: "None",
  否认: "Denied",
  一周内: "Within 1 week",
  一月内: "Within 1 month",
  半年内: "Within 6 months",
  大于半年: "Over 6 months"
};
