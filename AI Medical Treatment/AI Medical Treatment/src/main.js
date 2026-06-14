import { initSceneEffects } from "./effects.js";
import { initCardInteractions, refreshCardInteractions } from "./interactions.js";

const { createApp, nextTick } = Vue;

const palette = ["#42a5f5", "#26c6da", "#66bb6a", "#ffa726", "#ab47bc", "#f48fb1"];
const pinkBarGradient = () => new echarts.graphic.LinearGradient(0, 0, 0, 1, [
  { offset: 0, color: "#1e88e5" },
  { offset: 0.5, color: "#64b5f6" },
  { offset: 1, color: "#f48fb1" }
]);
const pinkBarGradientH = () => new echarts.graphic.LinearGradient(0, 0, 1, 0, [
  { offset: 0, color: "#1e88e5" },
  { offset: 0.55, color: "#7eb8f5" },
  { offset: 1, color: "#f06292" }
]);
const lineSeriesStyle = {
  smooth: true,
  symbol: "star",
  symbolSize: 14,
  showSymbol: true,
  lineStyle: { width: 2.5, color: "#212121" },
  itemStyle: {
    color: "#e53935",
    borderColor: "#c62828",
    borderWidth: 1.5,
    shadowBlur: 8,
    shadowColor: "rgba(229, 57, 53, 0.35)"
  },
  emphasis: {
    scale: true,
    itemStyle: { color: "#ff5252", borderColor: "#b71c1c", borderWidth: 2 }
  }
};

function abbreviateChartLabel(name, maxLen = 16) {
  const text = String(name || "");
  if (text.length <= maxLen) return text;
  const slash = text.indexOf(" / ");
  if (slash > 0 && slash <= maxLen + 6) return text.slice(0, slash);
  return `${text.slice(0, maxLen - 1)}...`;
}

function axisTooltipFormatter(names) {
  return (params) => {
    const items = Array.isArray(params) ? params : [params];
    const idx = items[0]?.dataIndex ?? 0;
    const title = names[idx] || items[0]?.name || "";
    const lines = items.map((p) => `${p.marker} ${p.seriesName}: ${p.value}`);
    return [title, ...lines].filter(Boolean).join("<br/>");
  };
}

const titleIcons = {
  dashboard: `<svg viewBox="0 0 24 24"><path class="main" d="M4 18V7"></path><path class="main" d="M4 18h16"></path><path class="accent" d="M7 15v-4"></path><path class="accent" d="M12 15V6"></path><path class="accent" d="M17 15V9"></path><circle class="fill" cx="12" cy="6" r="2"></circle></svg>`,
  age: `<svg viewBox="0 0 24 24"><circle class="main" cx="12" cy="8" r="4"></circle><path class="main" d="M5 20c1.3-4 3.6-6 7-6s5.7 2 7 6"></path><path class="accent" d="M18 5v4"></path><path class="accent" d="M16 7h4"></path></svg>`,
  disease: `<svg viewBox="0 0 24 24"><circle class="main" cx="12" cy="12" r="5"></circle><path class="accent" d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"></path><circle class="fill" cx="10" cy="11" r="1.2"></circle><circle class="fill" cx="14" cy="13" r="1.2"></circle></svg>`,
  cases: `<svg viewBox="0 0 24 24"><path class="main" d="M8 4h8l1 3h3v13H4V7h3l1-3Z"></path><path class="accent" d="M8 11h8M8 15h5"></path><path class="fill" d="M9 4h6l.5 2h-7L9 4Z"></path></svg>`,
  overview: `<svg viewBox="0 0 24 24"><path class="main" d="M9 18a5 5 0 0 1-3-8.9A4 4 0 0 1 13 5a4.5 4.5 0 0 1 6 4.2A5 5 0 0 1 15 18H9Z"></path><path class="accent" d="M9 13h2l1.5-3 2.5 6 1.2-3H19"></path></svg>`,
  department: `<svg viewBox="0 0 24 24"><path class="main" d="M5 21V5h14v16"></path><path class="accent" d="M9 21v-5h6v5M8 9h3M13 9h3M8 13h3M13 13h3"></path><path class="fill" d="M10 3h4v4h-4z"></path></svg>`,
  keyword: `<svg viewBox="0 0 24 24"><path class="main" d="M4 15c4-7 11-7 16 0"></path><path class="accent" d="M7 15h10M9 18h6"></path><path class="fill" d="M18 4l.8 2.2L21 7l-2.2.8L18 10l-.8-2.2L15 7l2.2-.8L18 4Z"></path><path class="fill" d="M7 3l.6 1.6L9 5.2l-1.4.6L7 7.4l-.6-1.6L5 5.2l1.4-.6L7 3Z"></path></svg>`,
  table: `<svg viewBox="0 0 24 24"><rect class="main" x="4" y="5" width="16" height="14" rx="2"></rect><path class="accent" d="M4 10h16M9 5v14M15 5v14"></path></svg>`,
  filter: `<svg viewBox="0 0 24 24"><path class="main" d="M4 5h16l-6 7v6l-4 2v-8L4 5Z"></path><path class="accent" d="M8 9h8"></path><circle class="fill" cx="17" cy="18" r="2"></circle></svg>`,
  booking: `<svg viewBox="0 0 24 24"><rect class="main" x="4" y="5" width="16" height="15" rx="2"></rect><path class="accent" d="M8 3v4M16 3v4M4 10h16"></path><path class="fill" d="M12 17s-4-2.3-4-5a2.2 2.2 0 0 1 4-1.2A2.2 2.2 0 0 1 16 12c0 2.7-4 5-4 5Z"></path></svg>`,
  triage: `<svg viewBox="0 0 24 24"><path class="main" d="M6 4v6a4 4 0 0 0 8 0V4"></path><path class="accent" d="M14 10c0 5 1.8 8 4 8a3 3 0 1 0-3-3"></path><path class="accent" d="M8 4H5M15 4h-3"></path><circle class="fill" cx="18" cy="15" r="2"></circle></svg>`,
  chat: `<svg viewBox="0 0 24 24"><path class="main" d="M5 7a6 6 0 0 1 6-4h2a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H9l-4 3v-5a6 6 0 0 1-1-4V9"></path><circle class="fill" cx="9" cy="10" r="1.2"></circle><circle class="fill" cx="13" cy="10" r="1.2"></circle><path class="accent" d="M9 14h5"></path></svg>`,
  history: `<svg viewBox="0 0 24 24"><path class="main" d="M4 12a8 8 0 1 0 3-6.2"></path><path class="accent" d="M4 4v5h5M12 8v5l4 2"></path></svg>`,
  queue: `<svg viewBox="0 0 24 24"><path class="main" d="M8 6h12M8 12h12M8 18h12"></path><path class="accent" d="M4 6l1 1 2-3M4 12l1 1 2-3M4 18l1 1 2-3"></path></svg>`,
  logo: `<svg viewBox="0 0 24 24"><path class="main" d="M12 3c3.6 2.2 6.6 2.6 8 2.6v5.9c0 4.6-3 7.7-8 9.5-5-1.8-8-4.9-8-9.5V5.6c1.4 0 4.4-.4 8-2.6Z"></path><path class="accent" d="M12 8v7M8.5 11.5h7"></path><circle class="fill" cx="17.5" cy="6.5" r="1.7"></circle></svg>`,
  chart: `<svg viewBox="0 0 24 24"><path class="main" d="M4 19V5"></path><path class="main" d="M4 19h16"></path><path class="accent" d="M7 16l3-5 3 3 4-7"></path><circle class="fill" cx="10" cy="11" r="1.7"></circle><circle class="fill" cx="17" cy="7" r="1.7"></circle></svg>`,
  user: `<svg viewBox="0 0 24 24"><circle class="main" cx="12" cy="8" r="4"></circle><path class="accent" d="M5 21c1.2-4 3.5-6 7-6s5.8 2 7 6"></path></svg>`,
  id: `<svg viewBox="0 0 24 24"><rect class="main" x="4" y="5" width="16" height="14" rx="2"></rect><circle class="fill" cx="9" cy="11" r="2"></circle><path class="accent" d="M13 10h4M13 14h3M7 16c.6-1.2 1.3-1.8 2-1.8s1.4.6 2 1.8"></path></svg>`,
  gender: `<svg viewBox="0 0 24 24"><circle class="main" cx="9" cy="9" r="4"></circle><path class="accent" d="M12 6l5-5M14 1h3v3M9 13v7M6 17h6"></path></svg>`,
  birthday: `<svg viewBox="0 0 24 24"><path class="main" d="M6 21h12"></path><path class="main" d="M7 21v-8h10v8"></path><path class="accent" d="M8 13c1.2 1 2.6 1 4 0s2.8-1 4 0"></path><path class="accent" d="M10 9c-1-1.2 1-2 0-3.3M14 9c-1-1.2 1-2 0-3.3"></path></svg>`,
  symptom: `<svg viewBox="0 0 24 24"><path class="main" d="M7 20h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3Z"></path><path class="accent" d="M8 12h3l1.5-4 3 8 1-4H20"></path></svg>`,
  calendar: `<svg viewBox="0 0 24 24"><rect class="main" x="4" y="5" width="16" height="15" rx="2"></rect><path class="accent" d="M8 3v4M16 3v4M4 10h16"></path><circle class="fill" cx="9" cy="14" r="1.2"></circle><circle class="fill" cx="14" cy="17" r="1.2"></circle></svg>`,
  clock: `<svg viewBox="0 0 24 24"><circle class="main" cx="12" cy="12" r="8"></circle><path class="accent" d="M12 7v5l3.5 2"></path><circle class="fill" cx="12" cy="12" r="1.4"></circle></svg>`,
  doctor: `<svg viewBox="0 0 24 24"><circle class="main" cx="12" cy="7" r="3"></circle><path class="main" d="M5 21c1-5 3.3-8 7-8s6 3 7 8"></path><path class="accent" d="M12 16v4M10 18h4"></path></svg>`
};

