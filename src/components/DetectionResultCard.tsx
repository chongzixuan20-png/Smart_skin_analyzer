import React from 'react';
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles,
  Info,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { DiseaseType, DetectionResult } from '../types';
import { CLINICAL_ASSESSMENTS, DISEASE_PRESETS } from '../data/diseaseDatabase';

interface DetectionResultCardProps {
  disease: DiseaseType;
  modelConfidence: number | string;
  isFrozen: boolean;
  findings?: string;
}

export const DetectionResultCard: React.FC<DetectionResultCardProps> = ({
  disease,
  modelConfidence,
  isFrozen,
  findings
}) => {
  const confValue = typeof modelConfidence === 'string' ? parseFloat(modelConfidence) || 0 : modelConfidence;
  const isHealthy = disease === 'Healthy Skin';
  const preset = DISEASE_PRESETS.find(p => p.id.toLowerCase() === disease.toLowerCase());

  const getConfidenceBadgeColor = (val: number, healthy: boolean) => {
    if (healthy) return 'bg-emerald-50 text-emerald-700 border-emerald-300';
    if (val >= 0.8) return 'bg-rose-50 text-rose-700 border-rose-300';
    if (val >= 0.5) return 'bg-amber-50 text-amber-700 border-amber-300';
    return 'bg-blue-50 text-blue-700 border-blue-300';
  };

  const getProgressBarColor = (val: number, healthy: boolean) => {
    if (healthy) return 'bg-gradient-to-r from-emerald-500 to-teal-500';
    if (val >= 0.8) return 'bg-gradient-to-r from-rose-500 to-amber-500';
    if (val >= 0.5) return 'bg-gradient-to-r from-amber-400 to-orange-500';
    return 'bg-gradient-to-r from-blue-500 to-teal-500';
  };

  return (
    <div className="glass-panel p-6 space-y-5 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl shadow-inner ${isHealthy ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white' : 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white'}`}>
            {isHealthy ? <ShieldCheck className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">AI Detection Result</h3>
            <p className="text-xs text-slate-500">
              {isFrozen ? 'Frozen Snapshot Diagnostic Evaluation' : 'Direct Real-Time Skin & Lesion Analysis'}
            </p>
          </div>
        </div>

        {disease !== 'None' && (
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border flex items-center gap-1 ${getConfidenceBadgeColor(confValue, isHealthy)}`}>
            {isHealthy ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Healthy Skin Confirmed</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                <span>{confValue >= 0.8 ? 'High Confidence Disease Match' : 'Disease Lesion Detected'}</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Main Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Detected Disease Box */}
        <div className={`p-5 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-300 ${
          isHealthy 
            ? 'bg-emerald-50/80 border-emerald-200/60' 
            : disease !== 'None' 
              ? 'bg-rose-50/80 border-rose-200/60' 
              : 'bg-white/60 border-slate-200/60'
        }`}>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
            Detected Condition
          </span>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap">
            <b id="disease" className={`text-3xl font-extrabold tracking-tight ${
              isHealthy ? 'text-emerald-900' : disease !== 'None' ? 'bg-clip-text text-transparent bg-gradient-to-r from-rose-600 to-red-600' : 'text-slate-900'
            }`}>
              {disease}
            </b>
            {isHealthy ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                Non-Pathological
              </span>
            ) : preset ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                {preset.category}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-slate-600 mt-2">
            {findings || (isHealthy 
              ? 'Uniform skin texture with normal barrier and no visible disease lesions.'
              : preset 
                ? preset.description 
                : 'Awaiting direct skin scanning or camera input...')}
          </p>
        </div>

        {/* Model Confidence Box */}
        <div className="p-5 rounded-2xl bg-white/60 border border-slate-200/60 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Model Confidence Score
            </span>
            <span className={`text-xs font-mono font-bold ${isHealthy ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {(confValue * 100).toFixed(0)}%
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <b id="model_conf" className={`text-4xl font-black font-mono ${isHealthy ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {confValue.toFixed(2)}
            </b>
            <span className="text-xs text-slate-400 font-normal">/ 1.00 max</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(confValue, isHealthy)}`}
              style={{ width: `${Math.min(confValue * 100, 100)}%` }}
            />
          </div>
        </div>

      </div>

      {/* Clinical guidance banner */}
      {disease !== 'None' && (
        <div className={`p-3.5 rounded-xl border flex items-start gap-3 text-xs ${
          isHealthy 
            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' 
            : 'bg-blue-50/70 border-blue-100 text-blue-900'
        }`}>
          {isHealthy ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <p className={`font-semibold ${isHealthy ? 'text-emerald-950' : 'text-blue-950'}`}>
              {isHealthy ? 'Clinical Screening Status:' : 'Preliminary Clinical Assessment Note:'}
            </p>
            <p className="text-slate-600 leading-relaxed">
              {CLINICAL_ASSESSMENTS[disease] || 'Skin evaluated by AI model.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

