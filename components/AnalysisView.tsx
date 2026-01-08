
import React from 'react';
import { AnalysisResult } from '../types';
import ScoreChart from './ScoreChart';

interface AnalysisViewProps {
  result: AnalysisResult;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result }) => {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 5) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const dimensions = [
    { key: 'curiosity_gap', label: 'Curiosity' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'emotional_pull', label: 'Emotion' },
    { key: 'specificity', label: 'Specificity' },
    { key: 'audience_fit', label: 'Audience' },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Score Circle Overview */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-5">
          <div className="flex-shrink-0 relative">
             <div className="w-20 h-20 rounded-full border-4 border-indigo-50 flex items-center justify-center">
                <span className={`text-3xl font-black ${result.overall_hook_score >= 7 ? 'text-indigo-600' : 'text-slate-700'}`}>
                   {result.overall_hook_score}
                </span>
             </div>
             <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-slate-900 text-[9px] text-white px-2 py-0.5 rounded-full font-bold">HOOK</div>
          </div>
          <div>
             <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Audit Summary</h4>
             <p className="text-sm font-medium text-slate-600 italic leading-snug">
                "{result.headline.length > 80 ? result.headline.substring(0, 80) + '...' : result.headline}"
             </p>
          </div>
      </div>

      {/* Strategic Balance Chart - Smaller for extension */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Strategic Balance</h3>
        <div className="h-48">
           <ScoreChart scores={result.scores} />
        </div>
      </div>

      {/* Diagnostic Breakdown */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Diagnostics</h3>
        {dimensions.map(({ key, label }) => {
          const data = result.scores[key];
          return (
            <div key={key} className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm flex gap-3 items-start">
              <span className={`flex-shrink-0 w-10 h-10 rounded-lg border flex items-center justify-center text-sm font-black ${getScoreColor(data.score)}`}>
                {data.score}
              </span>
              <div className="flex-1">
                <div className="text-sm font-bold text-slate-800 mb-0.5">{label}</div>
                <p className="text-xs text-slate-500 leading-tight">
                  {data.reasoning}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Improvement Suggestions */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
        <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4">Strategic Roadmap</h3>
        <ul className="space-y-3">
          {result.improvement_suggestions.map((suggestion, idx) => (
            <li key={idx} className="flex gap-3 items-start">
              <span className="flex-shrink-0 w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-indigo-400 border border-indigo-900/50">
                {idx + 1}
              </span>
              <p className="text-[11px] text-slate-300 leading-relaxed">{suggestion}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AnalysisView;
