import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Data Types ────────────────────────────────────────────────────────────────

export type Severity = 'none' | 'mild' | 'moderate' | 'severe';
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type UrgencyLevel = 'routine' | 'soon' | 'urgent' | 'emergency';
export type ImageQuality = 'good' | 'fair' | 'poor';

export interface PathologyDetail {
  detected: boolean;
  severity: Severity;
  details: string;
  differentials?: string[];
}

export interface PathologyFlags {
  leukocoria: PathologyDetail;
  strabismus: PathologyDetail;
  ptosis: PathologyDetail;
  cornealOpacity: PathologyDetail;
  unusualReflection: PathologyDetail;
  retinaIssues: PathologyDetail;
  pupilAnomaly: PathologyDetail;
  conjunctivalIssues: PathologyDetail;
}

export interface AnalysisResult {
  status: 'normal' | 'deviation';
  confidence: number;
  imageQuality: ImageQuality;
  overallRisk: RiskLevel;
  urgency: UrgencyLevel;
  findings: string[];
  recommendation: string;
  pathologies: PathologyFlags;
  aiPowered?: boolean;
  error?: string;
}

// ─── Storage ───────────────────────────────────────────────────────────────────

const API_KEY_STORAGE_KEY = 'eyeblick_gemini_api_key';

export function getStoredApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE_KEY) || '';
}
export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE_KEY, key.trim());
}
export function clearApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE_KEY);
}

// ─── Prompt ────────────────────────────────────────────────────────────────────

