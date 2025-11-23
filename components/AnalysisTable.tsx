import React from 'react';
import { AnalysisResult } from '../types';

interface AnalysisTableProps {
  analysis: AnalysisResult;
  onUpdateTranslation: (index: number, newText: string) => void;
}

export const AnalysisTable: React.FC<AnalysisTableProps> = ({ analysis, onUpdateTranslation }) => {
  return (
    <div className="w-full bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg">
      <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur-sm flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Step 1: Translation Analysis</h3>
        <div className="flex items-center space-x-3">
             <span className="text-xs text-slate-400 italic hidden sm:inline">Edit text to refine localization</span>
             <span className="text-xs font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">Gemini 3 Pro (Thinking)</span>
        </div>
      </div>
      
      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-700/50 text-slate-300 text-sm">
              <th className="px-6 py-3 font-medium w-1/2">Original ({analysis.detectedSourceLang})</th>
              <th className="px-6 py-3 font-medium w-1/2">Target ({analysis.targetLang}) <span className="text-xs font-normal text-indigo-400 ml-1">(Editable)</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {analysis.pairs.map((pair, index) => (
              <tr key={index} className="hover:bg-slate-700/30 transition-colors text-sm group">
                <td className="px-6 py-4 text-slate-300 font-thai align-top pt-5">
                    {pair.original}
                </td>
                <td className="px-6 py-4">
                  <textarea
                    value={pair.translated}
                    onChange={(e) => onUpdateTranslation(index, e.target.value)}
                    rows={Math.max(1, Math.ceil(pair.translated.length / 25))}
                    className="w-full bg-slate-900/40 hover:bg-slate-900/60 border border-transparent hover:border-slate-600 focus:border-indigo-500 rounded px-3 py-2 text-indigo-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all resize-y min-h-[44px]"
                    placeholder="Enter translation..."
                  />
                </td>
              </tr>
            ))}
            {analysis.pairs.length === 0 && (
              <tr>
                <td colSpan={2} className="px-6 py-8 text-center text-slate-500 italic">
                  No text detected or translated yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-slate-900/30 border-t border-slate-700">
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">Design Notes</p>
        <p className="text-sm text-slate-300 leading-relaxed italic">
          "{analysis.designNotes}"
        </p>
      </div>
    </div>
  );
};