const symptomIcons = {
  BP: `<svg viewBox="0 0 24 24"><path class="main" d="M4 13h4l2-5 4 10 2-5h4"></path><path class="accent" d="M6 19h12"></path><circle class="fill" cx="12" cy="8" r="2"></circle></svg>`,
  ABD: `<svg viewBox="0 0 24 24"><path class="main" d="M9 4c-2 2-3 4.3-3 7a7 7 0 0 0 12 5"></path><path class="main" d="M15 4c2 2 3 4.3 3 7 0 3.7-2.6 6.4-6 7"></path><path class="accent" d="M9 10c2-2 4-2 6 0M9 14c1.8 1.5 4.2 1.5 6 0"></path></svg>`,
  JNT: `<svg viewBox="0 0 24 24"><circle class="main" cx="8" cy="8" r="4"></circle><circle class="main" cx="16" cy="16" r="4"></circle><path class="accent" d="M11 11l2 2M5 16l3-3M16 5l-3 3"></path></svg>`,
  CHE: `<svg viewBox="0 0 24 24"><path class="main" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"></path><path class="accent" d="M7 12h3l1.3-3 2.4 6 1-3H18"></path></svg>`,
  NEU: `<svg viewBox="0 0 24 24"><path class="main" d="M8 18a5 5 0 0 1-2-9.6A5 5 0 0 1 15.5 6 4.5 4.5 0 0 1 19 13a4.8 4.8 0 0 1-5 5H8Z"></path><path class="accent" d="M9 11h6M10 15h4"></path><circle class="fill" cx="16.5" cy="9" r="1.5"></circle></svg>`,
  END: `<svg viewBox="0 0 24 24"><path class="main" d="M12 3v18"></path><path class="main" d="M7 7h10M6 13h12M8 19h8"></path><path class="accent" d="M5 9c-2 3 0 5 3 4M19 9c2 3 0 5-3 4"></path></svg>`,
  ENT: `<svg viewBox="0 0 24 24"><path class="main" d="M8 11a4 4 0 1 1 7.5 2c-.8 1.2-2.5 1.8-2.5 3.5a2.5 2.5 0 0 1-5 0"></path><path class="accent" d="M9 5c2-2 5-2 7 0M5 11c1-2 2-3 3-4"></path></svg>`,
  TMP: `<svg viewBox="0 0 24 24"><path class="main" d="M10 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z"></path><path class="accent" d="M13 6v7"></path><circle class="fill" cx="13" cy="17" r="2.2"></circle></svg>`,
  FLU: `<svg viewBox="0 0 24 24"><path class="main" d="M6 15c4-3 8-3 12 0"></path><path class="main" d="M9 19c2-1.2 4-1.2 6 0"></path><path class="accent" d="M8 6l3 3M11 6 8 9M16 5v5M13.5 7.5h5"></path></svg>`,
  LSP: `<svg viewBox="0 0 24 24"><path class="main" d="M12 3c-2 3-2 5 0 8s2 5 0 10"></path><path class="accent" d="M8 7h8M8 12h8M8 17h8"></path></svg>`,
  ORT: `<svg viewBox="0 0 24 24"><path class="main" d="M7 7l10 10"></path><path class="main" d="M14 4l6 6-4 4-6-6 4-4Z"></path><path class="accent" d="M4 14l6 6 4-4-6-6-4 4Z"></path></svg>`,
  CSP: `<svg viewBox="0 0 24 24"><path class="main" d="M14 3c-3 2-4 5-2 8s1 6-2 10"></path><path class="accent" d="M8 6h7M9 11h7M7 16h7"></path></svg>`,
  GI: `<svg viewBox="0 0 24 24"><path class="main" d="M9 4c4 0 7 3 7 7v5a4 4 0 0 1-8 0v-1"></path><path class="accent" d="M9 4v7c0 2 1 3 3 3h4"></path></svg>`,
  PSY: `<svg viewBox="0 0 24 24"><path class="main" d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"></path><path class="accent" d="M9 12h6M10 15h4"></path></svg>`
};

