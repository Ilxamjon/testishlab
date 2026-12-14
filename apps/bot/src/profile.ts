import { InputFile, type Api } from "grammy";

export const openButtonLabel = "Ochish";

export const startMessage = [
  "Testishlab platformasiga xush kelibsiz!",
  "3 va 4-sinf matematikasini mashq qiling."
].join("\n");

const names = {
  default: "Testishlab - Matematikaga tayyorgarlik",
  uz: "Testishlab - Matematikaga tayyorgarlik",
  ru: "Testishlab - Подготовка по математике"
} as const;

const shortDescriptions = {
  default: "3 va 4-sinf matematikasini mashq qiling! Testlarni ishlab, bilimingizni mustahkamlang.",
  uz: "3 va 4-sinf matematikasini mashq qiling! Testlarni ishlab, bilimingizni mustahkamlang.",
  ru: "Тренируйте математику 3 и 4 класса! Решайте тесты и закрепляйте знания."
} as const;

const descriptions = {
  default: "3 va 4-sinf matematikasini mashq qiling. Testlarni ishlang va natijangizni darhol ko‘ring. Tilni Mini App ichida tanlaysiz.",
  uz: "3 va 4-sinf matematikasini mashq qiling. Testlarni ishlang va natijangizni darhol ko‘ring. Tilni Mini App ichida tanlaysiz.",
  ru: "Тренируйте математику для 3 и 4 класса. Решайте тесты и сразу смотрите результат. Язык выбирается внутри Mini App."
} as const;

export const profileCopy = { names, shortDescriptions, descriptions };

export async function configureBotProfile(api: Api, miniAppUrl: string, logoPath: string): Promise<void> {
  await api.setMyName(names.default);
  await api.setMyName(names.uz, { language_code: "uz" });
  await api.setMyName(names.ru, { language_code: "ru" });

  await api.setMyShortDescription(shortDescriptions.default);
  await api.setMyShortDescription(shortDescriptions.uz, { language_code: "uz" });
  await api.setMyShortDescription(shortDescriptions.ru, { language_code: "ru" });

  await api.setMyDescription(descriptions.default);
  await api.setMyDescription(descriptions.uz, { language_code: "uz" });
  await api.setMyDescription(descriptions.ru, { language_code: "ru" });

  await api.setMyCommands([{ command: "start", description: "Mini Appni ochish" }]);
  await api.setMyCommands([{ command: "start", description: "Открыть Mini App" }], { language_code: "ru" });

  await api.setChatMenuButton({
    menu_button: {
      type: "web_app",
      text: openButtonLabel,
      web_app: { url: miniAppUrl }
    }
  });

  await api.setMyProfilePhoto({
    type: "static",
    photo: new InputFile(logoPath)
  });
}
