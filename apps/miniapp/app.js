const API_BASE = (window.TESTISHLAB_API_URL || "http://localhost:4000").replace(/\/$/, "");
const LANGUAGES = ["kaa", "uz", "ru"];
const SELECTED_KEY = "testishlab_selected_student";
const translations = {
  uz: {
    "language.choose": "Tilni tanlang",
    "nav.courses": "Kurslar",
    "nav.results": "Natijalar",
    "nav.home": "Bosh sahifa",
    "nav.rating": "Reyting",
    "nav.profile": "Profil",
    "alerts.label": "Xabarlar",
    "alerts.empty": "Hozircha yangi xabar yo‘q.",
    "home.hello": "Salom!",
    "home.helloName": "Salom, {name}!",
    "home.lead": "Bugun matematikadan yangi qadam tashlang.",
    "home.active": "{days} KUN FAOL",
    "home.points": "Jami ball",
    "home.average": "O‘rtacha ball",
    "home.sections": "O‘quv bo‘limlari",
    "home.coverage": "{percent}% qamrov",
    "home.lastResult": "Oxirgi natija: {correct}/{total} · {percent}%",
    "home.notStarted": "Hali boshlanmagan",
    "preview.title": "Ko‘rib chiqish rejimi",
    "preview.description": "Haqiqiy mashq serverda baholanadi va bolaning hisobida saqlanadi. Mini App'ni Telegram ichidan oching.",
    "subject.math": "Matematika",
    "subject.mathKicker": "MASHQ",
    "subject.mathDesc": "Sinf bo‘yicha mavzular va bloklar",
    "subject.diagnostic": "Diagnostika",
    "subject.diagnosticKicker": "DIAGNOSTIKA",
    "subject.diagnosticDesc": "Qisqa boshlang‘ich sinov",
    "subject.control": "Nazorat testi",
    "subject.controlKicker": "NAZORAT",
    "subject.controlDesc": "Mavzu yakunidagi sinov",
    "subject.olympiad": "Olimpiada",
    "subject.olympiadKicker": "OLIMPIADA",
    "subject.olympiadDesc": "Qiyinroq masalalar to‘plami",
    "common.soon": "Tez orada",
    "common.back": "Orqaga",
    "common.coverage": "{percent}% qamrov",
    "common.blocks": "{done}/{total} blok",
    "topics.title": "Mavzular ro‘yxati",
    "topics.summary": "{topics} ta mavzu · {blocks} ta blok",
    "topics.doneBlocks": "Ishlangan blok",
    "topics.questions": "Savollar",
    "topics.average": "O‘rtacha",
    "blocks.title": "Bloklar",
    "blocks.meta": "{count} ta savol · {status}",
    "blocks.done": "Ishlangan",
    "blocks.fresh": "Boshlanmagan",
    "blocks.emptyTitle": "Bu blok tez orada ochiladi",
    "blocks.emptyText": "Savollar qo‘shilgach, shu yerda mashq boshlaysiz.",
    "soon.title": "Bo‘lim tez orada",
    "soon.text": "Bu bo‘lim keyingi bosqichda ochiladi. Hozir matematika mashqlari tayyor.",
    "quiz.question": "Savol №{n}",
    "quiz.progress": "Savol {current}/{total}",
    "quiz.finish": "Yakunlash",
    "quiz.prev": "Oldingi",
    "quiz.next": "Keyingi",
    "quiz.exitTitle": "Sinovdan chiqish",
    "quiz.exitText": "Rostdan ham sinovdan chiqmoqchimisiz? Javoblar saqlanmaydi.",
    "quiz.stay": "Bekor qilish",
    "quiz.leave": "Ha, chiqish",
    "quiz.correct": "To‘g‘ri",
    "quiz.wrong": "Noto‘g‘ri",
    "results.title": "Natijalar tarixi",
    "results.lead": "Tanlangan bola uchun serverda saqlangan sinovlar.",
    "results.empty": "Hali natija yo‘q. Birinchi blokni yakunlang.",
    "results.detail": "Batafsil",
    "results.missing": "Bu natija topilmadi.",
    "results.again": "Qayta ishlash",
    "results.your": "Natijangiz: {correct}/{total} · {percent}%",
    "results.chosen": "Sizning javobingiz",
    "results.right": "To‘g‘ri javob",
    "results.skipped": "Javob berilmagan",
    "rating.title": "Reyting",
    "rating.lead": "Ball shu qurilmadagi mashqlardan hisoblanadi. Umumiy reyting keyinroq ochiladi.",
    "rating.week": "Shu hafta",
    "rating.month": "Shu oy",
    "rating.all": "Umumiy",
    "rating.empty": "Hali ishtirokchi yo‘q",
    "rating.place": "Sizning o‘rningiz",
    "rating.you": "Siz",
    "rating.tests": "{count} ta sinov",
    "rating.openResults": "Natijalarni ko‘rish",
    "profile.tests": "Ishlangan sinov",
    "profile.subjects": "Ochiq bo‘lim",
    "profile.children": "Farzandlar",
    "profile.language": "Til",
    "profile.settings": "Sozlamalar",
    "family.emptyTitle": "Hali farzand qo‘shilmagan",
    "family.emptyText": "Farzand profilini yarating. Mashqni hozircha mehmon sifatida ham ko‘rish mumkin.",
    "student.add": "Farzand qo‘shish",
    "student.name": "Farzandning ism-familiyasi",
    "student.grade": "Sinf",
    "student.language": "Ta’lim tili",
    "student.addButton": "Farzandni saqlash",
    "student.gradeLabel": "{grade}-sinf",
    "student.language.kaa": "Qoraqalpoq tili",
    "student.language.uz": "O‘zbek tili",
    "student.language.ru": "Rus tili",
    "student.active": "Tanlangan",
    "topic.g3.numbers": "Sonlar va raqamlar",
    "topic.g3.add": "Qo‘shish va ayirish",
    "topic.g3.multiply": "Ko‘paytirish va bo‘lish",
    "topic.g3.shapes": "Geometrik shakllar",
    "topic.g4.big": "Ko‘p xonali sonlar",
    "topic.g4.ops": "Amallar",
    "topic.g4.fractions": "Kasrlar",
    "topic.g4.geometry": "Geometriya",
    "topic.diagnostic": "Boshlang‘ich diagnostika",
    "error.network": "Server bilan bog‘lanib bo‘lmadi. API ishga tushganini tekshiring.",
    "error.telegram": "Mini App'ni Telegram ichidan oching va qayta urinib ko‘ring.",
    "error.save": "Farzand profilini saqlab bo‘lmadi.",
    "success.save": "Farzand profili saqlandi."
  },
  kaa: {
    "language.choose": "Tildi tańlań",
    "nav.courses": "Kurslar",
    "nav.results": "Nátiyjeler",
    "nav.home": "Bas bet",
    "nav.rating": "Reyting",
    "nav.profile": "Profil",
    "alerts.label": "Xabarlar",
    "alerts.empty": "Házirshe jańa xabar joq.",
    "home.hello": "Sálem!",
    "home.helloName": "Sálem, {name}!",
    "home.lead": "Búgin matematikadan jańa qádem taslań.",
    "home.active": "{days} KÚN BELSENDI",
    "home.points": "Jámi ball",
    "home.average": "Ortasha ball",
    "home.sections": "Oqıw bólimleri",
    "home.coverage": "{percent}% qamtıw",
    "home.lastResult": "Sońǵı nátiyje: {correct}/{total} · {percent}%",
    "home.notStarted": "Hále baslanbaǵan",
    "preview.title": "Kórip shıǵıw rejimi",
    "preview.description": "Haqıyqıy mashq serverde bahalanadı hám balanıń esabında saqlanadı. Mini App'tı Telegram ishinen ashıń.",
    "subject.math": "Matematika",
    "subject.mathKicker": "MASHQ",
    "subject.mathDesc": "Klass boyınsha temalar hám bloklar",
    "subject.diagnostic": "Diagnostika",
    "subject.diagnosticKicker": "DIAGNOSTIKA",
    "subject.diagnosticDesc": "Qısqa baslanǵısh sınaw",
    "subject.control": "Baqlaw testi",
    "subject.controlKicker": "BAQLAW",
    "subject.controlDesc": "Tema sońındaǵı sınaw",
    "subject.olympiad": "Olimpiada",
    "subject.olympiadKicker": "OLIMPIADA",
    "subject.olympiadDesc": "Qıyınıraq máseleler",
    "common.soon": "Tez arada",
    "common.back": "Arqaǵa",
    "common.coverage": "{percent}% qamtıw",
    "common.blocks": "{done}/{total} blok",
    "topics.title": "Temalar dizimi",
    "topics.summary": "{topics} tema · {blocks} blok",
    "topics.doneBlocks": "Islengen blok",
    "topics.questions": "Sorawlar",
    "topics.average": "Ortasha",
    "blocks.title": "Bloklar",
    "blocks.meta": "{count} soraw · {status}",
    "blocks.done": "Islengen",
    "blocks.fresh": "Baslanbaǵan",
    "blocks.emptyTitle": "Bul blok tez arada ashıladı",
    "blocks.emptyText": "Sorawlar qosılǵannan keyin usı jerde mashq baslaysız.",
    "soon.title": "Bólim tez arada",
    "soon.text": "Bul bólim keyingi basqıshta ashıladı. Házir matematika mashqları tayar.",
    "quiz.question": "Soraw №{n}",
    "quiz.progress": "Soraw {current}/{total}",
    "quiz.finish": "Juwmaqlaw",
    "quiz.prev": "Aldıńǵı",
    "quiz.next": "Keyingi",
    "quiz.exitTitle": "Sınawdan shıǵıw",
    "quiz.exitText": "Sınawdan shıǵıwdı qáleysiz be? Juwaplar saqlanbaydı.",
    "quiz.stay": "Biykarlaw",
    "quiz.leave": "Awa, shıǵıw",
    "quiz.correct": "Durıs",
    "quiz.wrong": "Qáte",
    "results.title": "Nátiyjeler tariyxı",
    "results.lead": "Tańlanǵan bala ushın serverde saqlanǵan sınawlar.",
    "results.empty": "Hále nátiyje joq. Birinshi bloktı juwmaqlań.",
    "results.detail": "Tolıq",
    "results.missing": "Bul nátiyje tabılmadı.",
    "results.again": "Qayta islew",
    "results.your": "Nátiyjeńiz: {correct}/{total} · {percent}%",
    "results.chosen": "Siziń juwabıńız",
    "results.right": "Durıs juwap",
    "results.skipped": "Juwap berilmegen",
    "rating.title": "Reyting",
    "rating.lead": "Ball usı qurılmadaǵı mashqlardan esaplanadı. Ulıwma reyting keyinirek ashıladı.",
    "rating.week": "Usı hápte",
    "rating.month": "Usı ay",
    "rating.all": "Ulıwma",
    "rating.empty": "Hále qatnasıwshı joq",
    "rating.place": "Siziń ornıńız",
    "rating.you": "Siz",
    "rating.tests": "{count} sınaw",
    "rating.openResults": "Nátiyjelerdi kóriw",
    "profile.tests": "Islengen sınaw",
    "profile.subjects": "Ashıq bólim",
    "profile.children": "Balalar",
    "profile.language": "Til",
    "profile.settings": "Sazlawlar",
    "family.emptyTitle": "Házirge shekem bala qosılmaǵan",
    "family.emptyText": "Bala profilin jaratıń. Mashqtı házirshe miyman retinde de kóriw múmkin.",
    "student.add": "Bala qosıw",
    "student.name": "Balanıń atı hám familiyası",
    "student.grade": "Klass",
    "student.language": "Tálim tili",
    "student.addButton": "Balanı saqlaw",
    "student.gradeLabel": "{grade}-klass",
    "student.language.kaa": "Qaraqalpaq tili",
    "student.language.uz": "Ózbek tili",
    "student.language.ru": "Rus tili",
    "student.active": "Tańlanǵan",
    "topic.g3.numbers": "Sanlar hám cifırlar",
    "topic.g3.add": "Qosıw hám alıw",
    "topic.g3.multiply": "Kóbeytiw hám bóliw",
    "topic.g3.shapes": "Geometriyalıq figuralar",
    "topic.g4.big": "Kóp xanalı sanlar",
    "topic.g4.ops": "Amallar",
    "topic.g4.fractions": "Bólshekler",
    "topic.g4.geometry": "Geometriya",
    "topic.diagnostic": "Baslanǵısh diagnostika",
    "error.network": "Server menen baylanıs joq. API islep turǵanın tekseriń.",
    "error.telegram": "Mini App'tı Telegram ishinen ashıp, qayta urınıp kóriń.",
    "error.save": "Bala profilin saqlaw múmkin bolmadı.",
    "success.save": "Bala profili saqlandı."
  },
  ru: {
    "language.choose": "Выберите язык",
    "nav.courses": "Курсы",
    "nav.results": "Результаты",
    "nav.home": "Главная",
    "nav.rating": "Рейтинг",
    "nav.profile": "Профиль",
    "alerts.label": "Уведомления",
    "alerts.empty": "Новых уведомлений пока нет.",
    "home.hello": "Здравствуйте!",
    "home.helloName": "Здравствуйте, {name}!",
    "home.lead": "Сделайте сегодня новый шаг в математике.",
    "home.active": "{days} ДН. ПОДРЯД",
    "home.points": "Всего баллов",
    "home.average": "Средний балл",
    "home.sections": "Учебные разделы",
    "home.coverage": "Охват {percent}%",
    "home.lastResult": "Последний результат: {correct}/{total} · {percent}%",
    "home.notStarted": "Ещё не начато",
    "preview.title": "Режим просмотра",
    "preview.description": "Настоящее упражнение оценивается на сервере и сохраняется в аккаунте ребёнка. Откройте Mini App внутри Telegram.",
    "subject.math": "Математика",
    "subject.mathKicker": "ПРАКТИКА",
    "subject.mathDesc": "Темы и блоки по классу",
    "subject.diagnostic": "Диагностика",
    "subject.diagnosticKicker": "ДИАГНОСТИКА",
    "subject.diagnosticDesc": "Короткий стартовый тест",
    "subject.control": "Контрольный тест",
    "subject.controlKicker": "КОНТРОЛЬ",
    "subject.controlDesc": "Тест в конце темы",
    "subject.olympiad": "Олимпиада",
    "subject.olympiadKicker": "ОЛИМПИАДА",
    "subject.olympiadDesc": "Более сложные задачи",
    "common.soon": "Скоро",
    "common.back": "Назад",
    "common.coverage": "Охват {percent}%",
    "common.blocks": "{done}/{total} блоков",
    "topics.title": "Список тем",
    "topics.summary": "{topics} тем · {blocks} блоков",
    "topics.doneBlocks": "Пройдено блоков",
    "topics.questions": "Вопросы",
    "topics.average": "Средний",
    "blocks.title": "Блоки",
    "blocks.meta": "{count} вопр. · {status}",
    "blocks.done": "Пройден",
    "blocks.fresh": "Не начат",
    "blocks.emptyTitle": "Этот блок скоро откроется",
    "blocks.emptyText": "Когда вопросы появятся, упражнение начнётся здесь.",
    "soon.title": "Раздел скоро откроется",
    "soon.text": "Этот раздел откроется на следующем этапе. Сейчас готовы упражнения по математике.",
    "quiz.question": "Вопрос №{n}",
    "quiz.progress": "Вопрос {current}/{total}",
    "quiz.finish": "Завершить",
    "quiz.prev": "Назад",
    "quiz.next": "Дальше",
    "quiz.exitTitle": "Выйти из теста",
    "quiz.exitText": "Выйти из теста? Ответы не сохранятся.",
    "quiz.stay": "Отмена",
    "quiz.leave": "Да, выйти",
    "quiz.correct": "Верно",
    "quiz.wrong": "Неверно",
    "results.title": "История результатов",
    "results.lead": "Тесты, сохранённые на сервере для выбранного ребёнка.",
    "results.empty": "Результатов пока нет. Завершите первый блок.",
    "results.detail": "Подробнее",
    "results.missing": "Этот результат не найден.",
    "results.again": "Пройти снова",
    "results.your": "Ваш результат: {correct}/{total} · {percent}%",
    "results.chosen": "Ваш ответ",
    "results.right": "Правильный ответ",
    "results.skipped": "Нет ответа",
    "rating.title": "Рейтинг",
    "rating.lead": "Баллы считаются по упражнениям на этом устройстве. Общий рейтинг откроется позже.",
    "rating.week": "Эта неделя",
    "rating.month": "Этот месяц",
    "rating.all": "Всего",
    "rating.empty": "Участников пока нет",
    "rating.place": "Ваше место",
    "rating.you": "Вы",
    "rating.tests": "{count} тестов",
    "rating.openResults": "Открыть результаты",
    "profile.tests": "Пройдено тестов",
    "profile.subjects": "Открытых разделов",
    "profile.children": "Дети",
    "profile.language": "Язык",
    "profile.settings": "Настройки",
    "family.emptyTitle": "Пока нет добавленных детей",
    "family.emptyText": "Создайте профиль ребёнка. Упражнение пока можно посмотреть как гость.",
    "student.add": "Добавить ребёнка",
    "student.name": "Имя и фамилия ребёнка",
    "student.grade": "Класс",
    "student.language": "Язык обучения",
    "student.addButton": "Сохранить ребёнка",
    "student.gradeLabel": "{grade} класс",
    "student.language.kaa": "Каракалпакский язык",
    "student.language.uz": "Узбекский язык",
    "student.language.ru": "Русский язык",
    "student.active": "Выбран",
    "topic.g3.numbers": "Числа и цифры",
    "topic.g3.add": "Сложение и вычитание",
    "topic.g3.multiply": "Умножение и деление",
    "topic.g3.shapes": "Геометрические фигуры",
    "topic.g4.big": "Многозначные числа",
    "topic.g4.ops": "Действия",
    "topic.g4.fractions": "Дроби",
    "topic.g4.geometry": "Геометрия",
    "topic.diagnostic": "Стартовая диагностика",
    "error.network": "Не удалось связаться с сервером. Проверьте, запущен ли API.",
    "error.telegram": "Откройте Mini App внутри Telegram и повторите попытку.",
    "error.save": "Не удалось сохранить профиль ребёнка.",
    "success.save": "Профиль ребёнка сохранён."
  }
};

