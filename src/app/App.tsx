import { useState } from 'react';
import { UploadScreen } from './components/UploadScreen';
import { AnalysisScreen } from './components/AnalysisScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { LanguageProvider } from './contexts/LanguageContext';
import type { AnalysisResult } from './services/aiAnalysis';

type AppScreen = 'upload' | 'analysis' | 'results';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleImageSelected = (file: File) => {
    const imageUrl = URL.createObjectURL(file);
    setSelectedImage(imageUrl);
    setSelectedFile(file);
    setCurrentScreen('analysis');
  };

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setCurrentScreen('results');
  };

  const handleNewScan = () => {
    setCurrentScreen('upload');
    setSelectedImage(null);
    setSelectedFile(null);
    setAnalysisResult(null);
  };

  return (
    <LanguageProvider>
      <div className="size-full">
        {currentScreen === 'upload' && (
          <UploadScreen onImageSelected={handleImageSelected} />
        )}

        {currentScreen === 'analysis' && selectedImage && (
          <AnalysisScreen
            imageUrl={selectedImage}
            imageFile={selectedFile}
            onAnalysisComplete={handleAnalysisComplete}
          />
        )}

        {currentScreen === 'results' && selectedImage && analysisResult && (
          <ResultsScreen
            imageUrl={selectedImage}
            result={analysisResult}
            onNewScan={handleNewScan}
          />
        )}
      </div>
    </LanguageProvider>
  );
}
