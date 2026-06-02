import { Languages } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage, Language } from '../contexts/LanguageContext';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  const languageLabels: Record<Language, string> = {
    en: 'EN',
    ru: 'RU',
    uz: 'UZ',
  };

  const languageCycle: Record<Language, Language> = {
    en: 'ru',
    ru: 'uz',
    uz: 'en',
  };

  const handleLanguageToggle = () => {
    setLanguage(languageCycle[language]);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLanguageToggle}
      className="flex items-center gap-2"
    >
      <Languages className="size-4" />
      <span className="font-semibold">{languageLabels[language]}</span>
    </Button>
  );
}