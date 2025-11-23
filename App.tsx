import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisTable } from './components/AnalysisTable';
import { Controls } from './components/Controls';
import { AnalysisResult, GenerationConfig, ImageSize, AspectRatio } from './types';
import { analyzeImageText, generateLocalizedImage, ensureApiKey, requestApiKey } from './services/geminiService';

const LANGUAGES = [
  "Traditional Chinese",
  "Simplified Chinese",
  "English",
  "Thai",
  "Japanese",
  "Korean",
  "Vietnamese",
  "Spanish",
  "French",
  "German",
  "Indonesian"
];

const SOURCE_LANGUAGES = ["Auto Detect", ...LANGUAGES];

const App: React.FC = () => {
  const [apiKeyReady, setApiKeyReady] = useState<boolean>(false);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sourceLang, setSourceLang] = useState<string>("Auto Detect");
  const [targetLang, setTargetLang] = useState<string>("Traditional Chinese");

  const [config, setConfig] = useState<GenerationConfig>({
    size: ImageSize.SIZE_1K,
    aspectRatio: AspectRatio.SQUARE,
  });

  // Initial API Key Check
  useEffect(() => {
    const init = async () => {
      try {
        const ready = await ensureApiKey();
        setApiKeyReady(ready);
      } catch (e) {
        console.error("API Key check failed", e);
      }
    };
    init();
  }, []);

  const handleSelectKey = async () => {
    try {
      await requestApiKey();
      // Assume success after dialog, update state
      setApiKeyReady(true);
    } catch (e) {
      setError("Failed to select API key.");
    }
  };

  const handleAnalyze = async (base64: string) => {
    setAnalysisResult(null);
    setGeneratedImage(null);
    setError(null);
    setIsAnalyzing(true);

    try {
      // Need to strip the data:image/xyz;base64, part for the API
      const base64Data = base64.split(',')[1];
      const result = await analyzeImageText(base64Data, sourceLang, targetLang);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please try again. Ensure the image contains clear text.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageSelected = async (base64: string) => {
    setOriginalImage(base64);
    handleAnalyze(base64);
  };

  const handleReAnalyze = () => {
    if (originalImage) {
      handleAnalyze(originalImage);
    }
  };

  const handleTranslationUpdate = (index: number, newText: string) => {
    if (!analysisResult) return;
    
    const updatedPairs = [...analysisResult.pairs];
    updatedPairs[index] = {
      ...updatedPairs[index],
      translated: newText
    };

    setAnalysisResult({
      ...analysisResult,
      pairs: updatedPairs
    });
  };

  const handleGenerate = async () => {
    if (!originalImage || !analysisResult) return;
    
    // Check API key again strictly before generation as it's a paid feature for Veo/Pro Image
    const hasKey = await ensureApiKey();
    if (!hasKey) {
        await handleSelectKey();
        return; // User needs to re-click after selecting
    }

    setIsGenerating(true);
    setError(null);

    try {
      const base64Data = originalImage.split(',')[1];
      const resultImage = await generateLocalizedImage(base64Data, analysisResult, config);
      setGeneratedImage(resultImage);
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("Requested entity was not found")) {
        // Reset key state if invalid
        setApiKeyReady(false);
        setError("API Key invalid or project not found. Please select a valid key.");
      } else {
        setError("Failed to generate image. " + (err.message || "Unknown error"));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (!apiKeyReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-6">
          DesignLocalize AI
        </h1>
        <p className="text-slate-400 max-w-md mb-8">
          To use the high-quality Nano Banana Pro image generation models, you must provide a valid API key from a paid Google Cloud Project.
        </p>
        <button 
          onClick={handleSelectKey}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-indigo-500/25"
        >
          Select API Key
        </button>
        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noreferrer"
          className="mt-6 text-sm text-slate-500 hover:text-indigo-400 underline"
        >
          View Billing Documentation
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
              DL
            </div>
            <h1 className="text-xl font-bold text-slate-100 tracking-tight">DesignLocalize AI</h1>
          </div>
          <div className="flex items-center space-x-4 text-sm text-slate-400">
            <span className="hidden md:inline">Gemini 3 Pro (Thinking)</span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline">Nano Banana Pro</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-6 py-4 rounded-xl flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input & Analysis */}
          <div className="lg:col-span-5 space-y-6">
            <section>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="bg-slate-700 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">1</span>
                Upload Source
              </h2>

              {/* Language Selection */}
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 grid grid-cols-2 gap-4 mb-4 shadow-sm">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Source Language</label>
                  <select 
                    value={sourceLang}
                    onChange={(e) => setSourceLang(e.target.value)}
                    disabled={isAnalyzing}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    {SOURCE_LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Target Language</label>
                  <select 
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    disabled={isAnalyzing}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
              </div>

              <ImageUploader onImageSelected={handleImageSelected} />
            </section>

            {originalImage && (
              <div className="relative rounded-xl overflow-hidden border border-slate-700 group shadow-lg">
                 <img src={originalImage} alt="Original" className="w-full object-cover" />
                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                   <span className="text-white font-medium bg-black/60 px-4 py-2 rounded-full backdrop-blur-sm">Original Image</span>
                   {!isAnalyzing && (
                    <button 
                      onClick={handleReAnalyze}
                      className="text-white font-medium bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-full backdrop-blur-sm transition-colors shadow-lg"
                    >
                      Re-Analyze
                    </button>
                   )}
                 </div>
              </div>
            )}

            {isAnalyzing && (
              <div className="flex items-center justify-center py-12 space-x-3 text-indigo-400 bg-slate-800 rounded-xl border border-slate-700 animate-pulse">
                <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="font-medium">Detecting & Translating...</span>
              </div>
            )}

            {analysisResult && !isAnalyzing && (
              <AnalysisTable 
                analysis={analysisResult} 
                onUpdateTranslation={handleTranslationUpdate}
              />
            )}
          </div>

          {/* Right Column: Generation Controls & Result */}
          <div className="lg:col-span-7 space-y-6">
            <section>
               <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="bg-slate-700 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">2</span>
                Generate Localization
              </h2>
              
              <Controls 
                config={config} 
                onChange={setConfig} 
                isGenerating={isGenerating} 
                onGenerate={handleGenerate}
                disabled={!analysisResult}
              />
            </section>

            <div className="bg-slate-800 rounded-xl border border-slate-700 min-h-[400px] flex items-center justify-center relative overflow-hidden shadow-2xl">
              {generatedImage ? (
                <div className="w-full h-full relative group">
                  <img src={generatedImage} alt="Localized" className="w-full h-auto object-contain max-h-[800px]" />
                   <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a 
                      href={generatedImage} 
                      download="localized_image.png"
                      className="bg-white text-slate-900 px-4 py-2 rounded-lg font-semibold shadow-lg hover:bg-indigo-50 transition-colors flex items-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center p-12">
                   {isGenerating ? (
                      <div className="space-y-4">
                        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-indigo-300 animate-pulse">Designing localized asset...</p>
                        <p className="text-slate-500 text-xs max-w-xs mx-auto">This may take a few seconds. Nano Banana Pro is reconstructing the image with new text.</p>
                      </div>
                   ) : (
                      <div className="space-y-4 opacity-50">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-slate-400 font-medium">Result will appear here</p>
                      </div>
                   )}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;