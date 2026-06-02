import { useEffect, useState, useRef } from 'react';
import { Loader2, Eye, Sparkles, Brain, Scan, FileSearch, ClipboardList, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { analyzeEyeImage, getStoredApiKey, getMockAnalysisResult } from '../services/aiAnalysis';
import type { AnalysisResult } from '../services/aiAnalysis';

interface AnalysisScreenProps {
  imageUrl: string;
  imageFile?: File | null;
  onAnalysisComplete: (result: AnalysisResult) => void;
}

const STEP_ICONS = [Scan, Eye, Brain, FileSearch, ClipboardList];

export function AnalysisScreen({ imageUrl, imageFile, onAnalysisComplete }: AnalysisScreenProps) {
  const { t, language } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const calledRef = useRef(false);

  const apiKey = getStoredApiKey();
  const hasApiKey = !!apiKey;

  const steps = [
    t('analysis.step1'),
    t('analysis.step2'),
    t('analysis.step3'),
    t('analysis.step4'),
    t('analysis.step5'),
  ];

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    let progressInterval: ReturnType<typeof setInterval>;
    let stepInterval: ReturnType<typeof setInterval>;
    let isMounted = true;

    // Animate progress bar
    progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + (hasApiKey ? 1.2 : 2.5);
      });
    }, 80);

    // Animate steps
    stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= steps.length) {
          clearInterval(stepInterval);
          return prev;
        }
        return next;
      });
    }, hasApiKey ? 1800 : 700);

    const runAnalysis = async () => {
      try {
        let result: AnalysisResult;

        if (hasApiKey && imageFile) {
          result = await analyzeEyeImage(imageFile, apiKey, language);
        } else {
          // Demo mode: simulate delay
          await new Promise((resolve) => setTimeout(resolve, 3200));
          result = getMockAnalysisResult(language);
        }

        if (isMounted) {
          clearInterval(progressInterval);
          clearInterval(stepInterval);
          setProgress(100);
          setCurrentStep(steps.length - 1);
          setTimeout(() => {
            if (isMounted) onAnalysisComplete(result);
          }, 500);
        }
      } catch (err) {
        console.error('AI analysis error:', err);
        if (isMounted) {
          clearInterval(progressInterval);
          clearInterval(stepInterval);
          setErrorMessage(t('analysis.error'));

          // Fallback to mock
          await new Promise((resolve) => setTimeout(resolve, 1500));
          const mockResult = getMockAnalysisResult(language);
          if (isMounted) {
            setProgress(100);
            setTimeout(() => {
              if (isMounted) onAnalysisComplete(mockResult);
            }, 400);
          }
        }
      }
    };

    runAnalysis();

    return () => {
      isMounted = false;
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 p-6 flex flex-col items-center justify-center">
      <div className="max-w-md w-full">
        {/* Image Preview with scanning animation */}
        <div className="mb-8 rounded-xl overflow-hidden shadow-lg shadow-blue-500/30 border-4 border-white/20 relative">
          <img
            src={imageUrl}
            alt="Eye to analyze"
            className="w-full h-64 object-cover"
          />
          {/* Scanning overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80"
              style={{
                top: `${(progress % 100)}%`,
                transition: 'top 0.08s linear',
                boxShadow: '0 0 12px rgba(34,211,238,0.8)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-blue-500/5" />
          </div>
          {/* AI badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1 border border-white/20">
            {hasApiKey ? (
              <><Sparkles className="size-3 text-purple-400" /><span className="text-xs text-purple-300">Gemini AI</span></>
            ) : (
              <><Brain className="size-3 text-blue-400" /><span className="text-xs text-blue-300">Demo</span></>
            )}
          </div>
        </div>

        {/* Analysis Status Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-lg border border-white/20 p-8 text-center mb-6">
          <div className="inline-flex items-center justify-center size-16 bg-blue-400/30 rounded-full mb-4 relative">
            <Eye className="size-8 text-blue-300" />
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/50 animate-ping" />
          </div>

          <h2 className="text-xl font-bold text-white mb-2">
            {t('analysis.title')}
          </h2>

          <p className="text-blue-200 mb-6 text-sm">
            {hasApiKey ? t('analysis.subtitle') : t('analysis.subtitleMock')}
          </p>

          {/* Animated loader */}
          <div className="flex justify-center mb-5">
            <Loader2 className="size-10 text-cyan-400 animate-spin" />
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(to right, #3b82f6, #06b6d4)',
                boxShadow: '0 0 8px rgba(6,182,212,0.6)',
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-blue-400">
            <span>0%</span>
            <span>{Math.round(progress)}%</span>
            <span>100%</span>
          </div>

          <p className="text-sm text-blue-300 mt-4">
            {t('analysis.wait')}
          </p>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-xl p-3 mb-4 text-amber-200 text-xs">
            <AlertCircle className="size-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Analysis steps */}
        <div className="space-y-2">
          {steps.map((step, index) => {
            const StepIcon = STEP_ICONS[index];
            const isActive = index === currentStep;
            const isDone = index < currentStep;
            return (
              <div
                key={index}
                className={`flex items-center gap-3 text-sm rounded-lg p-3 border transition-all duration-500 ${
                  isDone
                    ? 'text-cyan-300 bg-cyan-500/10 border-cyan-400/20'
                    : isActive
                    ? 'text-white bg-white/10 border-white/20'
                    : 'text-blue-300/50 bg-white/3 border-white/5'
                }`}
              >
                <StepIcon
                  className={`size-4 flex-shrink-0 transition-all ${
                    isDone ? 'text-cyan-400' : isActive ? 'text-blue-300 animate-pulse' : 'text-white/20'
                  }`}
                />
                <span>{step}</span>
                {isDone && (
                  <span className="ml-auto text-cyan-400 text-xs">✓</span>
                )}
                {isActive && (
                  <span className="ml-auto">
                    <Loader2 className="size-3 text-blue-300 animate-spin" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