function getAnalysisPrompt(language: 'en' | 'ru'): string {
  if (language === 'ru') {
    return `Ты — экспертная AI-система педиатрической офтальмологии, специализирующаяся на скрининге фотографий детских глаз. Проведи ГЛУБОКИЙ клинический анализ каждой патологии по отдельности.

МЕТОДОЛОГИЯ АНАЛИЗА — проверь каждый пункт строго и независимо:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 1: ЛЕЙКОКОРИЯ (Белый зрачковый рефлекс)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Цвет зрачкового рефлекса: красный/оранжевый (НОРМА) или белый/жёлтый/серый (ПАТОЛОГИЯ)?
• Симметрия рефлекса обоих глаз (если видны оба)
• Равномерность и яркость рефлекса
• Частичный vs полный белый рефлекс
Дифференциальный ряд при выявлении: ретинобластома, катаракта, ретинопатия недоношенных, болезнь Коатса, персистирующее фетальное кровообращение стекловидного тела, токсокароз
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 2: КОСОГЛАЗИЕ (Страбизм)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Тест Гиршберга: расположение световых рефлексов на роговицах симметрично?
• Тип отклонения: эзотропия (внутрь), экзотропия (наружу), гипер/гипотропия (вверх/вниз)
• Угол отклонения (мал <15°, умеренный 15-30°, большой >30°)
• Постоянное vs периодическое косоглазие (по признакам на фото)
• Риск амблиопии (ленивого глаза)
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 3: ПТОЗ (Опущение века)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Положение верхнего края века относительно зрачка и лимба
• MRD1 (расстояние край-рефлекс): норма ≥3.5 мм; <2 мм — выраженный птоз
• Асимметрия между правым и левым веком
• Перекрывает ли веко зрачок? (риск депривационной амблиопии)
• Компенсаторное положение головы или поднятие бровей
Степени: нет / слабая (1-2мм) / умеренная (2-3мм) / выраженная (>3мм)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 4: ПОМУТНЕНИЕ РОГОВИЦЫ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Прозрачность роговицы: есть ли мутность, непрозрачность?
• Локализация: центральное (критично) vs периферическое
• Степень: небула (едва заметна), макула (умеренная), лейкома (плотная)
• Васкуляризация роговицы (наличие сосудов = хроническое воспаление)
• Возможные причины: инфекция, травма, врождённое нарушение
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 5: АНОМАЛЬНЫЙ СВЕТОВОЙ РЕФЛЕКС
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Цвет рефлекса вспышки: нормальный красный/оранжевый или аномальный?
• Паттерн отражения: правильный vs неправильный/асимметричный
• Отсутствие рефлекса с одной стороны
• Яркость и равномерность рефлекса
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 6: ПАТОЛОГИЯ СЕТЧАТКИ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Видимые изменения сетчатки через зрачок
• Признаки ретинопатии: кровоизлияния, экссудаты, новые сосуды
• Аномалии диска зрительного нерва (если видно)
• Изменения в макулярной области
• Признаки отслойки сетчатки
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 7: АНОМАЛИИ ЗРАЧКА
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Форма зрачка: круглая (норма) vs неправильная
• Анизокория: разница диаметров зрачков >1 мм = патология
• Дискория: деформация края зрачка
• Колобома радужки
• Реакция на свет (оценочно по форме)
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ПАТОЛОГИЯ 8: КОНЪЮНКТИВА И СКЛЕРА
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Детальная проверка:
• Гиперемия конъюнктивы: нет / умеренная / выраженная
• Иктеричность склер (желтушность)
• Субконъюнктивальные кровоизлияния
• Птеригиум или пингвекула
• Папиллярная или фолликулярная реакция
• Хемоз (отёк конъюнктивы)
Степени: нет / слабая / умеренная / выраженная

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ОЦЕНКА КАЧЕСТВА ИЗОБРАЖЕНИЯ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Резкость: достаточная для анализа?
• Освещение: равномерное, достаточное?
• Угол съёмки: фронтальный?
• Видимая область: весь глаз, зрачок, радужка?

КРИТИЧЕСКИ ВАЖНО:
1. Анализируй КАЖДУЮ патологию НЕЗАВИСИМО с конкретными клиническими наблюдениями
2. Это ТОЛЬКО предварительный скрининг — НЕ диагноз
3. При плохом качестве изображения — указывай это явно в деталях
4. Оценивай срочность реально: не все отклонения требуют экстренного вмешательства
5. Лейкокория — всегда ВЫСОКАЯ СРОЧНОСТЬ (ретинобластома)

Отвечай ТОЛЬКО JSON без какого-либо другого текста или markdown:
{
  "status": "normal" | "deviation",
  "confidence": <целое число 55-95>,
  "imageQuality": "good" | "fair" | "poor",
  "overallRisk": "low" | "moderate" | "high" | "critical",
  "urgency": "routine" | "soon" | "urgent" | "emergency",
  "findings": ["<наблюдение 1>", "<наблюдение 2>", "<наблюдение 3>", "<наблюдение 4>", "<наблюдение 5>"],
  "recommendation": "<конкретная клиническая рекомендация 2-3 предложения>",
  "pathologies": {
    "leukocoria": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание зрачкового рефлекса на основе изображения>",
      "differentials": ["<диф. диагноз 1>", "<диф. диагноз 2>"]
    },
    "strabismus": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание выравнивания глаз>",
      "differentials": ["<тип страбизма если есть>"]
    },
    "ptosis": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание положения верхнего века>",
      "differentials": ["<возможная причина>"]
    },
    "cornealOpacity": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание прозрачности роговицы>",
      "differentials": ["<возможная причина>"]
    },
    "unusualReflection": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание паттерна светового рефлекса>",
      "differentials": []
    },
    "retinaIssues": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание видимой сетчатки>",
      "differentials": ["<возможная патология>"]
    },
    "pupilAnomaly": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание формы и размера зрачков>",
      "differentials": ["<возможная причина>"]
    },
    "conjunctivalIssues": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<конкретное описание конъюнктивы и склеры>",
      "differentials": ["<возможная причина>"]
    }
  }
}`;
  }

  // English prompt
  return `You are an expert pediatric ophthalmology AI screening system. Perform a DEEP, SYSTEMATIC clinical analysis of each pathology independently from this eye photograph.

ANALYSIS METHODOLOGY — check each section rigorously and independently:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 1: LEUKOCORIA (White Pupil Reflex)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Pupil reflex color: red/orange (NORMAL) vs white/yellow/gray (ABNORMAL)?
• Symmetry of reflex in both eyes if both visible
• Uniformity and brightness of reflex
• Partial vs complete white reflex coverage
Differentials if detected: retinoblastoma, cataract, retinopathy of prematurity, Coats disease, persistent fetal vasculature, toxocariasis
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 2: STRABISMUS (Eye Misalignment)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Hirschberg test simulation: are corneal light reflexes symmetric?
• Deviation type: esotropia (inward), exotropia (outward), hyper/hypotropia (vertical)
• Deviation angle estimation: small <15°, moderate 15-30°, large >30°
• Constant vs intermittent strabismus (from photo evidence)
• Amblyopia risk assessment
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 3: PTOSIS (Eyelid Drooping)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Upper eyelid margin position vs pupil center and limbus
• MRD1 (margin-to-reflex distance): normal ≥3.5mm; <2mm = severe ptosis
• Asymmetry between right and left upper eyelids
• Is the eyelid occluding the pupil? (deprivation amblyopia risk)
• Compensatory chin-up head posture or brow elevation
Severity scale: none / mild (1-2mm) / moderate (2-3mm) / severe (>3mm)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 4: CORNEAL OPACITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Corneal transparency: any cloudiness or opacification?
• Location: central (vision-threatening) vs peripheral
• Opacity grade: nebula (faint, barely visible), macula (moderate), leukoma (dense, white)
• Corneal vascularization (new vessels = chronic inflammation)
• Possible etiology: infection, trauma, congenital
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 5: ABNORMAL LIGHT REFLEX
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Flash reflex color: normal red/orange vs abnormal white/yellow/green?
• Reflex pattern: normal round vs irregular/asymmetric?
• Absent reflex in one eye?
• Brightness and distribution uniformity
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 6: RETINAL ISSUES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Visible retinal changes through the pupil
• Retinopathy signs: hemorrhages, exudates, neovascularization
• Optic disc anomalies if visible
• Macular area changes
• Retinal detachment signs
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 7: PUPIL ANOMALIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Pupil shape: round (normal) vs irregular?
• Anisocoria: pupil diameter difference >1mm = pathological
• Dyscoria: irregular pupil border
• Iris coloboma
• Light reaction estimation
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PATHOLOGY 8: CONJUNCTIVAL & SCLERAL CHANGES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Detailed examination:
• Conjunctival hyperemia: none / mild / severe
• Scleral icterus (jaundice)
• Subconjunctival hemorrhage
• Pterygium or pinguecula
• Papillary or follicular reaction
• Chemosis (conjunctival edema)
Severity scale: none / mild / moderate / severe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMAGE QUALITY ASSESSMENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Sharpness: adequate for clinical analysis?
• Lighting: uniform and adequate?
• Angle: frontal / slightly off-axis?
• Coverage: full eye, pupil, iris visible?

CRITICAL RULES:
1. Analyze EACH pathology INDEPENDENTLY with specific clinical observations from what you actually see
2. This is PRELIMINARY SCREENING ONLY — not a medical diagnosis
3. If image quality is poor, state this explicitly in details for each finding
4. Assess urgency realistically: not all deviations need emergency attention
5. Leukocoria ALWAYS = HIGH urgency (retinoblastoma must be excluded)
6. Be specific about what IS visible in the image, not just what could theoretically be present

Respond ONLY with valid JSON, no markdown, no preamble, no explanation:
{
  "status": "normal" | "deviation",
  "confidence": <integer 55-95>,
  "imageQuality": "good" | "fair" | "poor",
  "overallRisk": "low" | "moderate" | "high" | "critical",
  "urgency": "routine" | "soon" | "urgent" | "emergency",
  "findings": ["<finding 1>", "<finding 2>", "<finding 3>", "<finding 4>", "<finding 5>"],
  "recommendation": "<specific 2-3 sentence clinical recommendation>",
  "pathologies": {
    "leukocoria": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of pupil reflex from this image>",
      "differentials": ["<differential 1>", "<differential 2>"]
    },
    "strabismus": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of eye alignment>",
      "differentials": ["<type if present>"]
    },
    "ptosis": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of upper eyelid position>",
      "differentials": ["<possible cause>"]
    },
    "cornealOpacity": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of corneal clarity>",
      "differentials": ["<possible cause>"]
    },
    "unusualReflection": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of light reflex pattern>",
      "differentials": []
    },
    "retinaIssues": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of visible retinal appearance>",
      "differentials": ["<possible pathology>"]
    },
    "pupilAnomaly": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of pupil shape and size>",
      "differentials": ["<possible cause>"]
    },
    "conjunctivalIssues": {
      "detected": true|false,
      "severity": "none"|"mild"|"moderate"|"severe",
      "details": "<specific description of conjunctiva and sclera>",
      "differentials": ["<possible cause>"]
    }
  }
}`;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function defaultPathology(severity: Severity = 'none'): PathologyDetail {
  return { detected: false, severity, details: 'Not clearly assessable from the provided image.', differentials: [] };
}

function buildDefaultPathologies(): PathologyFlags {
  return {
    leukocoria: defaultPathology(),
    strabismus: defaultPathology(),
    ptosis: defaultPathology(),
    cornealOpacity: defaultPathology(),
    unusualReflection: defaultPathology(),
    retinaIssues: defaultPathology(),
    pupilAnomaly: defaultPathology(),
    conjunctivalIssues: defaultPathology(),
  };
}

function mergePathology(parsed: unknown): PathologyDetail {
  const p = parsed as Record<string, unknown>;
  if (!p || typeof p !== 'object') return defaultPathology();
  return {
    detected: Boolean(p.detected),
    severity: (['none', 'mild', 'moderate', 'severe'].includes(p.severity as string)
      ? p.severity
      : 'none') as Severity,
    details: typeof p.details === 'string' ? p.details : 'No specific details available.',
    differentials: Array.isArray(p.differentials) ? (p.differentials as string[]) : [],
  };
}

// ─── Main Analysis ─────────────────────────────────────────────────────────────

export async function analyzeEyeImage(
  imageFile: File,
  apiKey: string,
  language: 'en' | 'ru' = 'en'
): Promise<AnalysisResult> {
  if (!apiKey) throw new Error('No API key provided');

  const genAI = new GoogleGenerativeAI(apiKey);

  // Use gemini-2.0-flash for best vision + speed balance
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.1,       // low temp = more consistent clinical output
      topP: 0.8,
      maxOutputTokens: 2000,
    },
  });

  const base64Data = await fileToBase64(imageFile);
  const mimeType = (imageFile.type || 'image/jpeg') as
    | 'image/jpeg'
    | 'image/png'
    | 'image/webp'
    | 'image/gif';

  const imagePart = { inlineData: { data: base64Data, mimeType } };
  const prompt = getAnalysisPrompt(language);

  const result = await model.generateContent([prompt, imagePart]);
  const response = await result.response;
  const text = response.text();

  // Strip potential markdown fences
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid AI response — no JSON found');

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error('Failed to parse AI response JSON');
  }

  const rawP = (parsed.pathologies || {}) as Record<string, unknown>;

  return {
    status: parsed.status === 'normal' ? 'normal' : 'deviation',
    confidence: Math.min(95, Math.max(55, Number(parsed.confidence) || 72)),
    imageQuality: (['good', 'fair', 'poor'].includes(parsed.imageQuality as string)
      ? parsed.imageQuality
      : 'fair') as ImageQuality,
    overallRisk: (['low', 'moderate', 'high', 'critical'].includes(parsed.overallRisk as string)
      ? parsed.overallRisk
      : 'low') as RiskLevel,
    urgency: (['routine', 'soon', 'urgent', 'emergency'].includes(parsed.urgency as string)
      ? parsed.urgency
      : 'routine') as UrgencyLevel,
    findings: Array.isArray(parsed.findings) ? (parsed.findings as string[]) : [],
    recommendation: typeof parsed.recommendation === 'string' ? parsed.recommendation : '',
    pathologies: {
      leukocoria: mergePathology(rawP.leukocoria),
      strabismus: mergePathology(rawP.strabismus),
      ptosis: mergePathology(rawP.ptosis),
      cornealOpacity: mergePathology(rawP.cornealOpacity),
      unusualReflection: mergePathology(rawP.unusualReflection),
      retinaIssues: mergePathology(rawP.retinaIssues),
      pupilAnomaly: mergePathology(rawP.pupilAnomaly),
      conjunctivalIssues: mergePathology(rawP.conjunctivalIssues),
    },
    aiPowered: true,
  };
}

