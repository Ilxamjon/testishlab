const API_BASE = (window.TESTISHLAB_API_URL || "http://localhost:4000").replace(/\/$/, "");
const LANGUAGES = ["kaa", "uz", "ru"];
const translations = {
  uz: {
    "language.choose":"Tilni tanlang","hero.eyebrow":"BILIM SARI BIRINCHI QADAM","welcome.title":"Testishlab platformasiga xush kelibsiz","welcome.description":"Matematika bilimlaringizni sinab ko‘ring.","preview.title":"Ko‘rib chiqish rejimi","preview.description":"Haqiqiy ota-ona hisobi uchun Mini App'ni Telegram ichidan oching.","family.eyebrow":"OILA","family.title":"Farzandlarim","family.emptyTitle":"Hali farzand qo‘shilmagan","family.emptyText":"Farzandingiz profilini yarating va bilim yo‘lini boshlang.","student.add":"Farzand qo‘shish","student.addHint":"O‘quvchi ma’lumotlarini kiriting.","student.name":"Farzandning ism-familiyasi","student.grade":"Sinf","student.language":"Ta’lim tili","student.addButton":"Farzandni saqlash","student.gradeLabel":"{grade}-sinf","student.language.kaa":"Qoraqalpoq tili","student.language.uz":"O‘zbek tili","student.language.ru":"Rus tili","student.active":"Faol","learning.eyebrow":"KEYINGI QADAM","learning.title":"Matematika mashqlari","learning.description":"Farzand profili yaratilgach, mashqlar bo‘limi ochiladi.","learning.soon":"Tez kunda","footer.caption":"Bilim — kelajak poydevori","error.network":"Server bilan bog‘lanib bo‘lmadi. API ishga tushganini tekshiring.","error.telegram":"Mini App'ni Telegram ichidan oching va qayta urinib ko‘ring.","error.save":"Farzand profilini saqlab bo‘lmadi.","success.save":"Farzand profili saqlandi."
  },
  kaa: {
    "language.choose":"Tildi tańlań","hero.eyebrow":"BILIMGE TÁREP BIRINSHI QÁDEM","welcome.title":"Testishlab platformasına xosh kelipsiz","welcome.description":"Matematika bilimlerińizdi sınap kóriń.","preview.title":"Kóriw rejimi","preview.description":"Ata-ana esabın ashıw ushın Mini App'tı Telegram ishinen ashıń.","family.eyebrow":"SHAŃARAQ","family.title":"Balalarım","family.emptyTitle":"Házirge shekem bala qosılmaǵan","family.emptyText":"Balańızdıń profilin jaratıń hám bilim jolın baslań.","student.add":"Bala qosıw","student.addHint":"Oqıwshı maǵlıwmatların kiritiń.","student.name":"Balanıń atı hám familiyası","student.grade":"Klass","student.language":"Tálim tili","student.addButton":"Balanı saqlaw","student.gradeLabel":"{grade}-klass","student.language.kaa":"Qaraqalpaq tili","student.language.uz":"Ózbek tili","student.language.ru":"Rus tili","student.active":"Bel sendi","learning.eyebrow":"KEYINGI QÁDEM","learning.title":"Matematika shınıǵıwları","learning.description":"Bala profili jaratılǵannan keyin shınıǵıwlar ashıladı.","learning.soon":"Tez arada","footer.caption":"Bilim — keleshek tiykarı","error.network":"Server menen baylanıs joq. API islep turǵanın tekseriń.","error.telegram":"Mini App'tı Telegram ishinen ashıp, qayta urınıp kóriń.","error.save":"Bala profilin saqlaw múmkin bolmadı.","success.save":"Bala profili saqlandı."
  },
  ru: {
    "language.choose":"Выберите язык","hero.eyebrow":"ПЕРВЫЙ ШАГ К ЗНАНИЯМ","welcome.title":"Добро пожаловать в Testishlab","welcome.description":"Проверьте свои знания математики.","preview.title":"Режим предварительного просмотра","preview.description":"Чтобы войти в аккаунт родителя, откройте Mini App внутри Telegram.","family.eyebrow":"СЕМЬЯ","family.title":"Мои дети","family.emptyTitle":"Пока нет добавленных детей","family.emptyText":"Создайте профиль ребёнка и начните путь к знаниям.","student.add":"Добавить ребёнка","student.addHint":"Введите данные ученика.","student.name":"Имя и фамилия ребёнка","student.grade":"Класс","student.language":"Язык обучения","student.addButton":"Сохранить ребёнка","student.gradeLabel":"{grade} класс","student.language.kaa":"Каракалпакский язык","student.language.uz":"Узбекский язык","student.language.ru":"Русский язык","student.active":"Активен","learning.eyebrow":"СЛЕДУЮЩИЙ ШАГ","learning.title":"Задания по математике","learning.description":"Раздел с заданиями откроется после создания профиля ребёнка.","learning.soon":"Скоро","footer.caption":"Знания — основа будущего","error.network":"Не удалось связаться с сервером. Проверьте, запущен ли API.","error.telegram":"Откройте Mini App внутри Telegram и повторите попытку.","error.save":"Не удалось сохранить профиль ребёнка.","success.save":"Профиль ребёнка сохранён."
  }
};
let currentLanguage = "uz";
let accessToken = sessionStorage.getItem("testishlab_access_token") || "";
let students = [];
const $ = (selector) => document.querySelector(selector);
const telegram = window.Telegram?.WebApp;