const emptyBlock = (id) => ({ id });
const CATALOG = [
  {
    id: "math",
    status: "open",
    tone: "blue",
    icon: "∑",
    titleKey: "subject.math",
    kickerKey: "subject.mathKicker",
    descKey: "subject.mathDesc",
    topicsByGrade: {
      3: [
        { id: "numbers", titleKey: "topic.g3.numbers", blocks: [emptyBlock("n1"), emptyBlock("n2")] },
        { id: "add", titleKey: "topic.g3.add", blocks: [emptyBlock("a1"), emptyBlock("a2")] },
        { id: "multiply", titleKey: "topic.g3.multiply", blocks: [emptyBlock("m1"), emptyBlock("m2")] },
        { id: "shapes", titleKey: "topic.g3.shapes", blocks: [emptyBlock("s1"), emptyBlock("s2")] }
      ],
      4: [
        { id: "big", titleKey: "topic.g4.big", blocks: [emptyBlock("b1"), emptyBlock("b2")] },
        { id: "ops", titleKey: "topic.g4.ops", blocks: [emptyBlock("o1"), emptyBlock("o2")] },
        { id: "fractions", titleKey: "topic.g4.fractions", blocks: [emptyBlock("f1"), emptyBlock("f2")] },
        { id: "geometry", titleKey: "topic.g4.geometry", blocks: [emptyBlock("g1"), emptyBlock("g2")] }
      ]
    }
  },
  {
    id: "diagnostic",
    status: "open",
    tone: "orange",
    icon: "⏱",
    titleKey: "subject.diagnostic",
    kickerKey: "subject.diagnosticKicker",
    descKey: "subject.diagnosticDesc",
    topicsByGrade: {
      3: [{ id: "diag", titleKey: "topic.diagnostic", blocks: [emptyBlock("d1")] }],
      4: [{ id: "diag", titleKey: "topic.diagnostic", blocks: [emptyBlock("d1")] }]
    }
  },
  {
    id: "control",
    status: "soon",
    tone: "violet",
    icon: "🏆",
    titleKey: "subject.control",
    kickerKey: "subject.controlKicker",
    descKey: "subject.controlDesc",
    topicsByGrade: { 3: [], 4: [] }
  },
  {
    id: "olympiad",
    status: "soon",
    tone: "green",
    icon: "★",
    titleKey: "subject.olympiad",
    kickerKey: "subject.olympiadKicker",
    descKey: "subject.olympiadDesc",
    topicsByGrade: { 3: [], 4: [] }
  }
];

