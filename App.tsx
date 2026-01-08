
import React, { useState } from 'react';
import { AnalysisResult, LoadingState } from './types';
import { analyzeHeadline } from './services/geminiService';
import AnalysisView from './components/AnalysisView';

const App: React.FC = () => {
  const [headline, setHeadline] = useState('');
  const [loading, setLoading] = useState<LoadingState>(LoadingState.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!headline.trim()) return;

    setLoading(LoadingState.ANALYZING);
    setError(null);
    try {
      const data = await analyzeHeadline(headline);
      setResult(data);
      setLoading(LoadingState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during analysis.');
      setLoading(LoadingState.ERROR);
    }
  };

  const handleGrabFromPage = async () => {
    try {
      // Cast window to any to safely access the 'chrome' API in an extension context and resolve TS errors.
      const chrome = (window as any).chrome;

      // Check if we are running as a Chrome Extension by verifying the chrome and tabs APIs.
      if (!chrome || !chrome.tabs) {
        setError("This feature only works when installed as a Chrome Extension.");
        return;
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) return;

      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Priority 1: User selection
          const selection = window.getSelection()?.toString();
          if (selection && selection.length > 3) return selection;

          // Priority 2: Main H1
          const h1 = document.querySelector('h1')?.innerText;
          if (h1) return h1;

          // Priority 3: Page Title
          return document.title;
        }
      });

      const extractedText = results[0]?.result;
      if (extractedText) {
        setHeadline(extractedText.trim().substring(0, 200));
        setError(null);
      }
    } catch (err) {
      console.error("Failed to grab headline:", err);
      setError("Enable extension permissions to grab from page.");
    }
  };

  const handleReset = () => {
    setHeadline('');
    setResult(null);
    setLoading(LoadingState.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-700 pb-8">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center shadow-md">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="font-bold text-lg tracking-tight text-slate-900">HookLens<span className="text-indigo-600">Pro</span></h1>
        </div>
        {loading === LoadingState.SUCCESS && (
          <button onClick={handleReset} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-wider">
            Reset
          </button>
        )}
      </nav>

      <main className="p-4">
        {/* Intro Section - Compact for Extension */}
        {loading === LoadingState.IDLE && !result && (
          <div className="text-center mb-6 mt-2">
            <h2 className="text-xl font-extrabold text-slate-900 mb-2">Headline Audit</h2>
            <p className="text-sm text-slate-600 px-4">AI-powered diagnostic analysis for growth marketers.</p>
          </div>
        )}

        {/* Input Form */}
        <div className="mb-6">
          <form onSubmit={handleAnalyze} className="space-y-3">
            <div className="relative">
              <textarea
                rows={3}
                placeholder="Paste headline or grab from page..."
                className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base font-medium placeholder:text-slate-400 resize-none shadow-sm transition-all"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                disabled={loading === LoadingState.ANALYZING}
              />
              {/* Floating Grab Button */}
              <button
                type="button"
                onClick={handleGrabFromPage}
                title="Extract from Current Page"
                className="absolute right-2 bottom-2 p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-white rounded-lg border border-slate-200 hover:border-indigo-200 transition-all shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </button>
            </div>
            
            <button
              type="submit"
              disabled={loading === LoadingState.ANALYZING || !headline.trim()}
              className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
            >
              {loading === LoadingState.ANALYZING ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Auditing Strategy...
                </>
              ) : (
                'Run Analysis'
              )}
            </button>
          </form>
          {error && (
            <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 text-xs font-medium text-center">
              {error}
            </div>
          )}
        </div>

        {/* Results Container */}
        {loading === LoadingState.SUCCESS && result && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
             <AnalysisView result={result} />
          </div>
        )}

        {/* Empty State Tips - Only show on Idle */}
        {loading === LoadingState.IDLE && !result && (
          <div className="space-y-4 px-2">
             <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-100 shadow-sm">
                <span className="text-xl">💡</span>
                <div>
                   <h4 className="text-sm font-bold text-slate-800">Pro Tip</h4>
                   <p className="text-xs text-slate-500 leading-tight">Highlight text on any website and click the pointer icon to instantly analyze it.</p>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-3 opacity-60">
                <div className="p-3 rounded-xl border border-slate-200 text-center">
                   <div className="text-lg mb-1">🎯</div>
                   <div className="text-[10px] font-bold uppercase tracking-tighter text-slate-400">Curiosity</div>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 text-center">
                   <div className="text-lg mb-1">✨</div>
                   <div className="text-[10px] font-bold uppercase tracking-tighter text-slate-400">Clarity</div>
                </div>
             </div>
          </div>
        )}
      </main>

      <footer className="px-4 py-4 text-center">
        <p className="text-[10px] text-slate-400 font-medium">
          STRICT DIAGNOSTIC ENGINE v1.0 • GEMINI 3 PRO PREVIEW
        </p>
      </footer>
    </div>
  );
};

export default App;