const defaultDiseaseInfo = {
  Hypertension: { keyword: "High BP", risk: "74%", icon: "BP" },
  "Abdominal Pain / GI Discomfort": { keyword: "Abdominal pain", risk: "56%", icon: "ABD" },
  "Joint Pain": { keyword: "Joint pain", risk: "49%", icon: "JNT" },
  "Chest Pain / Chest Tightness": { keyword: "Chest pain", risk: "82%", icon: "CHE" },
  "Headache / Dizziness": { keyword: "Headache", risk: "57%", icon: "NEU" },
  "Urinary System Discomfort": { keyword: "Urinary pain", risk: "43%", icon: "URN" },
  "Respiratory Infection / Cold": { keyword: "Cold / cough", risk: "52%", icon: "FLU" },
  "Fever Evaluation": { keyword: "Fever", risk: "60%", icon: "TMP" },
  Gastritis: { keyword: "Stomach discomfort", risk: "39%", icon: "GI" },
  "Depression / Anxiety": { keyword: "Low mood", risk: "58%", icon: "PSY" }
};

function countBy(items, key) {
  return items.reduce((map, item) => {
    const value = typeof key === "function" ? key(item) : item[key];
    if (!value && value !== 0) return map;
    map[value] = (map[value] || 0) + 1;
    return map;
  }, {});
}

