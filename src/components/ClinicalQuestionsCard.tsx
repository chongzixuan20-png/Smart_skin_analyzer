import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  HelpCircle, 
  XCircle, 
  ClipboardCheck, 
  ArrowRight, 
  Calculator, 
  FileText, 
  Sparkles,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DiseaseType } from '../types';
import { 
  DISEASE_QUESTIONS, 
  calculateClinicalConfidence, 
  calculateOverallConfidence 
} from '../data/diseaseDatabase';

interface ClinicalQuestionsCardProps {
  disease: DiseaseType;
  modelConfidence: number | string;
  savedAnswers: Record<string, 'Yes' | 'No' | 'Not sure' | ''>;
  savedClinicalConf: string;
  savedOverallConf: string;
  onSubmitAssessment: (data: {
    clinical: number;
    overall: string;
    answers: Record<string, 'Yes' | 'No' | 'Not sure' | ''>;
  }) => void;
  onViewReport?: () => void;
  isSubmitted: boolean;
}

export const ClinicalQuestionsCard: React.FC<ClinicalQuestionsCardProps> = ({
  disease,
  modelConfidence,
  savedAnswers,
  savedClinicalConf,
  savedOverallConf,
  onSubmitAssessment,
  onViewReport,
  isSubmitted
}) => {
  if (disease === 'None' || !DISEASE_QUESTIONS[disease as Exclude<DiseaseType, 'None'>]) {
    return null;
  }

  const questions = DISEASE_QUESTIONS[disease as Exclude<DiseaseType, 'None'>] || [];
  
  const [answers, setAnswers] = useState<Record<string, 'Yes' | 'No' | 'Not sure' | ''>>(savedAnswers || {});
  const [clinicalScore, setClinicalScore] = useState<number>(parseFloat(savedClinicalConf) || 0);
  const [overallScore, setOverallScore] = useState<string>(savedOverallConf || '0');

  useEffect(() => {
    setAnswers(savedAnswers || {});
    setClinicalScore(parseFloat(savedClinicalConf) || 0);
    setOverallScore(savedOverallConf || '0');
  }, [savedAnswers, savedClinicalConf, savedOverallConf, disease]);

  const handleAnswerChange = (question: string, value: 'Yes' | 'No' | 'Not sure') => {
    const updated = { ...answers, [question]: value };
    setAnswers(updated);

    // Dynamic preview of yes count
    let yesCount = 0;
    questions.forEach((q) => {
      if (updated[q] === 'Yes') yesCount++;
    });

    const calculatedClinical = calculateClinicalConfidence(yesCount);
    const modelNum = typeof modelConfidence === 'string' ? parseFloat(modelConfidence) || 0 : modelConfidence;
    const calculatedOverall = calculateOverallConfidence(calculatedClinical, modelNum);

    setClinicalScore(calculatedClinical);
    setOverallScore(calculatedOverall);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let yesCount = 0;
    questions.forEach((q) => {
      if (answers[q] === 'Yes') yesCount++;
    });

    const calculatedClinical = calculateClinicalConfidence(yesCount);
    const modelNum = typeof modelConfidence === 'string' ? parseFloat(modelConfidence) || 0 : modelConfidence;
    const calculatedOverall = calculateOverallConfidence(calculatedClinical, modelNum);

    // trigger confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch {}

    onSubmitAssessment({
      clinical: calculatedClinical,
      overall: calculatedOverall,
      answers
    });
  };

  const answeredCount = questions.filter(q => !!answers[q]).length;
  const isComplete = answeredCount === questions.length;

  return (
    <div id="clinicalCard" className="glass-panel p-6 space-y-6 transition-all animate-in fade-in duration-300">
      
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/50 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Clinical Assessment Questionnaire
              <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-indigo-100 text-indigo-800 shadow-sm border border-indigo-200">
                {disease} Specific
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Answer the clinical diagnostic indicators below to cross-validate AI YOLO detection.
            </p>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white/60 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
          <span>Completion:</span>
          <span className="font-mono text-indigo-600">{answeredCount} / {questions.length}</span>
        </div>
      </div>

      {/* Questions list */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div id="questionList" className="space-y-3.5">
          {questions.map((q, idx) => {
            const currentVal = answers[q] || '';
            return (
              <div 
                key={idx}
                className={`p-5 rounded-2xl border transition-all duration-300 shadow-sm ${
                  currentVal ? 'bg-white/80 border-indigo-200 shadow-indigo-500/5' : 'bg-white/40 border-slate-200 hover:border-indigo-300 hover:bg-white/60'
                }`}
              >
                <p className="text-sm font-bold text-slate-800 mb-4">
                  <span className="text-indigo-600 font-mono mr-1.5">{idx + 1}.</span> {q}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  {/* Yes Option */}
                  <label 
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border cursor-pointer transition-all ${
                      currentVal === 'Yes'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-400 ring-1 ring-emerald-400 font-bold shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${idx}`}
                      value="Yes"
                      checked={currentVal === 'Yes'}
                      onChange={() => handleAnswerChange(q, 'Yes')}
                      className="text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                    />
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Yes</span>
                  </label>

                  {/* No Option */}
                  <label 
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border cursor-pointer transition-all ${
                      currentVal === 'No'
                        ? 'bg-rose-50 text-rose-800 border-rose-400 ring-1 ring-rose-400 font-bold shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${idx}`}
                      value="No"
                      checked={currentVal === 'No'}
                      onChange={() => handleAnswerChange(q, 'No')}
                      className="text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
                    />
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>No</span>
                  </label>

                  {/* Not Sure Option */}
                  <label 
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border cursor-pointer transition-all ${
                      currentVal === 'Not sure'
                        ? 'bg-amber-50 text-amber-800 border-amber-400 ring-1 ring-amber-400 font-bold shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${idx}`}
                      value="Not sure"
                      checked={currentVal === 'Not sure'}
                      onChange={() => handleAnswerChange(q, 'Not sure')}
                      className="text-amber-600 focus:ring-amber-500 h-3.5 w-3.5"
                    />
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Not sure</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action button & Confidence Metrics Display */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              id="submitClinicalBtn"
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 active:scale-[0.98] text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Submit Assessment</span>
            </button>

            {isSubmitted && onViewReport && (
              <button
                type="button"
                onClick={onViewReport}
                className="px-5 py-3 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 active:scale-[0.98] text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 cursor-pointer animate-pulse"
              >
                <FileText className="w-4 h-4" />
                <span>View Full Medical Report</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Diagnostic Confidence Output Cards */}
          <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="text-right">
              <span className="block text-[11px] text-slate-500 uppercase tracking-wider font-medium">
                Clinical Confidence
              </span>
              <b id="clinical_conf" className="text-lg font-bold font-mono text-emerald-600">
                {clinicalScore.toFixed(2)}
              </b>
            </div>

            <div className="h-8 w-px bg-slate-200" />

            <div className="text-right">
              <span className="block text-[11px] text-slate-500 uppercase tracking-wider font-medium">
                Overall Diagnostic Conf.
              </span>
              <b id="overall_conf" className="text-xl font-extrabold font-mono text-blue-700">
                {overallScore}
              </b>
            </div>
          </div>

        </div>
      </form>

      {/* Decision Support Formula Explanation */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Formula: <strong>Overall Confidence = (Clinical + Model) / 2</strong></span>
        <span>Clinical Mapping: [0, 0.4, 0.6, 0.8, 0.95, 0.99]</span>
      </div>

    </div>
  );
};
