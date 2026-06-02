import { useState } from 'react';
import { Key, X, ExternalLink, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { saveApiKey, clearApiKey } from '../services/aiAnalysis';
import { useLanguage } from '../contexts/LanguageContext';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  currentKey: string;
}

export function ApiKeyModal({ isOpen, onClose, onSaved, currentKey }: ApiKeyModalProps) {
  const { t } = useLanguage();
  const [keyInput, setKeyInput] = useState(currentKey ? '••••••••••••••••••••••••••' : '');
  const [showKey, setShowKey] = useState(false);
  const [isEditing, setIsEditing] = useState(!currentKey);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = keyInput.trim();
    if (trimmed && !trimmed.startsWith('•')) {
      saveApiKey(trimmed);
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onSaved();
        onClose();
      }, 1200);
    }
  };

  const handleClear = () => {
    clearApiKey();
    setKeyInput('');
    setIsEditing(true);
    onSaved();
  };

  const handleEdit = () => {
    setKeyInput('');
    setIsEditing(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-gradient-to-br from-slate-800 to-slate-900 border border-white/20 rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 mx-4 mb-0 sm:mb-auto">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
        >
          <X className="size-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
            <Key className="size-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-white font-bold">{t('apikey.title')}</h2>
            <p className="text-blue-300 text-xs">{t('apikey.subtitle')}</p>
          </div>
        </div>

        {/* Info banner */}
        <div className="bg-blue-500/10 border border-blue-400/20 rounded-xl p-4 mb-5">
          <p className="text-blue-200 text-xs leading-relaxed">
            {t('apikey.info')}
          </p>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-2 text-cyan-400 text-xs hover:underline"
          >
            {t('apikey.getKey')} <ExternalLink className="size-3" />
          </a>
        </div>

        {/* Key input */}
        <div className="mb-4">
          <label className="text-white/70 text-xs mb-1.5 block">{t('apikey.label')}</label>
          <div className="relative">
            <input
              type={showKey && isEditing ? 'text' : 'password'}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIza..."
              disabled={!isEditing}
              className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-blue-400/50 pr-10 disabled:opacity-60"
            />
            {isEditing && (
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
              >
                {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Status */}
        {currentKey && !isEditing && (
          <div className="flex items-center gap-2 mb-4 text-green-400 text-xs bg-green-500/10 border border-green-400/20 rounded-lg p-2.5">
            <CheckCircle className="size-4 flex-shrink-0" />
            <span>{t('apikey.connected')}</span>
          </div>
        )}

        {!currentKey && (
          <div className="flex items-center gap-2 mb-4 text-amber-400 text-xs bg-amber-500/10 border border-amber-400/20 rounded-lg p-2.5">
            <AlertCircle className="size-4 flex-shrink-0" />
            <span>{t('apikey.notConnected')}</span>
          </div>
        )}

        {saved && (
          <div className="flex items-center gap-2 mb-4 text-green-400 text-xs bg-green-500/10 border border-green-400/20 rounded-lg p-2.5">
            <CheckCircle className="size-4 flex-shrink-0" />
            <span>{t('apikey.saved')}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {currentKey && !isEditing ? (
            <>
              <Button
                onClick={handleEdit}
                variant="outline"
                className="flex-1 border-white/20 bg-white/5 text-white hover:bg-white/10"
                size="sm"
              >
                {t('apikey.change')}
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                className="border-red-400/30 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                size="sm"
              >
                {t('apikey.clear')}
              </Button>
            </>
          ) : (
            <Button
              onClick={handleSave}
              disabled={!keyInput.trim() || keyInput.startsWith('•')}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold"
              size="sm"
            >
              {saved ? <CheckCircle className="size-4 mr-2" /> : <Key className="size-4 mr-2" />}
              {saved ? t('apikey.saved') : t('apikey.save')}
            </Button>
          )}
        </div>

        {/* Security note */}
        <p className="text-white/30 text-xs text-center mt-4">
          {t('apikey.security')}
        </p>
      </div>
    </div>
  );
}