function topEntries(map, limit = 6) {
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

function truncate(text, size = 16) {
  const value = String(text || "None");
  return value.length > size ? `${value.slice(0, size)}...` : value;
}

function displayText(value, fallback = "Unknown") {
  return value || fallback;
}

function displayCaseDescription(row) {
  return `${row?.type || "Unknown"} consultation sample`;
}

function dateAfter(days = 1) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

createApp({
  data() {
    return {
      activePage: "home",
      now: "",
      cases: [],
      tableRows: [],
      tableTotal: 0,
      query: "",
      selectedType: "All",
      selectedDepartment: "All",
      selectedGender: "All",
      filterOptions: {
        diseaseTypes: ["All"],
        departments: ["All"],
        genders: ["All"]
      },
      page: 1,
      pageSize: 8,
      rotatingIndex: 0,
      miniStart: 0,
      chartSwitching: false,
      tableLoading: false,
      apiError: "",
      dataSource: "",
      aiChatEnabled: false,
      aiChatModel: "",
      systemMessage: "",
      importMessage: "Preparing case data sample...",
      displayStats: {
        total: 0,
        diseaseCount: 0,
        maxAge: 0,
        minAge: 0,
        femalePercent: 0,
        avgHeight: 0,
        avgWeight: 0
      },
      diseaseInfo: defaultDiseaseInfo,
      icons: titleIcons,
      charts: {},
      appointmentForm: {
        username: "",
        idCard: "",
        gender: "",
        age: "",
        phone: "",
        symptoms: "",
        department: "",
        date: "",
        time: "",
        doctorName: ""
      },
      appointmentTimes: ["08:30", "09:00", "09:30", "10:00", "10:30", "14:00", "14:30", "15:00", "15:30", "16:00"],
      triageResult: null,
      triageLoading: false,
      appointmentLoading: false,
      deletingAppointmentId: null,
      deletingConsultationId: null,
      appointmentMessage: "",
      appointments: [],
      aiQuestion: "",
      aiResult: null,
      consultLoading: false,
      consultations: [],
      chatMessages: [
        {
          id: "hello",
          role: "assistant",
          content: "Welcome to MedInsight triage. Describe your symptoms in plain English and I will suggest departments, risk level, and next-step care guidance."
        }
      ],
      typeTimer: null,
      isTyping: false
    };
  },
  computed: {
    diseaseTypes() {
      return this.filterOptions.diseaseTypes?.length ? this.filterOptions.diseaseTypes : ["All", ...Object.keys(countBy(this.cases, "type"))];
    },
    departmentOptions() {
      return this.filterOptions.departments?.length ? this.filterOptions.departments : ["All", ...Object.keys(countBy(this.cases, "department"))];
    },
    genderOptions() {
      return this.filterOptions.genders?.length ? this.filterOptions.genders : ["All", ...Object.keys(countBy(this.cases, "gender"))];
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.tableTotal / this.pageSize));
    },
    stats() {
      const diseases = countBy(this.cases, "type");
      const departments = countBy(this.cases, "department");
      const ages = this.cases.map((item) => Number(item.age)).filter(Number.isFinite);
      const topDisease = topEntries(diseases, 1)[0] || ["-", 0];
      const topDepartment = topEntries(departments, 1)[0] || ["-", 0];
      const female = this.cases.filter((item) => item.gender === "Female").length;
      return {
        total: this.cases.length,
        diseaseCount: Object.keys(diseases).length,
        topDisease: topDisease[0],
        topDepartment: topDepartment[0],
        maxAge: ages.length ? Math.max(...ages) : 0,
        minAge: ages.length ? Math.min(...ages) : 0,
        femalePercent: this.cases.length ? Math.round((female / this.cases.length) * 100) : 0,
        avgHeight: average(this.cases, "height"),
        avgWeight: average(this.cases, "weight")
      };
    },
    dataSourceLabel() {
      if (this.dataSource === "sql") return `SQL dataset (${this.cases.length} cases)`;
      return "No case data loaded";
    },
    miniRows() {
      if (!this.cases.length) return [];
      return Array.from({ length: Math.min(5, this.cases.length) }, (_, index) => {
        const row = this.cases[(this.miniStart + index) % this.cases.length];
        return { ...row, rollKey: `case-${row.id}` };
      });
    },
    keywords() {
      return topEntries(countBy(this.cases, "type"), 6).map(([name, value], index) => ({
        name,
        value,
        size: [34, 27, 24, 21, 18, 16][index] || 16
      }));
    },
    topAiCards() {
      const counts = topEntries(countBy(this.cases, "type"), 6);
      const source = counts.length ? counts : Object.keys(this.diseaseInfo).slice(0, 6).map((name) => [name, 0]);
      return source.map(([name, value]) => {
        const info = this.diseaseInfo[name] || { keyword: name, risk: "50%", icon: "AI" };
        return {
          name,
          displayName: name,
          value,
          ...info,
          iconSvg: symptomIcons[info.icon] || titleIcons.disease
        };
      });
    },
    appointmentRows() {
      return this.appointments.slice(0, 8);
    },
    consultationRows() {
      return this.consultations.slice(0, 4);
    }
  },
  watch: {
    cases: {
      handler() {
        this.miniStart = 0;
        this.animateDisplayStats(this.stats);
        nextTick(() => this.renderCharts());
      },
      deep: true
    },
    stats: {
      handler(value) {
        this.animateDisplayStats(value);
      },
      deep: true
    },
    activePage(page) {
      if (page === "table") this.loadTableCases();
      if (page === "predict") {
        this.loadAppointments();
        this.loadConsultations();
      }
      nextTick(() => {
        this.renderCharts();
        refreshCardInteractions();
      });
    },
    selectedType() {
      this.resetTableAndLoad();
    },
    selectedDepartment() {
      this.resetTableAndLoad();
    },
    selectedGender() {
      this.resetTableAndLoad();
    },
    query() {
      this.resetTableAndLoad();
    },
    page() {
      this.loadTableCases();
    }
  },
  mounted() {
    initSceneEffects();
    initCardInteractions();
    this.tick();
    this.bootstrap();
    setInterval(this.tick, 1000);
    window.addEventListener("resize", this.resizeCharts);
    setInterval(() => this.rollMiniRows(), 1200);
    setInterval(() => this.switchRotatingChart(), 3600);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.resizeCharts);
    if (this.typeTimer) window.clearInterval(this.typeTimer);
  },
  methods: {
    updateChatWelcome() {
      const hello = this.chatMessages.find((m) => m.id === "hello");
      if (!hello) return;
      const base =
        "Describe your symptoms in plain English. I will suggest departments, risk level, and next-step care guidance based on this project's triage knowledge base.";
      hello.content = this.aiChatEnabled
        ? `Welcome to MedInsight triage (OpenAI ${this.aiChatModel || "GPT"} + rule-engine grounding). ${base}`
        : `Welcome to MedInsight triage (built-in rule engine). ${base}`;
    },
    async request(path, options = {}) {
      const response = await fetch(path, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {})
        }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Request failed");
      return data;
    },
    async bootstrap() {
      try {
        const health = await this.request("/api/health");
        this.dataSource = health.dataSource || "";
        this.aiChatEnabled = Boolean(health.aiChat?.enabled);
        this.aiChatModel = health.aiChat?.model || "";
        this.updateChatWelcome();
        this.systemMessage = health.message || "";
        const stats = await this.request("/api/stats");
        if (stats.aiKnowledge) {
          this.diseaseInfo = Object.fromEntries(
            Object.entries(stats.aiKnowledge).map(([name, info]) => [
              name,
              { keyword: info.keyword || name, risk: info.risk || "50%", icon: info.icon || "AI" }
            ])
          );
        }
        await this.loadCases();
        await Promise.all([this.loadTableCases(), this.loadAppointments(), this.loadConsultations()]);
        nextTick(() => refreshCardInteractions());
      } catch (error) {
        this.apiError = error.message;
        this.importMessage = "Backend connection failed. Please make sure the Node service is running.";
      }
    },
    animateDisplayStats(target) {
      const keys = ["total", "diseaseCount", "maxAge", "minAge", "femalePercent", "avgHeight", "avgWeight"];
      const from = { ...this.displayStats };
      const start = performance.now();
      const duration = 680;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        keys.forEach((key) => {
          const a = Number(from[key]) || 0;
          const b = Number(target[key]) || 0;
          this.displayStats[key] = Math.round(a + (b - a) * ease);
        });
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    async loadCases() {
      const data = await this.request("/api/cases?page=1&pageSize=1000");
      this.cases = data.records || [];
      this.dataSource = data.dataSource || this.dataSource;
      this.filterOptions = data.filters || this.filterOptions;
      const label = "Case sample";
      this.importMessage = `${label} ready: ${data.total || this.cases.length} records`;
    },
    async loadTableCases() {
      this.tableLoading = true;
      try {
        const params = new URLSearchParams({
          page: String(this.page),
          pageSize: String(this.pageSize),
          type: this.selectedType,
          department: this.selectedDepartment,
          gender: this.selectedGender,
          q: this.query
        });
        const data = await this.request(`/api/cases?${params.toString()}`);
        this.tableRows = data.records || [];
        this.tableTotal = data.total || 0;
        this.filterOptions = data.filters || this.filterOptions;
      } catch (error) {
        this.apiError = error.message;
      } finally {
        this.tableLoading = false;
      }
    },
    async reloadBackendData() {
      this.importMessage = "Refreshing case sample...";
      try {
        const data = await this.request("/api/reload", { method: "POST", body: "{}" });
        this.importMessage = data.message || "Case sample refreshed";
        await this.loadCases();
        await this.loadTableCases();
      } catch (error) {
        this.importMessage = error.message;
      }
    },
    resetTableAndLoad() {
      if (this.page !== 1) {
        this.page = 1;
        return;
      }
      this.loadTableCases();
    },
    tick() {
      const date = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      this.now = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    },
    chart(refName) {
      const el = this.$refs[refName];
      if (!el || !window.echarts) return null;
      if (!this.charts[refName]) this.charts[refName] = echarts.init(el);
      return this.charts[refName];
    },
    renderCharts() {
      if (!window.echarts || !this.cases.length) return;
      this.renderAgeChart();
      this.renderDiseaseChart();
      this.renderDepartmentChart();
      this.renderGenderCharts();
      this.renderRotatingChart();
      this.resizeCharts();
    },
    renderAgeChart() {
      const chart = this.chart("ageChart");
      if (!chart) return;
      const ageOrder = ["0-10", "10-20", "20-30", "30-40", "40-50", "50-60", "60+"];
      const counts = countBy(this.cases, (item) => ageGroup(item.age));
      chart.setOption({
        color: palette,
        tooltip: { trigger: "item" },
        legend: { orient: "vertical", left: 6, top: 6, textStyle: { color: "#496177" }, itemWidth: 10, itemHeight: 10 },
        series: [{
          type: "pie",
          radius: ["24%", "62%"],
          center: ["62%", "54%"],
          roseType: "area",
          label: { color: "#4a6072", fontWeight: 700 },
          labelLine: { lineStyle: { color: "#8ab9d6" } },
          data: ageOrder.map((name) => ({ name, value: counts[name] || 0 })).filter((item) => item.value)
        }]
      });
    },
    renderDiseaseChart() {
      const chart = this.chart("diseaseChart");
      if (!chart) return;
      const entries = topEntries(countBy(this.cases, "type"), 6).reverse();
      const fullNames = entries.map(([name]) => name);
      chart.setOption({
        grid: { left: 200, right: 48, top: 22, bottom: 28 },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "rgba(56, 120, 168, .14)" } },
          axisLabel: { color: "#4a6b85" }
        },
        yAxis: {
          type: "category",
          data: fullNames.map((name) => abbreviateChartLabel(name, 22)),
          axisLabel: { color: "#4a6278", fontWeight: 700, width: 188, overflow: "truncate", fontSize: 11 },
          axisLine: { show: false },
          axisTick: { show: false }
        },
        tooltip: { trigger: "axis", confine: true, formatter: axisTooltipFormatter(fullNames) },
        series: [{
          type: "bar",
          barWidth: 13,
          data: entries.map(([, value]) => value),
          label: { show: true, position: "right", color: "#1a4a6b", fontWeight: 700 },
          itemStyle: { borderRadius: 8, color: pinkBarGradientH() }
        }]
      });
    },
    renderDepartmentChart() {
      const chart = this.chart("departmentChart");
      if (!chart) return;
      const entries = topEntries(countBy(this.cases, "department"), 5);
      chart.setOption({
        color: ["#42a5f5", "#26c6da", "#66bb6a", "#ffa726", "#f48fb1"],
        tooltip: { trigger: "item" },
        legend: { orient: "vertical", left: 6, top: "center", textStyle: { color: "#51677c", fontWeight: 700 } },
        series: [{
          type: "pie",
          radius: ["38%", "66%"],
          center: ["68%", "52%"],
          startAngle: 210,
          label: { show: false },
          data: entries.map(([name, value]) => ({ name, value }))
        }]
      });
    },
    renderGenderCharts() {
      const femaleChart = this.chart("femaleChart");
      const maleChart = this.chart("maleChart");
      if (!femaleChart || !maleChart) return;
      const counts = countBy(this.cases, "gender");
      const total = this.cases.length || 1;
      const makeOption = (name, value, color) => ({
        color: [color, "#e7eef7"],
        series: [{
          type: "pie",
          radius: ["48%", "72%"],
          label: { show: true, position: "center", formatter: `${Math.round((value / total) * 100)}%\n${name}`, color: "#4c6478", fontWeight: 800 },
          data: [
            { value, name },
            { value: total - value, name: "Other", itemStyle: { opacity: 0.9 } }
          ]
        }]
      });
      femaleChart.setOption(makeOption("Female", counts.Female || 0, "#f48fb1"));
      maleChart.setOption(makeOption("Male", counts.Male || 0, "#42a5f5"));
    },
    renderRotatingChart() {
      const chart = this.chart("rotatingChart");
      if (!chart) return;
      const diseaseMap = countBy(this.cases, "type");
      const names = topEntries(diseaseMap, 6).map(([name]) => name);
      const datasets = [
        {
          title: "Average Height and Weight",
          barName: "Weight",
          lineName: "Height",
          bar: names.map((name) => average(this.cases.filter((item) => item.type === name), "weight")),
          line: names.map((name) => average(this.cases.filter((item) => item.type === name), "height"))
        },
        {
          title: "Disease Case Count",
          barName: "Cases",
          lineName: "Average Age",
          bar: names.map((name) => diseaseMap[name] || 0),
          line: names.map((name) => average(this.cases.filter((item) => item.type === name), "age"))
        },
        {
          title: "Department Visit Trend",
          barName: "Cases",
          lineName: "Average Weight",
          bar: names.map((name) => this.cases.filter((item) => item.type === name).length),
          line: names.map((name) => average(this.cases.filter((item) => item.type === name), "weight"))
        }
      ];
      const current = datasets[this.rotatingIndex];
      const shortLabels = names.map((name) => abbreviateChartLabel(name, 14));
      chart.setOption({
        title: { text: current.title, left: "center", top: 4, textStyle: { color: "#2f5f7a", fontSize: 16, fontWeight: 800 } },
        color: ["#42a5f5", "#212121"],
        tooltip: { trigger: "axis", confine: true, formatter: axisTooltipFormatter(names) },
        legend: { top: 34, textStyle: { color: "#4a6b85" } },
        grid: { left: 52, right: 52, top: 82, bottom: 86 },
        xAxis: {
          type: "category",
          data: shortLabels,
          axisLabel: {
            color: "#2a4f6a",
            interval: 0,
            rotate: 38,
            margin: 18,
            fontSize: 11,
            lineHeight: 14,
            width: 78,
            overflow: "truncate"
          },
          axisTick: { alignWithLabel: true },
          axisLine: { lineStyle: { color: "rgba(56, 130, 175, .35)" } }
        },
        yAxis: [
          { type: "value", axisLabel: { color: "#4a6b85" }, splitLine: { lineStyle: { color: "rgba(56, 130, 175, .12)" } } },
          { type: "value", axisLabel: { color: "#4a6b85" }, splitLine: { show: false } }
        ],
        series: [
          {
            name: current.barName,
            type: "bar",
            barWidth: 36,
            data: current.bar,
            itemStyle: { borderRadius: [8, 8, 0, 0], color: pinkBarGradient() },
            animationDurationUpdate: 900
          },
          {
            name: current.lineName,
            type: "line",
            yAxisIndex: 1,
            data: current.line,
            ...lineSeriesStyle,
            animationDurationUpdate: 900
          }
        ]
      });
    },
    resizeCharts() {
      Object.values(this.charts).forEach((chart) => chart.resize());
    },
    rollMiniRows() {
      if (this.activePage !== "home" || this.cases.length <= 5) return;
      this.miniStart = (this.miniStart + 1) % this.cases.length;
    },
    switchRotatingChart() {
      if (this.activePage !== "home" || !this.cases.length) return;
      this.chartSwitching = true;
      window.setTimeout(() => {
        this.rotatingIndex = (this.rotatingIndex + 1) % 3;
        this.renderRotatingChart();
        nextTick(() => {
          this.chartSwitching = false;
          this.resizeCharts();
          window.setTimeout(() => this.resizeCharts(), 120);
        });
      }, 360);
    },
    nextPage() {
      this.page = Math.min(this.totalPages, this.page + 1);
    },
    prevPage() {
      this.page = Math.max(1, this.page - 1);
    },
    async runTriage() {
      if (!this.appointmentForm.symptoms.trim()) {
        this.appointmentMessage = "Please enter symptoms before asking AI to recommend a department.";
        return;
      }
      this.triageLoading = true;
      this.appointmentMessage = "";
      try {
        const result = await this.request("/api/ai/triage", {
          method: "POST",
          body: JSON.stringify({
            symptoms: this.appointmentForm.symptoms,
            age: this.appointmentForm.age,
            gender: this.appointmentForm.gender,
            diseaseType: this.selectedType !== "All" ? this.selectedType : ""
          })
        });
        this.triageResult = result;
      } catch (error) {
        this.appointmentMessage = error.message;
      } finally {
        this.triageLoading = false;
      }
    },
    async submitAppointment() {
      this.appointmentLoading = true;
      this.appointmentMessage = "";
      try {
        const data = await this.request("/api/appointments", {
          method: "POST",
          body: JSON.stringify(this.appointmentForm)
        });
        const successMessage = `${data.message}: ${data.appointment.date} ${data.appointment.time}, ${data.appointment.department}, queue No. ${data.appointment.queueNo}`;
        await this.loadAppointments();
        this.resetAppointmentForm();
        this.triageResult = null;
        this.appointmentMessage = successMessage;
      } catch (error) {
        this.appointmentMessage = error.message;
      } finally {
        this.appointmentLoading = false;
      }
    },
    resetAppointmentForm() {
      this.appointmentForm = {
        username: "",
        idCard: "",
        gender: "",
        age: "",
        phone: "",
        symptoms: "",
        department: "",
        date: "",
        time: "",
        doctorName: ""
      };
    },
    async loadAppointments() {
      try {
        const data = await this.request("/api/appointments");
        this.appointments = data.records || [];
      } catch (error) {
        this.apiError = error.message;
      }
    },
    async deleteAppointment(item) {
      if (!item?.id || this.deletingAppointmentId) return;
      const ok = window.confirm(`Delete appointment record #${item.id}?`);
      if (!ok) return;

      this.deletingAppointmentId = item.id;
      this.appointmentMessage = "";
      try {
        const data = await this.request(`/api/appointments/${item.id}`, {
          method: "DELETE"
        });
        this.appointments = data.records || [];
        this.appointmentMessage = data.message || "Appointment record deleted.";
      } catch (error) {
        this.appointmentMessage = error.message;
      } finally {
        this.deletingAppointmentId = null;
      }
    },
    async askAi() {
      const question = this.aiQuestion.trim();
      if (!question || this.consultLoading) return;
      this.consultLoading = true;
      this.chatMessages.push({
        id: `user-${Date.now()}`,
        role: "user",
        content: question
      });
      this.aiQuestion = "";
      try {
        const record = await this.request("/api/ai/consult", {
          method: "POST",
          body: JSON.stringify({
            question,
            patientName: this.appointmentForm.username,
            age: this.appointmentForm.age,
            gender: this.appointmentForm.gender
          })
        });
        this.aiResult = record.result;
        this.triageResult = record.result;
        const assistantMessage = {
          id: `assistant-${record.id}-${Date.now()}`,
          role: "assistant",
          content: ""
        };
        this.chatMessages.push(assistantMessage);
        this.typeAnswer(record.result.answer, assistantMessage);
        await this.loadConsultations();
      } catch (error) {
        this.aiResult = { answer: error.message, riskLevel: "Notice", recommendedDepartments: [] };
        this.chatMessages.push({
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          content: error.message
        });
      } finally {
        this.consultLoading = false;
      }
    },
    typeAnswer(text, target) {
      if (this.typeTimer) window.clearInterval(this.typeTimer);
      const source = String(text || "");
      let index = 0;
      target.content = "";
      this.isTyping = true;
      this.typeTimer = window.setInterval(() => {
        index += 1;
        target.content = source.slice(0, index);
        if (index >= source.length) {
          window.clearInterval(this.typeTimer);
          this.typeTimer = null;
          this.isTyping = false;
        }
      }, 22);
    },
    async loadConsultations() {
      try {
        const data = await this.request("/api/consultations");
        this.consultations = data.records || [];
      } catch (error) {
        this.apiError = error.message;
      }
    },
    async deleteConsultation(item) {
      if (!item?.id || this.deletingConsultationId) return;
      const ok = window.confirm(`Delete consultation record #${item.id}?`);
      if (!ok) return;

      this.deletingConsultationId = item.id;
      try {
        const data = await this.request(`/api/consultations/${item.id}`, {
          method: "DELETE"
        });
        this.consultations = data.records || [];
        this.appointmentMessage = data.message || "Consultation record deleted.";
      } catch (error) {
        this.appointmentMessage = error.message;
      } finally {
        this.deletingConsultationId = null;
      }
    },
    chooseDepartment(department) {
      this.appointmentForm.department = department;
    },
    chooseDoctor(doctor) {
      this.appointmentForm.department = doctor.department;
      this.appointmentForm.doctorName = doctor.doctorName || "";
    },
    statusClass(status) {
      if (status === "Emergency Priority" || status === "High Risk") return "urgent";
      if (status === "Pending" || status === "Medium Risk") return "pending";
      return "booked";
    },
    truncate,
    displayText,
    displayCaseDescription,
    formatDateTime
  },
  template: `
    <div class="app-shell">
      <div class="soft-grid"></div>
      <div class="aurora-layer"></div>
      <div class="medical-orbit orbit-a"></div>
      <div class="medical-orbit orbit-b"></div>
      <div class="pulse-line"></div>

      <header class="topbar">
        <div class="brand">
          <span class="brand-icon icon-logo pulse-logo" aria-hidden="true" v-html="icons.logo"></span>
          <div class="brand-copy">
            <h1>MedInsight Studio</h1>
            <small>Clinical data analytics &amp; rule-based triage</small>
          </div>
        </div>
        <nav class="nav-tabs">
          <button :class="{ active: activePage === 'home' }" @click="activePage = 'home'">Dashboard</button>
          <button :class="{ active: activePage === 'predict' }" @click="activePage = 'predict'">AI Triage / Booking</button>
          <button :class="{ active: activePage === 'table' }" @click="activePage = 'table'">Case Table</button>
        </nav>
        <div class="topbar-meta">
          <span class="data-pill" :class="dataSource">{{ dataSourceLabel }}</span>
          <div class="clock">{{ now }}</div>
        </div>
      </header>

      <div v-if="systemMessage && dataSource !== 'sql'" class="system-banner">{{ systemMessage }}</div>
      <div v-if="apiError" class="api-error">{{ apiError }}</div>

      <div class="feature-ribbon" v-show="activePage === 'home'">
        <span>Keyword triage engine</span>
        <span>ECharts case analytics</span>
        <span>Live appointment queue</span>
        <span>Risk-aware routing</span>
      </div>

      <main class="dashboard" v-show="activePage === 'home'">
        <div class="screen-title">
          <span class="title-line"></span>
          <strong>
            <span class="module-icon icon-chart" aria-hidden="true" v-html="icons.chart"></span>
            <span>Visualization Platform</span>
            <span class="module-icon icon-chart" aria-hidden="true" v-html="icons.chart"></span>
          </strong>
          <span class="title-line"></span>
        </div>

        <section class="panel panel-age">
          <h2 class="title-with-icon"><span class="module-icon icon-age" aria-hidden="true" v-html="icons.age"></span>Age Group Distribution</h2>
          <div ref="ageChart" class="chart"></div>
        </section>

        <section class="panel panel-disease">
          <h2 class="title-with-icon"><span class="module-icon icon-disease" aria-hidden="true" v-html="icons.disease"></span>Disease Type Distribution</h2>
          <div ref="diseaseChart" class="chart"></div>
        </section>

        <section class="panel panel-table">
          <h2 class="title-with-icon"><span class="module-icon icon-cases" aria-hidden="true" v-html="icons.cases"></span>Case List</h2>
          <table>
            <colgroup>
              <col class="mini-col-id" />
              <col class="mini-col-type" />
              <col class="mini-col-gender" />
              <col class="mini-col-age" />
              <col class="mini-col-height" />
              <col class="mini-col-weight" />
              <col class="mini-col-duration" />
            </colgroup>
            <thead>
              <tr><th>ID</th><th>Type</th><th>Gender</th><th>Age</th><th>Height</th><th>Weight</th><th>Duration</th></tr>
            </thead>
            <transition-group tag="tbody" name="case-roll">
              <tr v-for="row in miniRows" :key="row.rollKey">
                <td>{{ row.id }}</td><td :title="row.type">{{ row.type }}</td><td>{{ row.gender }}</td><td>{{ row.age }}</td><td>{{ row.height || 'None' }}</td><td>{{ row.weight || 'None' }}</td><td>{{ row.illDuration || 'None' }}</td>
              </tr>
            </transition-group>
          </table>
        </section>

        <section class="center-info">
          <h2 class="title-with-icon"><span class="module-icon icon-overview" aria-hidden="true" v-html="icons.overview"></span>Case Data Overview</h2>
          <div class="stat-tiles">
            <div class="hex-card shimmer"><span>Total Cases</span><strong>{{ displayStats.total }}</strong></div>
            <div class="hex-card shimmer"><span>Disease Types</span><strong>{{ displayStats.diseaseCount }}</strong></div>
            <div class="hex-card shimmer"><span>Top Department</span><strong>{{ stats.topDepartment }}</strong></div>
            <div class="hex-card shimmer"><span>Max Age</span><strong>{{ displayStats.maxAge }}</strong></div>
            <div class="hex-card shimmer"><span>Min Age</span><strong>{{ displayStats.minAge }}</strong></div>
            <div class="hex-card shimmer"><span>Avg Height/Weight</span><strong>{{ displayStats.avgHeight }}/{{ displayStats.avgWeight }}</strong></div>
          </div>
          <div class="gender-block">
            <div ref="femaleChart" class="small-chart"></div>
            <div class="gender-core">
              <span>Gender Ratio</span>
              <strong>{{ displayStats.femalePercent }}%</strong>
              <small>Female share</small>
            </div>
            <div ref="maleChart" class="small-chart"></div>
          </div>
        </section>

        <section class="panel panel-department">
          <h2 class="title-with-icon"><span class="module-icon icon-department" aria-hidden="true" v-html="icons.department"></span>Department Donut Chart</h2>
          <div ref="departmentChart" class="chart"></div>
        </section>

        <section class="panel panel-keyword">
          <h2 class="title-with-icon"><span class="module-icon icon-keyword" aria-hidden="true" v-html="icons.keyword"></span>Disease Keyword Cloud</h2>
          <div class="keyword-cloud">
            <span v-for="item in keywords" :key="item.name" :style="{ fontSize: item.size + 'px' }">{{ diseaseInfo[item.name]?.keyword || item.name }}</span>
          </div>
        </section>

        <section class="panel panel-rotate" :class="{ 'chart-switching': chartSwitching }">
          <div ref="rotatingChart" class="chart rotate-chart"></div>
        </section>
      </main>

      <main class="table-view" v-show="activePage === 'table'">
        <section class="data-toolbar">
          <div>
            <h2 class="title-with-icon"><span class="module-icon icon-table" aria-hidden="true" v-html="icons.table"></span>Case Data Table</h2>
            <p>{{ importMessage }}</p>
          </div>
          <div class="toolbar-controls">
            <button class="import-btn" type="button" @click="reloadBackendData">Refresh Sample</button>
            <select v-model="selectedType">
              <option v-for="type in diseaseTypes" :key="type" :value="type">{{ type }}</option>
            </select>
            <select v-model="selectedDepartment">
              <option v-for="department in departmentOptions" :key="department" :value="department">{{ department }}</option>
            </select>
            <select v-model="selectedGender">
              <option v-for="gender in genderOptions" :key="gender" :value="gender">{{ gender }}</option>
            </select>
            <input v-model="query" placeholder="Search disease, doctor, hospital, or department" />
          </div>
        </section>

        <section class="data-summary" aria-label="Dynamic case table statistics">
          <div class="summary-card">
            <div class="summary-heading"><span class="summary-icon icon-cases" aria-hidden="true" v-html="icons.cases"></span><em>Total Cases</em></div>
            <strong>{{ stats.total }}</strong>
            <small>records</small>
          </div>
          <div class="summary-card">
            <div class="summary-heading"><span class="summary-icon icon-disease" aria-hidden="true" v-html="icons.disease"></span><em>Disease Types</em></div>
            <strong>{{ stats.diseaseCount }}</strong>
            <small>categories</small>
          </div>
          <div class="summary-card">
            <div class="summary-heading"><span class="summary-icon icon-keyword" aria-hidden="true" v-html="icons.keyword"></span><em>Top Disease</em></div>
            <strong>{{ stats.topDisease }}</strong>
            <small>top keyword</small>
          </div>
          <div class="summary-card">
            <div class="summary-heading"><span class="summary-icon icon-filter" aria-hidden="true" v-html="icons.filter"></span><em>Filtered</em></div>
            <strong>{{ tableTotal }}</strong>
            <small>matched</small>
          </div>
        </section>

        <section class="table-card animated-table-card">
          <div class="table-scroll" aria-label="Scrollable case table">
            <table class="full-table">
              <thead>
                <tr>
                  <th>#</th><th>Type</th><th>Gender</th><th>Age</th><th>Date</th><th>Description</th><th>Doctor</th><th>Hospital</th><th>Department</th><th>Link</th><th>Height</th><th>Weight</th><th>Duration</th><th>Allergy</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="tableLoading"><td colspan="14" class="empty-state">Loading case records...</td></tr>
                <tr v-else-if="!tableRows.length"><td colspan="14" class="empty-state">No matching case records</td></tr>
                <template v-else>
                  <tr
                    v-for="(row, index) in tableRows"
                    :key="page + '-' + selectedType + '-' + selectedDepartment + '-' + selectedGender + '-' + query + '-' + row.id"
                    class="case-row"
                    :style="{ animationDelay: (index * 70) + 'ms' }"
                  >
                    <td><span class="id-pill">{{ row.id }}</span></td>
                    <td>{{ row.type }}</td>
                    <td>{{ row.gender }}</td>
                    <td>{{ row.age }}</td>
                    <td>{{ row.time }}</td>
                    <td :title="displayCaseDescription(row)">{{ displayCaseDescription(row) }}</td>
                    <td :title="row.docName">{{ row.docName || 'Unknown Doctor' }}</td>
                    <td :title="row.docHospital">{{ row.docHospital || 'Unknown Hospital' }}</td>
                    <td>{{ row.department }}</td>
                    <td><a :href="row.detailUrl" target="_blank">https://...</a></td>
                    <td>{{ row.height || 'None' }}</td>
                    <td>{{ row.weight || 'None' }}</td>
                    <td>{{ row.illDuration || 'None' }}</td>
                    <td>{{ row.allergy || 'None' }}</td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
          <div class="pager">
            <button @click="prevPage" :disabled="page === 1">Previous</button>
            <span>{{ page }} / {{ totalPages }}, {{ tableTotal }} records</span>
            <button @click="nextPage" :disabled="page === totalPages">Next</button>
          </div>
        </section>
      </main>

      <main class="predict-view" v-show="activePage === 'predict'">
        <section class="predict-panel ai-workbench">
          <div class="predict-copy">
            <span class="section-kicker">Symptom-to-department workflow</span>
            <h2 class="title-with-icon"><span class="module-icon icon-booking" aria-hidden="true" v-html="icons.booking"></span>Online Triage and Appointment Booking</h2>
            <div class="ai-metrics">
              <div><strong>{{ stats.total }}</strong><span>Case Sample Size</span></div>
              <div><strong>{{ stats.diseaseCount }}</strong><span>Disease Types</span></div>
              <div><strong>{{ appointments.length }}</strong><span>Appointments</span></div>
            </div>
            <div class="triage-cards">
              <div v-for="item in topAiCards" :key="item.name">
                <span class="symptom-card-icon" aria-hidden="true" v-html="item.iconSvg"></span>
                <strong>{{ item.displayName }}</strong>
                <small>{{ item.keyword }} · Risk Heat {{ item.risk }}</small>
              </div>
            </div>
          </div>

          <form class="appointment-form" @submit.prevent="submitAppointment">
            <div class="form-row">
              <label><span class="form-label"><span class="field-icon icon-age" aria-hidden="true" v-html="icons.user"></span>Patient Name</span><input v-model="appointmentForm.username" placeholder="Enter patient name" /></label>
              <label><span class="form-label"><span class="field-icon icon-keyword" aria-hidden="true" v-html="icons.id"></span>ID Number</span><input v-model="appointmentForm.idCard" maxlength="18" placeholder="Enter ID number" /></label>
            </div>
            <div class="form-row">
              <label><span class="form-label"><span class="field-icon icon-chat" aria-hidden="true" v-html="icons.gender"></span>Gender</span><select v-model="appointmentForm.gender"><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option></select></label>
              <label><span class="form-label"><span class="field-icon icon-history" aria-hidden="true" v-html="icons.birthday"></span>Age</span><input v-model.number="appointmentForm.age" type="number" min="0" max="120" placeholder="Enter age" /></label>
            </div>
            <label><span class="form-label"><span class="field-icon icon-triage" aria-hidden="true" v-html="icons.symptom"></span>Symptom Description</span><textarea v-model="appointmentForm.symptoms" placeholder="Example: headache, fever, abdominal pain, joint pain, chest tightness"></textarea></label>
            <div class="form-row">
              <label><span class="form-label"><span class="field-icon icon-booking" aria-hidden="true" v-html="icons.calendar"></span>Appointment Date</span><input v-model="appointmentForm.date" type="date" /></label>
              <label><span class="form-label"><span class="field-icon icon-dashboard" aria-hidden="true" v-html="icons.clock"></span>Appointment Time</span><select v-model="appointmentForm.time"><option value="">Select</option><option v-for="time in appointmentTimes" :key="time">{{ time }}</option></select></label>
            </div>
            <div class="form-row">
              <label><span class="form-label"><span class="field-icon icon-department" aria-hidden="true" v-html="icons.department"></span>Recommended Department</span><select v-model="appointmentForm.department"><option value="">AI Recommendation</option><option v-for="department in departmentOptions.filter((item) => item !== 'All')" :key="department" :value="department">{{ department }}</option></select></label>
              <label><span class="form-label"><span class="field-icon icon-overview" aria-hidden="true" v-html="icons.doctor"></span>Doctor Name</span><input v-model="appointmentForm.doctorName" placeholder="Click a recommended doctor below" /></label>
            </div>
            <div class="form-actions">
              <button type="button" @click="runTriage" :disabled="triageLoading">{{ triageLoading ? 'AI analyzing' : 'Recommend Department' }}</button>
              <button type="submit" :disabled="appointmentLoading">{{ appointmentLoading ? 'Submitting' : 'Submit Appointment' }}</button>
            </div>
            <p v-if="appointmentMessage" class="appointment-success">{{ appointmentMessage }}</p>
          </form>
        </section>

        <section class="ai-result-panel ai-recommend-card" v-if="triageResult">
          <div class="result-title">
            <span :class="['risk-badge', statusClass(triageResult.riskLevel)]">{{ triageResult.riskLevel }}</span>
            <h2 class="title-with-icon"><span class="module-icon icon-triage" aria-hidden="true" v-html="icons.triage"></span>AI Triage Result: {{ triageResult.disease }}</h2>
            <strong>{{ triageResult.confidence }}%</strong>
          </div>
          <p v-if="triageResult.reasoning">{{ triageResult.reasoning }}</p>
          <p>{{ triageResult.advice }}</p>
          <p>{{ triageResult.warning }}</p>
          <div class="tag-row">
            <button v-for="department in triageResult.recommendedDepartments" :key="department" type="button" @click="chooseDepartment(department)">{{ department }}</button>
          </div>
          <div class="doctor-list" v-if="triageResult.doctors?.length">
            <button v-for="(doctor, index) in triageResult.doctors" :key="doctor.doctorName + doctor.hospital" type="button" @click="chooseDoctor(doctor, index)">
              <strong>{{ doctor.doctorName }}</strong>
              <span>{{ doctor.department }} · {{ doctor.cases }} similar cases</span>
              <small>{{ doctor.hospital }}</small>
            </button>
          </div>
          <small>{{ triageResult.disclaimer }}</small>
        </section>

        <section class="consult-panel">
          <div class="consult-box">
            <h2 class="title-with-icon">
              <span class="module-icon icon-chat" aria-hidden="true" v-html="icons.chat"></span>
              AI Medical Chat
              <span v-if="aiChatEnabled" class="ai-provider-pill">GPT · {{ aiChatModel }}</span>
            </h2>
            <div class="chat-window">
              <div v-for="message in chatMessages" :key="message.id" :class="['chat-message', message.role]">
                <div class="chat-avatar" :aria-label="message.role === 'user' ? 'User avatar' : 'AI robot avatar'">
                  <svg v-if="message.role === 'assistant'" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="5" y="8" width="14" height="10" rx="4"></rect>
                    <path d="M12 5v3"></path>
                    <path d="M9 5h6"></path>
                    <circle cx="9.5" cy="13" r="1"></circle>
                    <circle cx="14.5" cy="13" r="1"></circle>
                    <path d="M9 17h6"></path>
                  </svg>
                  <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4"></circle>
                    <path d="M5 21c1.2-4 3.5-6 7-6s5.8 2 7 6"></path>
                  </svg>
                </div>
                <div class="chat-bubble">{{ message.content }}<span v-if="isTyping && message === chatMessages[chatMessages.length - 1] && message.role === 'assistant'" class="typing-cursor"></span></div>
              </div>
            </div>
            <div class="chat-input-row">
              <textarea v-model="aiQuestion" placeholder="Enter symptoms or a health question, e.g. My head hurts, which department should I visit?" @keydown.enter.exact.prevent="askAi"></textarea>
              <button type="button" @click="askAi" :disabled="consultLoading || isTyping || !aiQuestion.trim()">{{ consultLoading || isTyping ? 'Generating' : 'Send' }}</button>
            </div>
          </div>
          <div class="consult-history">
            <h2 class="title-with-icon"><span class="module-icon icon-history" aria-hidden="true" v-html="icons.history"></span>Chat History</h2>
            <div v-for="item in consultationRows" :key="item.id" class="history-item history-record">
              <div class="history-content">
                <strong>{{ item.result.primaryDepartment || 'AI Chat' }}</strong>
                <span>Consultation #{{ item.id }}</span>
                <small>{{ formatDateTime(item.createdAt) }}</small>
              </div>
              <button class="delete-record" type="button" @click="deleteConsultation(item)" :disabled="deletingConsultationId === item.id">
                {{ deletingConsultationId === item.id ? 'Deleting' : 'Delete' }}
              </button>
            </div>
            <div v-if="!consultationRows.length" class="history-item muted">No chat history</div>
          </div>
        </section>

        <section class="queue-panel">
          <div class="queue-heading">
            <h2 class="title-with-icon"><span class="module-icon icon-queue" aria-hidden="true" v-html="icons.queue"></span>Appointment Queue / Management</h2>
            <span>{{ appointments.length }} records</span>
          </div>
          <div class="queue-row appointment-row" v-for="item in appointmentRows" :key="item.id">
            <span class="queue-time">{{ item.time }}</span>
            <div class="queue-main">
              <strong>Patient #{{ item.id }}</strong>
              <em>{{ item.department }} · {{ item.doctorName || 'Doctor Option' }}</em>
            </div>
            <div class="queue-actions">
              <small :class="statusClass(item.status)">{{ item.status }}</small>
              <button class="delete-appointment" type="button" @click="deleteAppointment(item)" :disabled="deletingAppointmentId === item.id">
                {{ deletingAppointmentId === item.id ? 'Deleting' : 'Delete' }}
              </button>
            </div>
          </div>
          <div v-if="!appointmentRows.length" class="history-item muted">No appointment records</div>
        </section>
      </main>
    </div>
  `
}).mount("#app");
