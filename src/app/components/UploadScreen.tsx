import { Camera, Upload, Sparkles, Settings, Zap, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { DisclaimerBanner } from './DisclaimerBanner';
import { LanguageToggle } from './LanguageToggle';
import { ApiKeyModal } from './ApiKeyModal';
import { useLanguage } from '../contexts/LanguageContext';
import { getStoredApiKey } from '../services/aiAnalysis';
import { useState, useEffect } from 'react';

interface UploadScreenProps {
  onImageSelected: (file: File) => void;
}

// Inline SVG logo — no external asset needed
function EyeblickLogo() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1e40af" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
        </radialGradient>
        <radialGradient id="iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="60%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
        <radialGradient id="pupil" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill="url(#bg)" />
      {/* Eye outline */}
      <path d="M10 60 C25 30, 95 30, 110 60 C95 90, 25 90, 10 60 Z" fill="none" stroke="#60a5fa" strokeWidth="2" opacity="0.6" />
      {/* Iris */}
      <circle cx="60" cy="60" r="26" fill="url(#iris)" />
      {/* Iris lines */}
      {[0, 30, 60, 90, 120, 150].map((angle, i) => (
        <line
          key={i}
          x1={60 + 12 * Math.cos(angle * Math.PI / 180)}
          y1={60 + 12 * Math.sin(angle * Math.PI / 180)}
          x2={60 + 26 * Math.cos(angle * Math.PI / 180)}
          y2={60 + 26 * Math.sin(angle * Math.PI / 180)}
          stroke="#93c5fd"
          strokeWidth="0.8"
          opacity="0.5"
        />
      ))}
      {/* Pupil */}
      <circle cx="60" cy="60" r="12" fill="url(#pupil)" />
      {/* Shine */}
      <circle cx="54" cy="54" r="4" fill="white" opacity="0.8" />
      <circle cx="66" cy="56" r="2" fill="white" opacity="0.4" />
      {/* Scan lines */}
      <line x1="10" y1="55" x2="110" y2="55" stroke="#22d3ee" strokeWidth="0.6" opacity="0.4" strokeDasharray="3 6" />
      <line x1="10" y1="65" x2="110" y2="65" stroke="#22d3ee" strokeWidth="0.6" opacity="0.4" strokeDasharray="3 6" />
      {/* Corner brackets */}
      <path d="M18 42 L18 35 L25 35" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M95 42 L95 35 L88 35" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M18 78 L18 85 L25 85" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M95 78 L95 85 L88 85" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function UploadScreen({ onImageSelected }: UploadScreenProps) {
  const { t } = useLanguage();
  const [showApiModal, setShowApiModal] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    setHasApiKey(!!getStoredApiKey());
  }, []);

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onImageSelected(file);
  };

  const handleApiKeySaved = () => {
    setHasApiKey(!!getStoredApiKey());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 p-6 flex flex-col">
      <div className="flex-1 max-w-md mx-auto w-full flex flex-col">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <LanguageToggle />
          <button
            onClick={() => setShowApiModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all"
            style={{
              background: hasApiKey ? 'rgba(34,197,94,0.1)' : 'rgba(251,191,36,0.1)',
              borderColor: hasApiKey ? 'rgba(34,197,94,0.3)' : 'rgba(251,191,36,0.3)',
              color: hasApiKey ? '#4ade80' : '#fbbf24',
            }}
          >
            {hasApiKey
              ? <><Zap className="size-3" /> {t('aiStatus.active')}</>
              : <><Settings className="size-3" /> {t('aiStatus.setup')}</>}
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl blur-xl opacity-60 animate-pulse" />
              <div className="relative bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-sm p-4 rounded-3xl border border-white/30 shadow-2xl">
                <EyeblickLogo />
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">{t('app.title')}</h1>
          <p className="text-blue-200 text-base">{t('app.subtitle')}</p>

          {hasApiKey && (
            <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-purple-400/30 rounded-full">
              <Sparkles className="size-3 text-purple-300" />
              <span className="text-xs text-purple-200">Gemini 2.0 Flash Vision AI</span>
            </div>
          )}
        </div>

        <DisclaimerBanner />

        {/* What AI checks */}
        <div className="bg-white/8 backdrop-blur-md rounded-xl border border-white/15 p-5 mb-4">
          <h2 className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
            <Eye className="size-4 text-cyan-400" />
            {t('aiChecks.title')}
          </h2>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              t('aiChecks.leukocoria'),
              t('aiChecks.strabismus'),
              t('aiChecks.ptosis'),
              t('aiChecks.cornea'),
              t('aiChecks.reflex'),
              t('aiChecks.retina'),
              t('aiChecks.pupil'),
              t('aiChecks.conjunctiva'),
            ].map((label, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-blue-200">
                <span className="size-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 p-5 mb-4">
          <h2 className="font-semibold text-white mb-3">{t('howItWorks.title')}</h2>
          <ol className="space-y-2.5 text-sm text-blue-100">
            {[t('howItWorks.step1'), t('howItWorks.step2'), t('howItWorks.step3')].map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center size-6 bg-blue-400/30 text-blue-100 rounded-full text-xs font-semibold">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Photo Guidelines */}
        <div className="bg-amber-500/15 backdrop-blur-md border border-amber-400/25 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-amber-200 mb-2 text-sm">{t('photoGuidelines.title')}</h3>
          <ul className="space-y-1 text-xs text-amber-100">
            {[
              t('photoGuidelines.lighting'),
              t('photoGuidelines.focus'),
              t('photoGuidelines.quality'),
              t('photoGuidelines.frame'),
            ].map((tip, i) => (
              <li key={i}>• {tip}</li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 mt-auto">
          <label htmlFor="camera-input" className="block">
            <Button
              className="w-full h-14 text-base font-semibold bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50"
              size="lg" asChild
            >
              <span className="cursor-pointer flex items-center justify-center gap-2">
                <Camera className="size-5" />
                {t('button.takePhoto')}
              </span>
            </Button>
            <input id="camera-input" type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
          </label>

          <label htmlFor="file-input" className="block">
            <Button
              variant="outline"
              className="w-full h-14 text-base font-semibold border-2 border-white/30 bg-white/5 hover:bg-white/10 text-white"
              size="lg" asChild
            >
              <span className="cursor-pointer flex items-center justify-center gap-2">
                <Upload className="size-5" />
                {t('button.uploadPhoto')}
              </span>
            </Button>
            <input id="file-input" type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
        </div>

        <div className="text-center mt-6 mb-2">
          <p className="text-xs text-blue-300/60">{t('footer.developed')}</p>
        </div>
      </div>

      <ApiKeyModal
        isOpen={showApiModal}
        onClose={() => setShowApiModal(false)}
        onSaved={handleApiKeySaved}
        currentKey={getStoredApiKey()}
      />
    </div>
  );
}
