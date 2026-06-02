# 👁️ EYEBLICK — AI Pediatric Eye Screening

> **AI-powered preliminary eye screening for children using Google Gemini 2.0 Flash Vision**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://typescriptlang.org)
[![Gemini AI](https://img.shields.io/badge/Gemini-2.0_Flash-4285F4?logo=google)](https://ai.google.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

---

## 📱 What it does

EYEBLICK lets a parent or nurse photograph a child's eye and instantly receive a **deep AI-powered analysis** of **8 eye pathologies** with per-pathology severity scoring and clinical observations.

### 🔬 8 Pathologies Analyzed (each independently):

| # | Pathology | Why it matters |
|---|-----------|----------------|
| 1 | **Leukocoria** (white pupil reflex) | #1 sign of retinoblastoma (childhood eye cancer) |
| 2 | **Strabismus** (eye misalignment) | Can cause amblyopia if untreated |
| 3 | **Ptosis** (drooping eyelid) | Risk of deprivation amblyopia |
| 4 | **Corneal Opacity** | Vision-threatening, various causes |
| 5 | **Unusual Light Reflex** | Indirect sign of intraocular pathology |
| 6 | **Retinal Issues** | Retinopathy, detachment signs |
| 7 | **Pupil Anomalies** | Anisocoria, dyscoria, coloboma |
| 8 | **Conjunctival/Scleral Changes** | Inflammation, jaundice, hemorrhage |

### 📊 For each pathology, AI provides:
- ✅ **Detected / Not detected**
- 📊 **Severity**: None / Mild / Moderate / Severe
- 📝 **Specific clinical observation** from the actual image
- 🔍 **Differential diagnoses** (when detected)

### 🚦 Overall assessment:
- **Risk level**: Low / Moderate / High / Critical
- **Urgency**: Routine / Soon / Urgent / Emergency
- **Image quality** assessment
- **5 clinical findings** summary
- **Personalized recommendation**

### 🌍 Languages: English, Russian, Uzbek

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A free [Google Gemini API key](https://aistudio.google.com/app/apikey)

### Install & Run

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/eyeblick-eye-screening.git
cd eyeblick-eye-screening

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open http://localhost:5173
```

### Get a Gemini API Key (free)
1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click **"Create API key"**
3. Copy the key
4. In the app, click **"Set up AI Key"** and paste it
5. The key is stored only in your browser (never sent to any server)

### Build for Production

```bash
npm run build
# Output in /dist — deploy to any static host (Vercel, Netlify, GitHub Pages)
```

---

## 🏗️ Project Structure

```
src/
├── app/
│   ├── App.tsx                          # Root component, screen routing
│   ├── services/
│   │   └── aiAnalysis.ts               # ⭐ Gemini AI integration + deep prompt
│   ├── contexts/
│   │   └── LanguageContext.tsx          # EN / RU / UZ translations
│   └── components/
│       ├── UploadScreen.tsx            # Photo upload / camera
│       ├── AnalysisScreen.tsx          # Loading + progress animation
│       ├── ResultsScreen.tsx           # ⭐ Deep per-pathology results UI
│       ├── ApiKeyModal.tsx             # Gemini key setup modal
│       ├── DisclaimerBanner.tsx        # Medical disclaimer
│       ├── LanguageToggle.tsx          # Language switcher
│       └── ui/                        # shadcn/ui components
└── styles/
    ├── index.css
    ├── tailwind.css
    └── theme.css
```

---

## 🤖 How the AI Prompt Works

The core innovation is in `src/app/services/aiAnalysis.ts`.

Instead of a generic "check for problems" prompt, the system uses a **structured clinical analysis framework** that examines each of the 8 pathologies with specific medical criteria:

```
For LEUKOCORIA, the AI checks:
• Color of pupil reflex: red/orange (normal) vs white/yellow/gray (abnormal)
• Symmetry between both eyes
• Uniformity and brightness
• Partial vs complete coverage
→ Returns: detected bool + severity + specific observation + differentials
```

**Model used**: `gemini-2.0-flash` (best vision + speed combination)  
**Temperature**: `0.1` (low = more consistent clinical output)

---

## ⚠️ Medical Disclaimer

**EYEBLICK is a PRELIMINARY SCREENING TOOL only.**

- It does NOT provide medical diagnosis
- AI analysis may have false positives and false negatives
- Always consult a qualified ophthalmologist for professional evaluation
- Not a medical device — not CE/FDA certified
- Designed to help parents/nurses notice potential issues, not replace doctors

---

## 📦 Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 + TypeScript | UI framework |
| Vite 6 | Build tool |
| Tailwind CSS v4 | Styling |
| shadcn/ui + Radix UI | UI components |
| Google Gemini 2.0 Flash | AI vision analysis |
| `@google/generative-ai` | Gemini SDK |
| Lucide React | Icons |

---

## 📄 License

MIT — free to use, modify, and deploy.

---

## 🙏 Credits

Built with [Google Gemini AI](https://ai.google.dev) • UI components by [shadcn/ui](https://ui.shadcn.com)

> **Remember**: This app is a screening aid, not a replacement for professional medical care.
