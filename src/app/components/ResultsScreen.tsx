import {
  CheckCircle, AlertTriangle, ArrowLeft, Share2, FileText, Sparkles, Brain,
  ShieldCheck, ShieldAlert, Zap, Eye, AlertOctagon, Activity, Clock
} from 'lucide-react';
import { Button } from './ui/button';
import { DisclaimerBanner } from './DisclaimerBanner';
import { LanguageToggle } from './LanguageToggle';
import { useLanguage } from '../contexts/LanguageContext';
import type { AnalysisResult, PathologyFlags, Severity, RiskLevel, UrgencyLevel } from '../services/aiAnalysis';

interface ResultsScreenProps {
  imageUrl: string;
  result: AnalysisResult;
  onNewScan: () => void;
}

// ─── Helper components ──────────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity: Severity }) {
  const map: Record<Severity, { label: string; className: string }> = {
    none:     { label: 'None',     className: 'bg-green-500/20 text-green-300 border border-green-400/30' },
    mild:     { label: 'Mild',     className: 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30' },
    moderate: { label: 'Moderate', className: 'bg-orange-500/20 text-orange-300 border border-orange-400/30' },
    severe:   { label: 'Severe',   className: 'bg-red-500/20 text-red-300 border border-red-400/30' },
  };
  const { label, className } = map[severity] ?? map.none;
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  );
}

function RiskBadge({ risk }: { risk: RiskLevel }) {
  const map: Record<RiskLevel, { label: string; bg: string; icon: React.ReactNode }> = {
    low:      { label: 'LOW RISK',      bg: 'bg-green-500/20 border-green-400/40 text-green-300',   icon: <ShieldCheck className="size-4" /> },
    moderate: { label: 'MODERATE RISK', bg: 'bg-yellow-500/20 border-yellow-400/40 text-yellow-300', icon: <AlertTriangle className="size-4" /> },
    high:     { label: 'HIGH RISK',     bg: 'bg-orange-500/20 border-orange-400/40 text-orange-300', icon: <ShieldAlert className="size-4" /> },
    critical: { label: 'CRITICAL RISK', bg: 'bg-red-500/20 border-red-400/40 text-red-300',         icon: <AlertOctagon className="size-4" /> },
  };
  const { label, bg, icon } = map[risk] ?? map.low;
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold ${bg}`}>
      {icon}
      {label}
    </div>
  );
}

function UrgencyBanner({ urgency, isRu }: { urgency: UrgencyLevel; isRu: boolean }) {
  if (urgency === 'routine') return null;
  const map: Record<string, { label: string; labelRu: string; bg: string }> = {
    soon:      { label: 'See a doctor within 1–2 weeks',     labelRu: 'Обратитесь к врачу в течение 1–2 недель',  bg: 'bg-yellow-500/20 border-yellow-400/40 text-yellow-200' },
    urgent:    { label: 'Ophthalmologist needed within 48 h', labelRu: 'Нужен офтальмолог в течение 48 часов',    bg: 'bg-orange-500/20 border-orange-400/40 text-orange-200' },
    emergency: { label: '⚠ EMERGENCY — Seek care today',     labelRu: '⚠ СРОЧНО — Обратитесь сегодня',           bg: 'bg-red-500/20 border-red-400/40 text-red-200' },
  };
  const entry = map[urgency];
  if (!entry) return null;
  return (
    <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 mb-4 text-sm font-semibold ${entry.bg}`}>
      <Clock className="size-4 flex-shrink-0" />
      {isRu ? entry.labelRu : entry.label}
    </div>
  );
}

