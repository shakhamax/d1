import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function DisclaimerBanner() {
  const { t } = useLanguage();
  
  return (
    <div className="bg-blue-500/10 backdrop-blur-sm border border-blue-400/20 rounded-lg p-4 mb-6">
      <div className="flex gap-3">
        <AlertCircle className="size-5 text-blue-300 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-100">
          <p className="font-semibold mb-1 text-blue-200">{t('disclaimer.title')}</p>
          <p className="text-blue-300/90 text-xs leading-relaxed">
            {t('disclaimer.text')}
          </p>
        </div>
      </div>
    </div>
  );
}