let currentLanguage = "uz";
let accessToken = sessionStorage.getItem("testishlab_access_token") || "";
let students = [];
let selectedStudentId = localStorage.getItem(SELECTED_KEY) || "";
let practice = null;
let activeTab = "home";
let stack = [{ name: "home" }];
let alertsOpen = false;
let exitOpen = false;
const $ = (selector) => document.querySelector(selector);
const telegram = window.Telegram?.WebApp;

function t(key, values = {}) {
  let value = translations[currentLanguage]?.[key] || translations.uz[key] || key;
  for (const [name, replacement] of Object.entries(values)) value = value.replaceAll(`{${name}}`, String(replacement));
  return value;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function applyStaticText() {
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });
  const select = $("#languageSelect");
  if (select) select.value = currentLanguage;
}
function applyLanguage(language) {
  currentLanguage = LANGUAGES.includes(language) ? language : "uz";
  localStorage.setItem("testishlab_language", currentLanguage);
  applyStaticText();
  render();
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
function selectedStudent() {
  return students.find((student) => student.id === selectedStudentId) || null;
}
function activeGrade() {
  const grade = selectedStudent()?.grade;
  return grade === 3 || grade === 4 ? grade : 3;
}
function currentStudentId() {
  return selectedStudent()?.id || "preview";
}
function learnerName() {
  const student = selectedStudent();
  if (student?.fullName) return student.fullName.trim().split(/\s+/)[0];
  return telegram?.initDataUnsafe?.user?.first_name || "";
}
function initials(name) {
  const parts = String(name || "T").trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0] || "").join("").toUpperCase() || "T";
}
function subjectById(id) {
  return CATALOG.find((item) => item.id === id) || null;
}
function normalizeStudent(student) {
  return {
    id: student.id,
    fullName: student.fullName,
    grade: student.gradeNumber ?? student.grade,
    language: student.preferredLanguage ?? student.language
  };
}
function topicsFor(subject, grade = activeGrade()) {
  const local = (subject?.topicsByGrade?.[grade] || []).map((topic) => ({
    id: topic.id,
    title: t(topic.titleKey),
    remote: false,
    blocks: topic.blocks.map((block, index) => ({
      id: block.id,
      number: index + 1,
      questionCount: 0,
      done: false,
      percent: 0,
      remote: false
    }))
  }));
  if (subject?.id !== "math" || !practice || practice.gradeNumber !== grade) return local;
  const remote = (practice.topics || []).map((topic) => ({
    id: topic.id,
    title: topic.title,
    remote: true,
    blocks: topic.blocks.map((block) => ({
      id: block.id,
      number: block.number,
      questionCount: block.questionCount,
      done: block.completed,
      percent: block.bestPercent ?? 0,
      remote: true
    }))
  }));
  return remote.length ? remote : local;
}
function childSwitcher() {
  if (students.length < 2) return "";
  const buttons = students.map((student) => {
    const label = `${student.fullName} · ${t("student.gradeLabel", { grade: student.grade })}`;
    const selected = student.id === selectedStudentId ? "is-selected" : "";
    return `<button type="button" class="${selected}" data-action="select-student" data-id="${escapeHtml(student.id)}">${escapeHtml(label)}</button>`;
  }).join("");
  return `<div class="child-switch">${buttons}</div>`;
}
function locate(subjectId, topicId, blockId, grade = activeGrade()) {
  const subject = subjectById(subjectId);
  const topic = topicsFor(subject, grade).find((item) => item.id === topicId) || null;
  const block = topic?.blocks.find((item) => item.id === blockId) || null;
  return { subject, topic, block };
}
function studentAttempts() {
  return (practice?.attempts || []).map((item) => ({
    id: item.id,
    subjectId: "math",
    topicId: item.topicId,
    blockId: item.blockId,
    grade: practice.gradeNumber,
    title: `${item.topicTitle} · ${item.blockNumber}-blok`,
    blockNumber: item.blockNumber,
    correct: item.correct,
    total: item.total,
    percent: item.percent,
    at: item.createdAt
  }));
}
function subjectStats(subject, grade = activeGrade()) {
  const topics = topicsFor(subject, grade);
  const blocks = topics.flatMap((topic) => topic.blocks);
  const done = blocks.filter((block) => block.done).length;
  const questionCount = blocks.reduce((sum, block) => sum + block.questionCount, 0);
  return {
    topics: topics.length,
    blocks: blocks.length,
    done,
    questionCount,
    percent: blocks.length ? Math.round((done / blocks.length) * 100) : 0
  };
}
function pointsOf(list = studentAttempts()) {
  return list.reduce((sum, item) => sum + item.correct * 10, 0);
}
function averageOf(list = studentAttempts()) {
  if (!list.length) return 0;
  return Math.round(list.reduce((sum, item) => sum + item.percent, 0) / list.length);
}
function dayKey(iso) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}
function streakOf(studentId = currentStudentId()) {
  const days = new Set(studentAttempts(studentId).map((item) => dayKey(item.at)));
  let count = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor.toISOString()))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor.toISOString()))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