// ─── Mock / Demo fallback ──────────────────────────────────────────────────────

export function getMockAnalysisResult(language: 'en' | 'ru'): AnalysisResult {
  const isNormal = Math.random() > 0.4;
  const isRu = language === 'ru';

  if (isNormal) {
    return {
      status: 'normal',
      confidence: 84 + Math.floor(Math.random() * 10),
      imageQuality: 'good',
      overallRisk: 'low',
      urgency: 'routine',
      findings: isRu
        ? [
            'Роговица прозрачная, без видимых помутнений',
            'Зрачковый рефлекс симметричный, красно-оранжевый — норма',
            'Положение глазных яблок симметричное, косоглазие не выявлено',
            'Веки без признаков птоза, MRD1 в норме',
            'Конъюнктива и склера без патологических изменений',
          ]
        : [
            'Cornea appears clear without visible opacities',
            'Pupil reflex symmetric and red-orange — within normal range',
            'Eye alignment symmetric, no strabismus detected',
            'Eyelids show no ptosis, MRD1 within normal limits',
            'Conjunctiva and sclera without pathological changes',
          ],
      recommendation: isRu
        ? 'Предварительный скрининг не выявил признаков патологии. Продолжайте плановые осмотры у педиатра и офтальмолога согласно возрастному календарю.'
        : 'Preliminary screening shows no signs of pathology. Continue scheduled pediatric and ophthalmology check-ups according to the age-appropriate calendar.',
      pathologies: {
        leukocoria: { detected: false, severity: 'none', details: isRu ? 'Рефлекс красный/оранжевый, симметричный — норма.' : 'Reflex is red/orange, symmetric — normal.', differentials: [] },
        strabismus: { detected: false, severity: 'none', details: isRu ? 'Роговичные рефлексы симметричны, отклонений нет.' : 'Corneal reflexes symmetric, no deviation detected.', differentials: [] },
        ptosis: { detected: false, severity: 'none', details: isRu ? 'Верхние веки симметричны, зрачки полностью открыты.' : 'Upper eyelids symmetric, pupils fully uncovered.', differentials: [] },
        cornealOpacity: { detected: false, severity: 'none', details: isRu ? 'Роговица прозрачная, без помутнений.' : 'Cornea is transparent, no opacities.', differentials: [] },
        unusualReflection: { detected: false, severity: 'none', details: isRu ? 'Паттерн светового рефлекса нормальный.' : 'Light reflex pattern appears normal.', differentials: [] },
        retinaIssues: { detected: false, severity: 'none', details: isRu ? 'Видимая сетчатка без выраженных отклонений.' : 'Visible retinal area without obvious abnormalities.', differentials: [] },
        pupilAnomaly: { detected: false, severity: 'none', details: isRu ? 'Зрачки круглые, симметричные, нормального размера.' : 'Pupils round, symmetric, normal size.', differentials: [] },
        conjunctivalIssues: { detected: false, severity: 'none', details: isRu ? 'Конъюнктива розовая, без гиперемии или отёка.' : 'Conjunctiva pink, no hyperemia or edema.', differentials: [] },
      },
      aiPowered: false,
    };
  }

  return {
    status: 'deviation',
    confidence: 74 + Math.floor(Math.random() * 14),
    imageQuality: 'fair',
    overallRisk: 'high',
    urgency: 'urgent',
    findings: isRu
      ? [
          'Выявлена асимметрия зрачковых рефлексов — необходима проверка на лейкокорию',
          'Возможная девиация правого глаза кнутри — подозрение на эзотропию',
          'Лёгкое опущение верхнего века правого глаза (возможный птоз ~1.5 мм)',
          'Роговица слева с едва заметным помутнением в нижнепериферической зоне',
          'Рекомендуется срочная офтальмологическая консультация',
        ]
      : [
          'Asymmetric pupil reflexes detected — leukocoria screening required',
          'Possible inward deviation of the right eye — esotropia suspected',
          'Mild right upper eyelid drooping observed (possible ptosis ~1.5mm)',
          'Left cornea shows faint peripheral opacity in inferior-nasal zone',
          'Urgent ophthalmological consultation is recommended',
        ],
    recommendation: isRu
      ? 'Выявлено несколько потенциальных отклонений, требующих профессиональной оценки. Рекомендована срочная консультация детского офтальмолога в течение 1-2 дней. Асимметрия рефлексов требует исключения ретинобластомы.'
      : 'Multiple potential deviations detected requiring professional evaluation. Urgent pediatric ophthalmologist consultation is recommended within 1-2 days. Reflex asymmetry requires exclusion of retinoblastoma.',
    pathologies: {
      leukocoria: { detected: true, severity: 'moderate', details: isRu ? 'Асимметричный зрачковый рефлекс: правый тусклее, с желтоватым оттенком.' : 'Asymmetric pupil reflex: right eye duller with yellowish tint.', differentials: isRu ? ['Ретинобластома', 'Катаракта', 'Болезнь Коатса'] : ['Retinoblastoma', 'Cataract', "Coats' disease"] },
      strabismus: { detected: true, severity: 'mild', details: isRu ? 'Лёгкое отклонение правого глаза кнутри ~10-12°.' : 'Mild inward deviation of right eye ~10-12°.', differentials: isRu ? ['Эзотропия'] : ['Esotropia'] },
      ptosis: { detected: true, severity: 'mild', details: isRu ? 'Правое верхнее веко опущено приблизительно на 1.5 мм.' : 'Right upper eyelid appears approximately 1.5mm lower than left.', differentials: isRu ? ['Врождённый птоз'] : ['Congenital ptosis'] },
      cornealOpacity: { detected: true, severity: 'mild', details: isRu ? 'Слабое периферическое помутнение левой роговицы в зоне 6 часов.' : 'Faint peripheral opacity left cornea at 6 o\'clock position.', differentials: isRu ? ['Перенесённый кератит'] : ['Post-keratitis scar'] },
      unusualReflection: { detected: true, severity: 'moderate', details: isRu ? 'Неравномерный рефлекс правого глаза, отличается от нормального.' : 'Irregular right eye reflex pattern, differing from normal.', differentials: [] },
      retinaIssues: { detected: false, severity: 'none', details: isRu ? 'Видимая сетчатка без выраженных изменений при данном качестве снимка.' : 'Visible retina without obvious changes at this image quality.', differentials: [] },
      pupilAnomaly: { detected: false, severity: 'none', details: isRu ? 'Форма зрачков круглая, размер в норме.' : 'Pupils appear round, normal size bilaterally.', differentials: [] },
      conjunctivalIssues: { detected: false, severity: 'none', details: isRu ? 'Конъюнктива без значительной гиперемии.' : 'Conjunctiva without significant hyperemia.', differentials: [] },
    },
    aiPowered: false,
  };
}
