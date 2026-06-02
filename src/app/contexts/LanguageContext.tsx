import { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'ru' | 'uz';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Upload Screen
    'app.title': 'EYEBLICK',
    'app.subtitle': 'AI-powered preliminary eye screening for children',
    'disclaimer.title': 'Medical Disclaimer',
    'disclaimer.text':
      'This application is for preliminary screening purposes only and does not provide medical diagnosis. Always consult a qualified ophthalmologist for professional medical advice.',
    'howItWorks.title': 'How it works',
    'howItWorks.step1': "Take a clear photo of the child's eye or upload an existing photo",
    'howItWorks.step2': 'Gemini AI performs deep analysis of 8 eye pathologies',
    'howItWorks.step3': 'Receive detailed results with per-pathology severity and recommendations',
    'photoGuidelines.title': 'Photo Guidelines',
    'photoGuidelines.lighting': 'Use flash or bright natural lighting',
    'photoGuidelines.focus': 'Keep the eye sharp and in focus',
    'photoGuidelines.quality': 'Avoid blurry or dark images',
    'photoGuidelines.frame': 'Fill the frame with the eye — pupil should be clearly visible',
    'button.takePhoto': 'Take Photo',
    'button.uploadPhoto': 'Upload Photo',
    'footer.developed': 'Preliminary screening only — not a medical device',
    'aiStatus.active': 'Gemini AI Active',
    'aiStatus.inactive': 'Demo Mode',
    'aiStatus.setup': 'Set up AI Key',
    // AI checks list
    'aiChecks.title': 'AI Checks 8 Pathologies:',
    'aiChecks.leukocoria': 'Leukocoria (white reflex)',
    'aiChecks.strabismus': 'Strabismus',
    'aiChecks.ptosis': 'Ptosis (drooping lid)',
    'aiChecks.cornea': 'Corneal opacity',
    'aiChecks.reflex': 'Unusual light reflex',
    'aiChecks.retina': 'Retinal issues',
    'aiChecks.pupil': 'Pupil anomalies',
    'aiChecks.conjunctiva': 'Conjunctival changes',

    // Analysis Screen
    'analysis.title': 'Deep AI Analysis in Progress',
    'analysis.subtitle': 'Gemini 2.0 Flash is performing per-pathology analysis...',
    'analysis.subtitleMock': 'Processing eye image (demo mode)...',
    'analysis.wait': 'Deep analysis may take 10–20 seconds',
    'analysis.step1': 'Detecting eye structures and landmarks',
    'analysis.step2': 'Analysing pupil, iris and cornea in detail',
    'analysis.step3': 'Checking 8 pathologies with severity scoring',
    'analysis.step4': 'Evaluating reflex patterns and alignment',
    'analysis.step5': 'Generating detailed clinical report',
    'analysis.error': 'AI analysis failed — showing demo result.',

    // Results Screen
    'results.title': 'Screening Results',
    'results.normal': 'Appears Normal',
    'results.deviation': 'Possible Deviation Detected',
    'results.confidence': 'Confidence',
    'results.findings': 'AI Clinical Findings',
    'results.recommendation': 'Recommendation',
    'results.pathologyCheck': 'Deep Pathology Analysis',
    'results.aiPowered': 'Powered by Gemini 2.0 Flash Vision',
    'results.demoMode': 'Demo Mode — No AI Key',
    'button.newScreening': 'New Screening',
    'button.shareResults': 'Share Results',
    'results.emergency': 'Need immediate consultation?',
    'results.emergencyText':
      'Contact your local ophthalmologist or pediatric eye care specialist as soon as possible for a professional evaluation.',
    'results.timestamp': 'Results generated on',
    'results.at': 'at',

    // Pathology names
    'pathology.leukocoria': 'Leukocoria (White Reflex)',
    'pathology.strabismus': 'Strabismus (Misalignment)',
    'pathology.ptosis': 'Ptosis (Drooping Lid)',
    'pathology.cornealOpacity': 'Corneal Opacity',
    'pathology.unusualReflection': 'Unusual Reflex',
    'pathology.retinaIssues': 'Retinal Issues',
    'pathology.pupilAnomaly': 'Pupil Anomaly',
    'pathology.conjunctivalIssues': 'Conjunctival Issues',
    'pathology.detected': 'Detected',
    'pathology.notDetected': 'Not Detected',

    // API Key Modal
    'apikey.title': 'Gemini AI Setup',
    'apikey.subtitle': 'Real deep AI-powered eye analysis',
    'apikey.info':
      'To enable real AI analysis, you need a free Google Gemini API key. The key is stored locally on your device and never sent to our servers.',
    'apikey.getKey': 'Get a free Gemini API key at Google AI Studio',
    'apikey.label': 'Gemini API Key',
    'apikey.save': 'Save & Enable AI',
    'apikey.saved': 'Saved!',
    'apikey.change': 'Change Key',
    'apikey.clear': 'Remove',
    'apikey.connected': 'AI connected — deep Gemini Vision analysis enabled',
    'apikey.notConnected': 'No API key — running in demo mode',
    'apikey.security': "Key stored only in your browser's local storage",
  },

  ru: {
    'app.title': 'EYEBLICK',
    'app.subtitle': 'ИИ-скрининг зрения детей на основе Gemini',
    'disclaimer.title': 'Медицинская оговорка',
    'disclaimer.text':
      'Это приложение предназначено только для предварительного скрининга и не является медицинским диагнозом. Всегда консультируйтесь с квалифицированным офтальмологом.',
    'howItWorks.title': 'Как это работает',
    'howItWorks.step1': 'Сделайте чёткое фото глаза ребёнка или загрузите существующее',
    'howItWorks.step2': 'Gemini AI проводит глубокий анализ 8 глазных патологий',
    'howItWorks.step3': 'Получите детальный отчёт с оценкой тяжести каждой патологии',
    'photoGuidelines.title': 'Рекомендации по фото',
    'photoGuidelines.lighting': 'Используйте вспышку или яркое освещение',
    'photoGuidelines.focus': 'Глаз должен быть в фокусе',
    'photoGuidelines.quality': 'Избегайте размытых или тёмных снимков',
    'photoGuidelines.frame': 'Заполните кадр глазом — зрачок должен быть виден чётко',
    'button.takePhoto': 'Сделать фото',
    'button.uploadPhoto': 'Загрузить фото',
    'footer.developed': 'Только предварительный скрининг — не медицинское устройство',
    'aiStatus.active': 'Gemini ИИ активен',
    'aiStatus.inactive': 'Демо-режим',
    'aiStatus.setup': 'Настроить ИИ',
    'aiChecks.title': 'ИИ проверяет 8 патологий:',
    'aiChecks.leukocoria': 'Лейкокория (белый рефлекс)',
    'aiChecks.strabismus': 'Косоглазие',
    'aiChecks.ptosis': 'Птоз (опущение века)',
    'aiChecks.cornea': 'Помутнение роговицы',
    'aiChecks.reflex': 'Аномальный рефлекс',
    'aiChecks.retina': 'Патология сетчатки',
    'aiChecks.pupil': 'Аномалии зрачка',
    'aiChecks.conjunctiva': 'Изменения конъюнктивы',
    'analysis.title': 'Глубокий ИИ-анализ',
    'analysis.subtitle': 'Gemini 2.0 Flash анализирует каждую патологию...',
    'analysis.subtitleMock': 'Обработка изображения (демо-режим)...',
    'analysis.wait': 'Глубокий анализ занимает 10–20 секунд',
    'analysis.step1': 'Обнаружение структур и ориентиров глаза',
    'analysis.step2': 'Детальный анализ зрачка, радужки и роговицы',
    'analysis.step3': 'Проверка 8 патологий с оценкой тяжести',
    'analysis.step4': 'Оценка рефлексов и выравнивания',
    'analysis.step5': 'Генерация детального клинического отчёта',
    'analysis.error': 'Ошибка ИИ-анализа. Показан демо-результат.',
    'results.title': 'Результаты скрининга',
    'results.normal': 'В пределах нормы',
    'results.deviation': 'Обнаружено возможное отклонение',
    'results.confidence': 'Достоверность',
    'results.findings': 'Клинические находки ИИ',
    'results.recommendation': 'Рекомендация',
    'results.pathologyCheck': 'Глубокий анализ патологий',
    'results.aiPowered': 'На основе Gemini 2.0 Flash Vision',
    'results.demoMode': 'Демо-режим — без ключа ИИ',
    'button.newScreening': 'Новый скрининг',
    'button.shareResults': 'Поделиться',
    'results.emergency': 'Нужна срочная консультация?',
    'results.emergencyText':
      'Как можно скорее обратитесь к офтальмологу или детскому специалисту по зрению для профессиональной оценки.',
    'results.timestamp': 'Результаты получены',
    'results.at': 'в',
    'pathology.leukocoria': 'Лейкокория (белый рефлекс)',
    'pathology.strabismus': 'Косоглазие',
    'pathology.ptosis': 'Птоз (опущение века)',
    'pathology.cornealOpacity': 'Помутнение роговицы',
    'pathology.unusualReflection': 'Аномальный рефлекс',
    'pathology.retinaIssues': 'Патология сетчатки',
    'pathology.pupilAnomaly': 'Аномалия зрачка',
    'pathology.conjunctivalIssues': 'Патология конъюнктивы',
    'pathology.detected': 'Выявлено',
    'pathology.notDetected': 'Не выявлено',
    'apikey.title': 'Настройка Gemini ИИ',
    'apikey.subtitle': 'Реальный глубокий ИИ-анализ зрения',
    'apikey.info':
      'Для включения реального ИИ-анализа нужен бесплатный ключ Google Gemini API. Ключ хранится локально в вашем браузере.',
    'apikey.getKey': 'Получите бесплатный ключ на Google AI Studio',
    'apikey.label': 'Ключ Gemini API',
    'apikey.save': 'Сохранить и включить ИИ',
    'apikey.saved': 'Сохранено!',
    'apikey.change': 'Изменить ключ',
    'apikey.clear': 'Удалить',
    'apikey.connected': 'ИИ подключён — глубокий анализ Gemini Vision включён',
    'apikey.notConnected': 'Нет ключа API — демо-режим',
    'apikey.security': 'Ключ хранится только в localStorage вашего браузера',
  },

  uz: {
    'app.title': 'EYEBLICK',
    'app.subtitle': "Gemini AI asosida bolalar ko'z skrinigi",
    'disclaimer.title': 'Tibbiy eslatma',
    'disclaimer.text':
      "Bu ilova faqat dastlabki skrining uchun mo'ljallangan va tibbiy tashxis bermaydi. Har doim malakali oftalmolog bilan maslahatlashing.",
    'howItWorks.title': 'Qanday ishlaydi',
    'howItWorks.step1': "Bolaning ko'zini aniq suratga oling yoki mavjud rasmni yuklang",
    'howItWorks.step2': "Gemini AI 8 ta ko'z patologiyasini chuqur tahlil qiladi",
    'howItWorks.step3': "Har bir patologiya uchun batafsil natijalar va tavsiyalar oling",
    'photoGuidelines.title': "Rasm bo'yicha ko'rsatmalar",
    'photoGuidelines.lighting': "Flesh yoki yorqin yoritishdan foydalaning",
    'photoGuidelines.focus': "Ko'z aniq va fokusda bo'lsin",
    'photoGuidelines.quality': "Xiralashgan yoki qorong'i rasmlardan saqlaning",
    'photoGuidelines.frame': "Kadrni ko'z bilan to'ldiring — qorachiq ko'rinib tursin",
    'button.takePhoto': 'Rasm olish',
    'button.uploadPhoto': 'Rasm yuklash',
    'footer.developed': "Faqat dastlabki skrining — tibbiy qurilma emas",
    'aiStatus.active': "Gemini AI faol",
    'aiStatus.inactive': 'Demo rejim',
    'aiStatus.setup': "AI kalitini sozlash",
    'aiChecks.title': "AI 8 ta patologiyani tekshiradi:",
    'aiChecks.leukocoria': "Leykokoria (oq refleks)",
    'aiChecks.strabismus': "Ko'zning qiyshayishi",
    'aiChecks.ptosis': "Ptoz (ko'z qovoq tushishi)",
    'aiChecks.cornea': "Shoh parda bulutlanishi",
    'aiChecks.reflex': "G'ayrioddiy refleks",
    'aiChecks.retina': "To'r parda muammolari",
    'aiChecks.pupil': "Qorachiq anomaliyasi",
    'aiChecks.conjunctiva': "Kon'yunktiva o'zgarishlari",
    'analysis.title': "Chuqur AI tahlili",
    'analysis.subtitle': "Gemini 2.0 Flash har bir patologiyani tahlil qilmoqda...",
    'analysis.subtitleMock': "Rasm ishlanmoqda (demo rejim)...",
    'analysis.wait': "Chuqur tahlil 10–20 soniya olishi mumkin",
    'analysis.step1': "Ko'z tuzilmalari aniqlanmoqda",
    'analysis.step2': "Qorachiq, to'r parda va shoh parda batafsil tahlil qilinmoqda",
    'analysis.step3': "8 ta patologiya og'irlik baholovi bilan tekshirilmoqda",
    'analysis.step4': "Refleks naqshlari va tekislash baholanmoqda",
    'analysis.step5': "Batafsil klinik hisobot yaratilmoqda",
    'analysis.error': "AI tahlili muvaffaqiyatsiz — demo natija ko'rsatilmoqda.",
    'results.title': "Skrining natijalari",
    'results.normal': "Me'yorida",
    'results.deviation': "Mumkin bo'lgan og'ish aniqlandi",
    'results.confidence': "Ishonch",
    'results.findings': "AI klinik topilmalari",
    'results.recommendation': "Tavsiya",
    'results.pathologyCheck': "Chuqur patologiya tahlili",
    'results.aiPowered': "Gemini 2.0 Flash Vision asosida",
    'results.demoMode': "Demo rejim — AI kaliti yo'q",
    'button.newScreening': "Yangi skrining",
    'button.shareResults': "Natijalarni ulashish",
    'results.emergency': "Shoshilinch maslahat kerakmi?",
    'results.emergencyText':
      "Professional baholash uchun imkon qadar tezroq mahalliy oftalmolog yoki bolalar ko'z shifokori bilan bog'laning.",
    'results.timestamp': "Natijalar yaratilgan sana",
    'results.at': "soat",
    'pathology.leukocoria': "Leykokoria (oq refleks)",
    'pathology.strabismus': "Ko'zning qiyshayishi",
    'pathology.ptosis': "Ptoz (ko'z qovoq tushishi)",
    'pathology.cornealOpacity': "Shoh parda bulutlanishi",
    'pathology.unusualReflection': "G'ayrioddiy refleks",
    'pathology.retinaIssues': "To'r parda muammolari",
    'pathology.pupilAnomaly': "Qorachiq anomaliyasi",
    'pathology.conjunctivalIssues': "Kon'yunktiva muammolari",
    'pathology.detected': "Aniqlandi",
    'pathology.notDetected': "Aniqlanmadi",
    'apikey.title': "Gemini AI sozlamalari",
    'apikey.subtitle': "Haqiqiy chuqur AI ko'z tahlili",
    'apikey.info':
      "Haqiqiy AI tahlilini yoqish uchun bepul Google Gemini API kaliti kerak. Kalit brauzeringizda mahalliy saqlanadi.",
    'apikey.getKey': "Google AI Studioda bepul kalit oling",
    'apikey.label': "Gemini API kaliti",
    'apikey.save': "Saqlash va AI ni yoqish",
    'apikey.saved': "Saqlandi!",
    'apikey.change': "Kalitni o'zgartirish",
    'apikey.clear': "O'chirish",
    'apikey.connected': "AI ulandi — Gemini Vision chuqur tahlili yoqildi",
    'apikey.notConnected': "API kaliti yo'q — demo rejim",
    'apikey.security': "Kalit faqat brauzeringizning localStorage-da saqlanadi",
  },
} as const;

type TranslationKey = keyof typeof translations.en;

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('eyeblick_lang');
    return (saved as Language) || 'en';
  });

  const setLanguageAndSave = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('eyeblick_lang', lang);
  };

  const t = (key: string): string => {
    const dict = translations[language] as Record<string, string>;
    return dict[key] ?? (translations.en as Record<string, string>)[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: setLanguageAndSave, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