function formatWhen(iso) {
  const date = new Date(iso);
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function attemptTitle(item) {
  if (item.titleKey) return `${t(item.titleKey)} · ${item.blockNumber}-blok`;
  return item.title || "";
}
function scoreClass(percent) {
  if (percent >= 80) return "good";
  if (percent >= 50) return "mid";
  return "low";
}
function currentRoute() {
  return stack[stack.length - 1];
}
function go(route) {
  exitOpen = false;
  stack.push(route);
  render();
  window.scrollTo(0, 0);
}
function back() {
  exitOpen = false;
  stack = stack.length > 1 ? stack.slice(0, -1) : [{ name: activeTab }];
  render();
  window.scrollTo(0, 0);
}
function showTab(tab) {
  activeTab = tab;
  exitOpen = false;
  alertsOpen = false;
  stack = [{ name: tab }];
  render();
  window.scrollTo(0, 0);
}
function pageHead(crumb) {
  return `<div class="page-head"><button class="back" type="button" data-action="back" aria-label="${escapeHtml(t("common.back"))}">←</button><div class="crumbs">${crumb}</div></div>`;
}
function trackCard(subject) {
  const stats = subjectStats(subject);
  const studentId = currentStudentId();
  const lastDiagnostic = subject.id === "diagnostic"
    ? studentAttempts(studentId).find((item) => item.subjectId === "diagnostic")
    : null;
  const detail = subject.status !== "open"
    ? `<span class="soon">${escapeHtml(t("common.soon"))}</span>`
    : `<span class="bar"><span style="width:${stats.percent}%"></span></span><span class="muted">${escapeHtml(lastDiagnostic ? t("home.lastResult", lastDiagnostic) : t("home.coverage", { percent: stats.percent }))}</span>`;
  return `<button class="track tone-${subject.tone}" type="button" data-action="open-subject" data-id="${subject.id}">
    <span class="track-icon">${subject.icon}</span>
    <span class="track-body"><span class="eyebrow">${escapeHtml(t(subject.kickerKey))}</span><strong>${escapeHtml(t(subject.titleKey))}</strong><span class="muted">${escapeHtml(t(subject.descKey))}</span>${detail}</span>
    <span class="chevron" aria-hidden="true">›</span>
  </button>`;
}
function renderHome() {
  const name = learnerName();
  const list = studentAttempts();
  const streak = streakOf();
  const hello = name ? t("home.helloName", { name }) : t("home.hello");
  const preview = telegram?.initData ? "" : `<section class="preview-note"><strong>${escapeHtml(t("preview.title"))}</strong><p>${escapeHtml(t("preview.description"))}</p></section>`;
  return `${preview}${childSwitcher()}
    <section class="hero">
      <div class="hero-pills">${streak ? `<span class="pill">${escapeHtml(t("home.active", { days: streak }))}</span>` : ""}<span class="avatar">${escapeHtml(initials(name || "T"))}</span></div>
      <h1>${escapeHtml(hello)}</h1>
      <p>${escapeHtml(t("home.lead"))}</p>
      <div class="stat-row"><div class="stat"><strong>${pointsOf(list)}</strong><span>${escapeHtml(t("home.points"))}</span></div><div class="stat"><strong>${averageOf(list)}%</strong><span>${escapeHtml(t("home.average"))}</span></div></div>
    </section>
    <h2 class="section-title">${escapeHtml(t("home.sections"))}</h2>
    <div class="stack">${CATALOG.map(trackCard).join("")}</div>`;
}
function renderCourses() {
  return `<h2 class="section-title">${escapeHtml(t("nav.courses"))}</h2><p class="muted">${escapeHtml(t("subject.mathDesc"))}</p><div class="stack">${CATALOG.map(trackCard).join("")}</div>`;
}
function renderTopics(subjectId) {
  const subject = subjectById(subjectId);
  if (!subject || subject.status !== "open") return renderSoon(subjectId);
  const grade = activeGrade();
  const topics = topicsFor(subject, grade);
  const stats = subjectStats(subject, grade);
  const rows = topics.map((topic, index) => {
    const done = topic.blocks.filter((block) => block.done).length;
    const dots = topic.blocks.map((block) => `<i class="${block.done ? "on" : ""}"></i>`).join("");
    return `<button class="list-card tone-${subject.tone}" type="button" data-action="open-topic" data-subject="${subject.id}" data-topic="${topic.id}">
      <span class="block-no">${String(index + 1).padStart(2, "0")}</span>
      <span class="list-copy"><strong>${escapeHtml(topic.title)}</strong><span class="dots">${dots}</span><span class="muted">${escapeHtml(t("common.blocks", { done, total: topic.blocks.length }))}</span></span>
      <span class="chevron">›</span>
    </button>`;
  }).join("");
  const learner = selectedStudent();
  const learnerLabel = learner?.fullName ? `${learner.fullName} · ${t("student.gradeLabel", { grade })}` : t("student.gradeLabel", { grade });
  return `${pageHead(`<b>${escapeHtml(t(subject.titleKey))}</b>`)}
    ${childSwitcher()}
    <section class="banner"><div><strong>${escapeHtml(t(subject.titleKey))}</strong><span>${escapeHtml(t("topics.summary", stats))} · ${escapeHtml(learnerLabel)}</span></div><b class="percent-pill">${stats.percent}%</b></section>
    <div class="mini-stats"><div><strong>${stats.done}/${stats.blocks}</strong><span>${escapeHtml(t("topics.doneBlocks"))}</span></div><div><strong>${stats.questionCount}</strong><span>${escapeHtml(t("topics.questions"))}</span></div><div><strong>${stats.percent}%</strong><span>${escapeHtml(t("topics.average"))}</span></div></div>
    <h2 class="section-title">${escapeHtml(t("topics.title"))}</h2><div class="stack">${rows}</div>`;
}
function renderBlocks(subjectId, topicId) {
  const { subject, topic } = locate(subjectId, topicId);
  if (!subject || !topic) return renderSoon(subjectId);
  const rows = topic.blocks.map((block) => {
    const status = block.done ? t("blocks.done") : t("blocks.fresh");
    return `<button class="block-card tone-${subject.tone}" type="button" data-action="start-block" data-subject="${subject.id}" data-topic="${topic.id}" data-block="${block.id}">
      <span class="block-no ${block.done ? "done" : ""}">${String(block.number).padStart(2, "0")}</span>
      <span class="list-copy"><strong>${block.number}-blok</strong><span class="muted">${escapeHtml(t("blocks.meta", { count: block.questionCount, status }))}</span>${block.done ? `<span class="bar"><span style="width:${block.percent}%"></span></span>` : ""}</span>
      <strong>${block.done ? `${block.percent}%` : "—"}</strong>
    </button>`;
  }).join("");
  return `${pageHead(`${escapeHtml(t(subject.titleKey))} · <b>${escapeHtml(topic.title)}</b>`)}<h2 class="section-title">${escapeHtml(t("blocks.title"))}</h2><div class="stack">${rows}</div>`;
}
function renderSoon(subjectId) {
  const subject = subjectById(subjectId);
  const title = subject ? t(subject.titleKey) : t("soon.title");
  return `${pageHead(`<b>${escapeHtml(title)}</b>`)}<section class="panel"><h3>${escapeHtml(t("soon.title"))}</h3><p>${escapeHtml(t("soon.text"))}</p></section>`;
}
function renderEmptyBlock(route) {
  const { subject, topic } = locate(route.subjectId, route.topicId, route.blockId);
  const title = topic?.title || (subject ? t(subject.titleKey) : t("blocks.emptyTitle"));
  return `${pageHead(`<b>${escapeHtml(title)}</b>`)}<section class="panel"><h3>${escapeHtml(t("blocks.emptyTitle"))}</h3><p>${escapeHtml(t("blocks.emptyText"))}</p></section>`;
}
function renderQuiz(route) {
  const questions = route.questions || [];
  if (!questions.length) return renderEmptyBlock(route);
  const questionItem = questions[route.index];
  const pills = questions.map((_, index) => `<button class="qpill ${index === route.index ? "is-current" : ""} ${route.picks[index] !== null ? "is-filled" : ""}" type="button" data-action="goto" data-index="${index}">${index + 1}</button>`).join("");
  const choices = questionItem.choices.map((choice, index) => `<button class="option ${route.picks[route.index] === choice.id ? "is-selected" : ""}" type="button" data-action="pick" data-choice="${escapeHtml(choice.id)}"><span>${"ABCD"[index] || index + 1}</span><span>${escapeHtml(choice.text)}</span></button>`).join("");
  const progress = Math.round(((route.index + 1) / questions.length) * 100);
  return `<div class="quiz-top"><button class="back" type="button" data-action="back" aria-label="${escapeHtml(t("common.back"))}">←</button><div class="grow"><strong>${escapeHtml(route.title || "")}</strong><span class="muted">${escapeHtml(t("quiz.progress", { current: route.index + 1, total: questions.length }))}</span></div><button class="finish-button" type="button" data-action="finish" ${route.submitting ? "disabled" : ""}>${escapeHtml(t("quiz.finish"))}</button></div>
    <span class="quiz-progress"><span style="width:${progress}%"></span></span>
    <div class="pills">${pills}</div>
    <article class="question-card"><h2>${escapeHtml(t("quiz.question", { n: route.index + 1 }))}</h2><p>${escapeHtml(questionItem.prompt)}</p><div class="options">${choices}</div></article>
    <div class="quiz-footer"><button type="button" data-action="prev" ${route.index === 0 ? "disabled" : ""}>${escapeHtml(t("quiz.prev"))}</button><strong>${route.index + 1} / ${questions.length}</strong><button type="button" data-action="next" ${route.index === questions.length - 1 ? "disabled" : ""}>${escapeHtml(t("quiz.next"))}</button></div>`;
}
function renderResults() {
  const list = studentAttempts();
  const cards = list.length ? list.map((item) => {
    const subject = subjectById(item.subjectId);
    return `<article class="result-card"><span class="eyebrow">${escapeHtml(subject ? t(subject.titleKey) : "")}</span><span class="muted">${escapeHtml(formatWhen(item.at))}</span><strong>${escapeHtml(attemptTitle(item))}</strong><span class="score ${scoreClass(item.percent)}">${item.correct}/${item.total} · ${item.percent}%</span><button class="linkish" type="button" data-action="open-result" data-id="${escapeHtml(item.id)}">${escapeHtml(t("results.detail"))} ›</button></article>`;
  }).join("") : `<div class="empty"><strong>${escapeHtml(t("results.empty"))}</strong></div>`;
  return `<h2 class="section-title">${escapeHtml(t("results.title"))}</h2><p class="muted">${escapeHtml(t("results.lead"))}</p><div class="stack">${cards}</div>`;
}
function renderResult(route) {
  const review = route.review;
  if (!review) return `<section class="panel"><h3>${escapeHtml(t("results.missing"))}</h3></section>`;
  const title = `${review.topicTitle} · ${review.blockNumber}-blok`;
  const items = review.questions.map((item, index) => {
    const chosen = item.selectedText || t("results.skipped");
    return `<div class="review-item"><strong>${escapeHtml(t("quiz.question", { n: index + 1 }))}</strong><p>${escapeHtml(item.prompt)}</p><p>${escapeHtml(t("results.chosen"))}: <b class="${item.isCorrect ? "ok" : "bad"}">${escapeHtml(chosen)}</b></p><p>${escapeHtml(t("results.right"))}: ${escapeHtml(item.correctText)}</p></div>`;
  }).join("");
  return `${pageHead(`<b>${escapeHtml(title)}</b>`)}<section class="panel"><h3>${escapeHtml(title)}</h3><p class="score ${scoreClass(review.percent)}">${escapeHtml(t("results.your", review))}</p>${items}<button class="primary-button" type="button" data-action="retry" data-subject="math" data-topic="${escapeHtml(review.topicId)}" data-block="${escapeHtml(review.blockId)}">${escapeHtml(t("results.again"))}</button></section>`;
}
function periodAttempts(kind) {
  const now = new Date();
  return studentAttempts().filter((item) => {
    const date = new Date(item.at);
    if (kind === "week") return now - date <= 7 * 24 * 60 * 60 * 1000;
    if (kind === "month") return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    return true;
  });
}
function renderPodium(titleKey, list) {
  const name = learnerName() || t("rating.you");
  const points = pointsOf(list);
  const filled = list.length > 0;
  const slot = (place, label, person) => `<div class="podium-slot ${place}"><div class="podium-avatar">${person ? escapeHtml(initials(person)) : "—"}</div><strong>${escapeHtml(person || "—")}</strong><span class="muted">${person ? `${points} · ${averageOf(list)}%` : ""}</span><div class="podium-bar">${label}</div></div>`;
  return `<section class="podium-card"><h3>${escapeHtml(t(titleKey))}</h3><p>${escapeHtml(t("rating.tests", { count: list.length }))}</p><div class="podium">${slot("second", "2", "")}${slot("first", "1", filled ? name : "")}${slot("third", "3", "")}</div><div class="place-card"><div><strong>#${filled ? 1 : "—"}</strong><span>${escapeHtml(t("rating.place"))}</span></div><div><strong>${points}</strong><span>${escapeHtml(t("rating.tests", { count: list.length }))}</span></div></div></section>`;
}
function renderRating() {
  return `<h2 class="section-title">${escapeHtml(t("rating.title"))}</h2><p class="muted">${escapeHtml(t("rating.lead"))}</p><div class="stack">${renderPodium("rating.week", periodAttempts("week"))}${renderPodium("rating.month", periodAttempts("month"))}${renderPodium("rating.all", periodAttempts("all"))}<button class="primary-button" type="button" data-tab="results">${escapeHtml(t("rating.openResults"))}</button></div>`;
}
function renderProfile() {
  const name = learnerName() || t("rating.you");
  const list = studentAttempts();
  const openSubjects = CATALOG.filter((subject) => subject.status === "open").length;
  const studentCards = students.length ? students.map((student) => `<button class="student-card ${student.id === selectedStudentId ? "is-selected" : ""}" type="button" data-action="select-student" data-id="${escapeHtml(student.id)}"><span class="round-icon">${escapeHtml(initials(student.fullName))}</span><span class="list-copy"><strong>${escapeHtml(student.fullName)}</strong><span class="muted">${escapeHtml(t("student.gradeLabel", { grade: student.grade }))} · ${escapeHtml(t(`student.language.${student.language}`))}</span></span><span class="soon">${student.id === selectedStudentId ? escapeHtml(t("student.active")) : ""}</span></button>`).join("") : `<div class="empty"><strong>${escapeHtml(t("family.emptyTitle"))}</strong><p>${escapeHtml(t("family.emptyText"))}</p></div>`;
  const languageName = t(`student.language.${selectedStudent()?.language || currentLanguage}`);
  return `<section class="profile-card"><span class="avatar">${escapeHtml(initials(name))}</span><div><h2>${escapeHtml(name)}</h2><div class="chips"><span>${escapeHtml(t("student.gradeLabel", { grade: activeGrade() }))}</span><span>${escapeHtml(languageName)}</span></div></div></section>
    <div class="profile-grid"><div><strong>${averageOf(list)}%</strong><span>${escapeHtml(t("home.average"))}</span></div><div><strong>${pointsOf(list)}</strong><span>${escapeHtml(t("home.points"))}</span></div><div><strong>${list.length}</strong><span>${escapeHtml(t("profile.tests"))}</span></div><div><strong>${openSubjects}</strong><span>${escapeHtml(t("profile.subjects"))}</span></div></div>
    <h2 class="section-title">${escapeHtml(t("profile.children"))}</h2><div class="stack">${studentCards}</div>
    <section class="add-card"><h3>${escapeHtml(t("student.add"))}</h3><form id="studentForm"><label for="studentName">${escapeHtml(t("student.name"))}</label><input id="studentName" name="fullName" type="text" minlength="2" maxlength="120" autocomplete="name" required><div class="form-row"><div><label for="studentGrade">${escapeHtml(t("student.grade"))}</label><select id="studentGrade" name="grade" required><option value="3">${escapeHtml(t("student.gradeLabel", { grade: 3 }))}</option><option value="4">${escapeHtml(t("student.gradeLabel", { grade: 4 }))}</option></select></div><div><label for="studentLanguage">${escapeHtml(t("student.language"))}</label><select id="studentLanguage" name="language" required>${LANGUAGES.map((language) => `<option value="${language}" ${language === currentLanguage ? "selected" : ""}>${escapeHtml(t(`student.language.${language}`))}</option>`).join("")}</select></div></div><button id="addStudentButton" class="primary-button" type="submit">${escapeHtml(t("student.addButton"))}</button></form></section>
    <h2 class="section-title">${escapeHtml(t("profile.settings"))}</h2><section class="panel"><strong>${escapeHtml(t("profile.language"))}</strong><div class="lang-row">${LANGUAGES.map((language) => `<button type="button" class="${language === currentLanguage ? "is-selected" : ""}" data-action="set-language" data-lang="${language}">${language === "kaa" ? "Qaraqalpaq" : language === "uz" ? "O‘zbek" : "Русский"}</button>`).join("")}</div></section>`;
}
function renderView() {
  const route = currentRoute();
  const view = $("#view");
  if (route.name === "home") view.innerHTML = renderHome();
  else if (route.name === "courses") view.innerHTML = renderCourses();
  else if (route.name === "topics") view.innerHTML = renderTopics(route.subjectId);
  else if (route.name === "blocks") view.innerHTML = renderBlocks(route.subjectId, route.topicId);
  else if (route.name === "soon") view.innerHTML = renderSoon(route.subjectId);
  else if (route.name === "empty-block") view.innerHTML = renderEmptyBlock(route);
  else if (route.name === "quiz") view.innerHTML = renderQuiz(route);
  else if (route.name === "results") view.innerHTML = renderResults();
  else if (route.name === "result") view.innerHTML = renderResult(route);
  else if (route.name === "rating") view.innerHTML = renderRating();
  else if (route.name === "profile") view.innerHTML = renderProfile();
  else view.innerHTML = renderHome();
}
function renderChrome() {
  document.body.classList.toggle("is-quiz", currentRoute().name === "quiz");
  $("#streakCount").textContent = String(streakOf());
  $("#alerts").hidden = !alertsOpen;
  $("#alerts").textContent = t("alerts.empty");
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const on = button.dataset.tab === activeTab && currentRoute().name !== "quiz";
    button.classList.toggle("is-active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const modal = $("#exitModal");
  modal.hidden = !exitOpen;
}
function render() {
  renderView();
  renderChrome();
}
function openSubject(id) {
  const subject = subjectById(id);
  if (!subject || subject.status !== "open") go({ name: "soon", subjectId: id });
  else go({ name: "topics", subjectId: id });
}
async function loadPractice() {
  const student = selectedStudent();
  if (!accessToken || !student) {
    practice = null;
    return;
  }
  const data = await api(`/api/v1/students/${student.id}/practice?language=${currentLanguage}`);
  practice = { gradeNumber: student.grade, topics: data.topics || [], attempts: data.attempts || [] };
}
async function startBlock(subjectId, topicId, blockId, grade = activeGrade()) {
  const { block } = locate(subjectId, topicId, blockId, grade);
  if (!block?.remote) {
    go({ name: "empty-block", subjectId, topicId, blockId, grade });
    return;
  }
  if (!accessToken || !selectedStudent()) {
    showNotice(t("error.telegram"));
    return;
  }
  try {
    const data = await api(`/api/v1/students/${currentStudentId()}/blocks/${blockId}?language=${currentLanguage}`);
    go({
      name: "quiz",
      subjectId,
      topicId,
      blockId,
      grade,
      title: data.topicTitle,
      index: 0,
      submitting: false,
      picks: data.questions.map(() => null),
      questions: data.questions
    });
  } catch (error) {
    showNotice(error.message);
  }
}
function updateQuiz(change) {
  const route = currentRoute();
  if (route.name !== "quiz" || route.submitting) return;
  change(route);
  render();
}
function requestBack() {
  const route = currentRoute();
  if (route.name === "quiz" && route.picks.some((pick) => pick !== null)) {
    exitOpen = true;
    renderChrome();
    return;
  }
  back();
}
async function finishQuiz() {
  const route = currentRoute();
  if (route.name !== "quiz" || route.submitting) return;
  route.submitting = true;
  render();
  try {
    const review = await api(`/api/v1/students/${currentStudentId()}/blocks/${route.blockId}/attempts?language=${currentLanguage}`, {
      method: "POST",
      body: JSON.stringify({
        answers: route.questions.map((question, index) => ({
          questionId: question.id,
          choiceId: route.picks[index]
        }))
      })
    });
    await loadPractice();
    stack[stack.length - 1] = { name: "result", review };
    render();
  } catch (error) {
    route.submitting = false;
    showNotice(error.message);
    render();
  }
}
async function selectStudent(id) {
  selectedStudentId = id;
  localStorage.setItem(SELECTED_KEY, id);
  if (currentRoute().name === "quiz" || currentRoute().name === "result") {
    activeTab = "home";
    stack = [{ name: "home" }];
  }
  try {
    await loadPractice();
  } catch (error) {
    practice = null;
    showNotice(error.message);
  }
  render();
}
async function openResult(id) {
  if (!accessToken || !selectedStudent()) {
    showNotice(t("error.telegram"));
    return;
  }
  try {
    const review = await api(`/api/v1/students/${currentStudentId()}/attempts/${id}?language=${currentLanguage}`);
    go({ name: "result", review });
  } catch (error) {
    showNotice(error.message);
  }
}
async function setLanguage(language) {
  applyLanguage(language);
  if (!accessToken) return;
  try {
    await api("/api/v1/me", { method: "PATCH", body: JSON.stringify({ language: currentLanguage }) });
    await loadPractice();
    const route = currentRoute();
    if (route.name === "quiz" && route.blockId) {
      const data = await api(`/api/v1/students/${currentStudentId()}/blocks/${route.blockId}?language=${currentLanguage}`);
      route.title = data.topicTitle;
      route.questions = data.questions;
    }
    hideNotice();
    render();
  } catch (error) {
    showNotice(error.message);
  }
}
async function authenticate() {
  const initData = telegram?.initData || "";
  if (!initData) return false;
  const result = await api("/api/v1/auth/telegram", { method: "POST", body: JSON.stringify({ initData }) });
  accessToken = result.accessToken;
  sessionStorage.setItem("testishlab_access_token", accessToken);
  if (result.parent?.preferredLanguage) applyLanguage(result.parent.preferredLanguage);
  return true;
}
async function loadAccount() {
  hideNotice();
  await api("/api/v1/me");
  students = (await api("/api/v1/students")).map(normalizeStudent);
  if (!students.some((student) => student.id === selectedStudentId)) selectedStudentId = students[0]?.id || "";
  try {
    await loadPractice();
  } catch (error) {
    practice = null;
    showNotice(error.message);
  }
  render();
}
document.addEventListener("click", (event) => {
  if (event.target.id === "exitModal") {
    exitOpen = false;
    renderChrome();
    return;
  }
  const tab = event.target.closest("[data-tab]");
  if (tab) {
    event.preventDefault();
    showTab(tab.dataset.tab);
    return;
  }
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;
  const { action, id, subject, topic, block, index, lang, choice } = actionEl.dataset;
  if (action === "open-subject") openSubject(id);
  else if (action === "open-topic") go({ name: "blocks", subjectId: subject, topicId: topic });
  else if (action === "start-block") startBlock(subject, topic, block);
  else if (action === "back") requestBack();
  else if (action === "pick") updateQuiz((route) => { route.picks[route.index] = choice; });
  else if (action === "prev") updateQuiz((route) => { route.index = Math.max(0, route.index - 1); });
  else if (action === "next") updateQuiz((route) => { route.index = Math.min(route.picks.length - 1, route.index + 1); });
  else if (action === "goto") updateQuiz((route) => { route.index = Number(index); });
  else if (action === "finish") finishQuiz();
  else if (action === "cancel-exit") { exitOpen = false; renderChrome(); }
  else if (action === "confirm-exit") back();
  else if (action === "select-student") selectStudent(id);
  else if (action === "alerts") { alertsOpen = !alertsOpen; renderChrome(); }
  else if (action === "open-result") openResult(id);
  else if (action === "retry") startBlock(subject, topic, block);
  else if (action === "set-language") setLanguage(lang);
});
document.addEventListener("change", (event) => {
  if (event.target.id === "languageSelect") setLanguage(event.target.value);
});
document.addEventListener("submit", async (event) => {
  if (event.target.id !== "studentForm") return;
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
    const student = normalizeStudent(await api("/api/v1/students", { method: "POST", body: JSON.stringify(payload) }));
    students.push(student);
    selectedStudentId = student.id;
    localStorage.setItem(SELECTED_KEY, student.id);
    event.target.reset();
    try {
      await loadPractice();
      showNotice(t("success.save"), "success");
    } catch (practiceError) {
      practice = null;
      showNotice(practiceError.message);
    }
    render();
  } catch (error) {
    showNotice(error.message || t("error.save"));
  } finally {
    if (button) button.disabled = false;
  }
});
function openWide() {
  if (!telegram) return;
  telegram.ready();
  telegram.expand();
}

async function start() {
  openWide();
  const savedLanguage = localStorage.getItem("testishlab_language") || telegram?.initDataUnsafe?.user?.language_code;
  applyLanguage(LANGUAGES.includes(savedLanguage) ? savedLanguage : "uz");
  if (!telegram?.initData) return;
  try {
    if (!accessToken) await authenticate();
    await loadAccount();
  } catch (error) {
    showNotice(error.message || t("error.network"));
  }
}
start();