function ImageQualityBar({ quality }: { quality: string }) {
  const map: Record<string, { pct: number; color: string; label: string }> = {
    good: { pct: 90, color: 'bg-green-400',  label: 'Good' },
    fair: { pct: 55, color: 'bg-yellow-400', label: 'Fair' },
    poor: { pct: 25, color: 'bg-red-400',    label: 'Poor' },
  };
  const q = map[quality] ?? map.fair;
  return (
    <div className="flex items-center gap-2 text-xs text-blue-300 mt-1">
      <span>Image quality:</span>
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${q.color}`} style={{ width: `${q.pct}%` }} />
      </div>
      <span className="text-white/60">{q.label}</span>
    </div>
  );
}

// ─── Pathology card ─────────────────────────────────────────────────────────────

type PathKey = keyof PathologyFlags;

const PATHOLOGY_META: Array<{
  key: PathKey;
  icon: React.ReactNode;
  labelEn: string;
  labelRu: string;
}> = [
  { key: 'leukocoria',        icon: <Eye className="size-3.5" />,          labelEn: 'Leukocoria',           labelRu: 'Лейкокория' },
  { key: 'strabismus',        icon: <Activity className="size-3.5" />,     labelEn: 'Strabismus',           labelRu: 'Косоглазие' },
  { key: 'ptosis',            icon: <AlertTriangle className="size-3.5" />, labelEn: 'Ptosis',              labelRu: 'Птоз' },
  { key: 'cornealOpacity',    icon: <Zap className="size-3.5" />,           labelEn: 'Corneal Opacity',     labelRu: 'Помутнение роговицы' },
  { key: 'unusualReflection', icon: <Sparkles className="size-3.5" />,     labelEn: 'Unusual Reflex',       labelRu: 'Аномальный рефлекс' },
  { key: 'retinaIssues',      icon: <ShieldAlert className="size-3.5" />,  labelEn: 'Retinal Issues',       labelRu: 'Патология сетчатки' },
  { key: 'pupilAnomaly',      icon: <AlertOctagon className="size-3.5" />, labelEn: 'Pupil Anomaly',        labelRu: 'Аномалия зрачка' },
  { key: 'conjunctivalIssues',icon: <AlertTriangle className="size-3.5" />,labelEn: 'Conjunctival Issues',  labelRu: 'Патология конъюнктивы' },
];

function PathologyCard({ pathKey, detail, isRu }: {
  pathKey: PathKey;
  detail: AnalysisResult['pathologies'][PathKey];
  isRu: boolean;
}) {
  const meta = PATHOLOGY_META.find(m => m.key === pathKey)!;
  const detected = detail.detected;
  const severity = detail.severity;

  const cardBg = detected
    ? severity === 'severe'   ? 'bg-red-950/70 border-red-400/50'
    : severity === 'moderate' ? 'bg-orange-950/60 border-orange-400/40'
    :                           'bg-yellow-950/60 border-yellow-400/30'
    : 'bg-green-950/40 border-green-500/20';

  const headerColor = detected
    ? severity === 'severe'   ? 'text-red-300'
    : severity === 'moderate' ? 'text-orange-300'
    :                           'text-yellow-300'
    : 'text-green-300';

  return (
    <div className={`rounded-xl border p-4 transition-all ${cardBg}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className={`flex items-center gap-1.5 font-semibold text-sm ${headerColor}`}>
          {meta.icon}
          <span>{isRu ? meta.labelRu : meta.labelEn}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <SeverityBadge severity={severity} />
          <span className={`text-xs font-bold ${detected ? 'text-red-400' : 'text-green-400'}`}>
            {detected ? (isRu ? '⚠ Выявлено' : '⚠ Detected') : (isRu ? '✓ Норма' : '✓ Normal')}
          </span>
        </div>
      </div>
      <p className="text-xs text-white/60 leading-relaxed mb-2">
        {detail.details}
      </p>
      {detected && detail.differentials && detail.differentials.length > 0 && (
        <div className="mt-2">
          <p className="text-[10px] text-white/40 mb-1 uppercase tracking-wider">
            {isRu ? 'Диф. диагноз:' : 'Differentials:'}
          </p>
          <div className="flex flex-wrap gap-1">
            {detail.differentials.map((d, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/50">
                {d}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────────

export function ResultsScreen({ imageUrl, result, onNewScan }: ResultsScreenProps) {
  const { t, language } = useLanguage();
  const isRu = language === 'ru';
  const isNormal = result.status === 'normal';
  const detectedCount = PATHOLOGY_META.filter(m => result.pathologies[m.key]?.detected).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 p-4 pb-10">
      <div className="max-w-md mx-auto w-full">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onNewScan} className="rounded-full text-white hover:bg-white/10">
              <ArrowLeft className="size-5" />
            </Button>
            <h1 className="text-xl font-bold text-white">{t('results.title')}</h1>
          </div>
          <LanguageToggle />
        </div>

        {/* Image Preview */}
        <div className="mb-5 rounded-xl overflow-hidden shadow-lg shadow-blue-500/30 border-2 border-white/20">
          <img src={imageUrl} alt="Analyzed eye" className="w-full h-44 object-cover" />
        </div>

        {/* AI / Demo badge + image quality */}
        <div className="mb-4">
          <div className="flex items-center justify-between">
            {result.aiPowered ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/20 border border-purple-400/30 rounded-full">
                <Sparkles className="size-3 text-purple-400" />
                <span className="text-xs text-purple-300">{t('results.aiPowered')}</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full">
                <Brain className="size-3 text-blue-400" />
                <span className="text-xs text-blue-300">{t('results.demoMode')}</span>
              </div>
            )}
            <RiskBadge risk={result.overallRisk} />
          </div>
          {result.imageQuality && <ImageQualityBar quality={result.imageQuality} />}
        </div>

        {/* Urgency banner */}
        <UrgencyBanner urgency={result.urgency} isRu={isRu} />

        {/* Result Status Card */}
        <div className={`rounded-xl shadow-lg border-2 p-5 mb-4 ${
          isNormal
            ? 'bg-green-950/60 border-green-500/40 backdrop-blur-md'
            : 'bg-amber-950/60 border-amber-500/40 backdrop-blur-md'
        }`}>
          <div className="flex items-start gap-4">
            {isNormal ? (
              <div className="flex-shrink-0 size-12 bg-green-500/20 rounded-full flex items-center justify-center border border-green-400/30">
                <CheckCircle className="size-7 text-green-400" />
              </div>
            ) : (
              <div className="flex-shrink-0 size-12 bg-amber-500/20 rounded-full flex items-center justify-center border border-amber-400/30">
                <AlertTriangle className="size-7 text-amber-400" />
              </div>
            )}
            <div className="flex-1">
              <h2 className={`text-lg font-bold mb-1 ${isNormal ? 'text-green-300' : 'text-amber-300'}`}>
                {isNormal ? t('results.normal') : t('results.deviation')}
              </h2>
              <div className="flex items-center gap-2">
                <p className={`text-sm ${isNormal ? 'text-green-400/80' : 'text-amber-400/80'}`}>
                  {t('results.confidence')}: {result.confidence}%
                </p>
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${isNormal ? 'bg-green-400' : 'bg-amber-400'}`}
                    style={{ width: `${result.confidence}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <DisclaimerBanner />

        {/* ── Deep Pathology Analysis ── */}
        <div className="bg-white/5 backdrop-blur-md rounded-xl border border-white/15 p-4 mb-4">
          <h3 className="font-bold text-white mb-1 flex items-center gap-2 text-sm">
            {detectedCount === 0
              ? <ShieldCheck className="size-4 text-green-400" />
              : <ShieldAlert className="size-4 text-amber-400" />}
            {isRu ? 'Детальный анализ патологий' : 'Deep Pathology Analysis'}
          </h3>
          <p className="text-xs text-blue-300 mb-4">
            {detectedCount === 0
              ? (isRu ? '✓ 0 / 8 патологий выявлено' : '✓ 0 / 8 pathologies detected')
              : (isRu ? `⚠ ${detectedCount} / 8 патологий выявлено` : `⚠ ${detectedCount} / 8 pathologies detected`)}
          </p>
          <div className="space-y-3">
            {PATHOLOGY_META.map(({ key }) => (
              <PathologyCard
                key={key}
                pathKey={key}
                detail={result.pathologies[key]}
                isRu={isRu}
              />
            ))}
          </div>
        </div>

        {/* Findings */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 p-5 mb-4">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <FileText className="size-5 text-blue-300" />
            {t('results.findings')}
          </h3>
          <ul className="space-y-3">
            {result.findings.map((finding, i) => (
              <li key={i} className="flex gap-3 text-sm text-blue-100">
                <span className={`flex-shrink-0 size-1.5 rounded-full mt-1.5 ${isNormal ? 'bg-green-400' : 'bg-amber-400'}`} />
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendation */}
        <div className={`rounded-xl border-2 p-5 mb-5 backdrop-blur-md ${
          isNormal ? 'bg-blue-950/50 border-blue-400/30' : 'bg-red-950/50 border-red-400/40'
        }`}>
          <h3 className={`font-semibold mb-3 flex items-center gap-2 ${isNormal ? 'text-blue-300' : 'text-red-300'}`}>
            {isNormal ? <CheckCircle className="size-5" /> : <AlertTriangle className="size-5" />}
            {t('results.recommendation')}
          </h3>
          <p className={`text-sm leading-relaxed ${isNormal ? 'text-blue-200' : 'text-red-200'}`}>
            {result.recommendation}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={onNewScan}
            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50"
            size="lg"
          >
            <ArrowLeft className="size-5 mr-2" />
            {t('button.newScreening')}
          </Button>

          <Button
            variant="outline"
            className="w-full h-12 text-base font-semibold border-2 border-white/30 bg-white/5 hover:bg-white/10 text-white"
            size="lg"
            onClick={() => {
              const text = `${isRu ? 'Результаты скрининга зрения' : 'Eye Screening Results'} — EYEBLICK\n${isRu ? 'Статус' : 'Status'}: ${isNormal ? (isRu ? 'Норма' : 'Normal') : (isRu ? 'Выявлено отклонение' : 'Deviation Detected')}\n${isRu ? 'Достоверность' : 'Confidence'}: ${result.confidence}%\n${isRu ? 'Риск' : 'Risk'}: ${result.overallRisk.toUpperCase()}`;
              if (navigator.share) {
                navigator.share({ title: 'EYEBLICK Screening', text });
              } else {
                navigator.clipboard?.writeText(text);
              }
            }}
          >
            <Share2 className="size-5 mr-2" />
            {t('button.shareResults')}
          </Button>
        </div>

        {/* Emergency */}
        {!isNormal && (
          <div className="mt-5 bg-red-950/60 border-2 border-red-400/40 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-sm font-semibold text-red-300 mb-2">{t('results.emergency')}</p>
            <p className="text-xs text-red-200/80">{t('results.emergencyText')}</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 mb-2">
          <p className="text-xs text-blue-300/60">
            {t('results.timestamp')} {new Date().toLocaleDateString()} {t('results.at')} {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}
