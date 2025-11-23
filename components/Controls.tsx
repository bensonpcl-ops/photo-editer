import React from 'react';
import { ImageSize, AspectRatio, GenerationConfig } from '../types';

interface ControlsProps {
  config: GenerationConfig;
  onChange: (config: GenerationConfig) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  disabled: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ config, onChange, isGenerating, onGenerate, disabled }) => {
  const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...config, size: e.target.value as ImageSize });
  };

  const handleRatioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...config, aspectRatio: e.target.value as AspectRatio });
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg space-y-6">
      <div className="flex justify-between items-center border-b border-slate-700 pb-4">
        <h3 className="text-lg font-semibold text-white">Step 2: Generation Settings</h3>
        <span className="text-xs font-mono text-pink-400 bg-pink-400/10 px-2 py-1 rounded">Nano Banana Pro</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-400">Image Size (Quality)</label>
          <select 
            value={config.size}
            onChange={handleSizeChange}
            disabled={disabled || isGenerating}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:opacity-50"
          >
            <option value={ImageSize.SIZE_1K}>1K (Standard)</option>
            <option value={ImageSize.SIZE_2K}>2K (High Res)</option>
            <option value={ImageSize.SIZE_4K}>4K (Ultra Res)</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-400">Aspect Ratio</label>
          <select 
            value={config.aspectRatio}
            onChange={handleRatioChange}
            disabled={disabled || isGenerating}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:opacity-50"
          >
            <option value={AspectRatio.SQUARE}>1:1 (Square)</option>
            <option value={AspectRatio.PORTRAIT}>3:4 (Portrait)</option>
            <option value={AspectRatio.LANDSCAPE}>4:3 (Landscape)</option>
            <option value={AspectRatio.TALL}>9:16 (Story)</option>
            <option value={AspectRatio.WIDE}>16:9 (Cinema)</option>
          </select>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={disabled || isGenerating}
        className={`w-full py-4 rounded-lg font-bold text-lg shadow-lg transition-all transform flex items-center justify-center space-x-2
          ${disabled || isGenerating
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white hover:shadow-indigo-500/25 active:scale-[0.98]'
          }`}
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Generating Localized Artwork...</span>
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            <span>Generate Localized Image</span>
          </>
        )}
      </button>
      
      {!disabled && !isGenerating && (
         <p className="text-center text-xs text-slate-500">
           Generates a completely new image based on the original layout using Nano Banana Pro.
         </p>
      )}
    </div>
  );
};