function t(key, values = {}) {
  let value = translations[currentLanguage]?.[key] || translations.uz[key] || key;
  for (const [name, replacement] of Object.entries(values)) value = value.replaceAll(`{${name}}`, String(replacement));
  return value;
}
function applyLanguage(language) {
  currentLanguage = LANGUAGES.includes(language) ? language : "uz";
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n);
    if (value) element.textContent = value;
  });
  $("#languageSelect").value = currentLanguage;
  $("#studentLanguage").value = currentLanguage;
  renderStudents();
}
function showNotice(message, type = "error") {
  const notice = $("#notice");
  notice.textContent = message;
  notice.className = `notice ${type}`;
  notice.hidden = false;
}
function hideNotice() { $("#notice").hidden = true; }
async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error(t("error.network"));
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success === false) {
    if (response.status === 401) {
      accessToken = "";
      sessionStorage.removeItem("testishlab_access_token");
    }
    throw new Error(body.error?.message || t("error.network"));
  }
  return body.data;
}
function renderStudents() {
  const list = $("#studentList");
  $("#studentCount").textContent = String(students.length);
  if (!students.length) {
    list.innerHTML = `<div class="empty-state"><span class="empty-icon">✦</span><strong>${t("family.emptyTitle")}</strong><p>${t("family.emptyText")}</p></div>`;
    return;
  }
  list.innerHTML = students.map((student) => {
    const initials = student.fullName.trim().split(/\s+/).slice(0,2).map((part) => part[0] || "").join("").toUpperCase();
    return `<article class="student-card"><div class="student-avatar">${escapeHtml(initials)}</div><div class="student-meta"><strong>${escapeHtml(student.fullName)}</strong><span>${t("student.gradeLabel",{grade:student.grade})} · ${t("student.language."+student.language)}</span></div><span class="student-status">${t("student.active")}</span></article>`;
  }).join("");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
async function authenticate() {
  const initData = telegram?.initData || "";
  if (!initData) {
    $("#previewNotice").hidden = false;
    return false;
  }
  const result = await api("/api/v1/auth/telegram", { method:"POST", body:JSON.stringify({ initData }) });
  accessToken = result.accessToken;
  sessionStorage.setItem("testishlab_access_token", accessToken);
  if (result.parent?.preferredLanguage) applyLanguage(result.parent.preferredLanguage);
  return true;
}
async function loadAccount() {
  await api("/api/v1/me");
  students = await api("/api/v1/students");
  renderStudents();
}
$("#languageSelect").addEventListener("change", async (event) => {
  applyLanguage(event.target.value);
  if (accessToken) {
    try { await api("/api/v1/me", { method:"PATCH", body:JSON.stringify({language:currentLanguage}) }); }
    catch (error) { showNotice(error.message); }
  }
});
$("#studentForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  hideNotice();
  if (!accessToken) {
    showNotice(t("error.telegram"));
    return;
  }
  const button = $("#addStudentButton");
  button.disabled = true;
  const payload = {
    fullName: $("#studentName").value.trim(),
    grade: Number($("#studentGrade").value),
    language: $("#studentLanguage").value
  };
  try {
    const student = await api("/api/v1/students", { method:"POST", body:JSON.stringify(payload) });
    students.push(student);
    renderStudents();
    event.target.reset();
    $("#studentLanguage").value = currentLanguage;
    showNotice(t("success.save"), "success");
  } catch (error) {
    showNotice(error.message || t("error.save"));
  } finally {
    button.disabled = false;
  }
});
async function start() {
  telegram?.ready();
  telegram?.expand();
  const savedLanguage = localStorage.getItem("testishlab_language") || telegram?.initDataUnsafe?.user?.language_code;
  applyLanguage(LANGUAGES.includes(savedLanguage) ? savedLanguage : "uz");
  $("#languageSelect").addEventListener("change", (event) => localStorage.setItem("testishlab_language", event.target.value));
  if (!telegram?.initData) {
    $("#previewNotice").hidden = false;
    return;
  }
  try {
    if (!accessToken) await authenticate();
    await loadAccount();
  } catch (error) {
    showNotice(error.message || t("error.network"));
  }
}
start();
