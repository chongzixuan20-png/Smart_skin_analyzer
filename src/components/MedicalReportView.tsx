import React, { useRef, useState } from 'react';
import { 
  ArrowLeft, 
  Download, 
  FileCheck, 
  ShieldCheck, 
  AlertCircle, 
  User, 
  CheckCircle2, 
  Activity,
  Award,
  Loader2,
  FileText
} from 'lucide-react';
import { PatientRecord, DiseaseType } from '../types';
import { CLINICAL_ASSESSMENTS, DISEASE_PRESETS } from '../data/diseaseDatabase';
import { generateMedicalReportPdf } from '../services/pdfReportGenerator';

interface MedicalReportViewProps {
  record: PatientRecord;
  onBack: () => void;
}

export const MedicalReportView: React.FC<MedicalReportViewProps> = ({
  record,
  onBack
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const patientId = record['Patient ID'];
  const age = record['Age'];
  const disease = record['Disease'] as DiseaseType;
  const modelConf = record['Model Confidence'];
  const clinicalConf = record['Clinical Confidence'];
  const overallConf = record['Overall Diagnostic Confidence'];
  const time = record['Time'];
  const image = record['Image'];
  const qa = record.qa || {};

  const reportRefNumber = record['Report Reference'] || `SSA-${patientId || '000001'}`;

  const assessment = CLINICAL_ASSESSMENTS[disease] || 'Further clinical evaluation is recommended.';
  const preset = DISEASE_PRESETS.find(p => p.id.toLowerCase() === disease.toLowerCase());

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    setDownloadSuccess(false);

    try {
      const success = await generateMedicalReportPdf(record);
      if (success) {
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 4000);
      }
    } catch (error) {
      console.error('Error generating PDF report:', error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300 pb-12">
      
      {/* Top action toolbar (hidden on print) */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-5 transition-all duration-300 print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-600 bg-white/60 hover:bg-white/80 rounded-xl transition-colors border border-slate-200/50 shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Overview</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {downloadSuccess && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 rounded-xl flex items-center gap-1.5 animate-in fade-in duration-200 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              PDF Downloaded
            </span>
          )}

          {/* Direct PDF Download Button */}
          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 disabled:from-indigo-300 disabled:to-blue-400 rounded-xl transition-all shadow-lg shadow-indigo-500/30 cursor-pointer"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Medical PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Printable Document Container */}
      <div 
        ref={reportRef}
        id="medical-report-document"
        className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-10 space-y-8 print:border-none print:shadow-none print:p-0"
      >
        
        {/* Hospital / Clinic Header */}
        <div className="border-b-2 border-blue-600 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                Smart Skin Analyser
              </h2>
            </div>
            <p className="text-sm font-bold text-blue-700 mt-1">
              Clinical Assessment & Diagnostic Decision-Support Report
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated AI Dermatological Diagnostic System
            </p>
          </div>

          <div className="sm:text-right bg-blue-50/60 p-3 rounded-xl border border-blue-100 print:bg-transparent">
            <span className="block text-[11px] font-mono uppercase text-slate-500 font-semibold">Report Reference</span>
            <span className="text-sm font-mono font-bold text-slate-900">{reportRefNumber}</span>
            <span className="block text-[11px] text-slate-500 font-mono mt-0.5">{time}</span>
          </div>
        </div>

        {/* Report Flow Sections */}
        <div className="report-flow space-y-6">
          
          {/* 1. info-card */}
          <div className="card info-card bg-slate-50/80 rounded-xl p-5 border border-slate-200/90">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Patient Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">Patient ID</span>
                <p className="font-bold text-slate-900 font-mono text-sm mt-0.5">
                  <b>Patient ID:</b> {patientId}
                </p>
              </div>
              <div>
                <span className="text-slate-500 block">Age</span>
                <p className="font-bold text-slate-900 font-mono text-sm mt-0.5">
                  <b>Age:</b> {age} years
                </p>
              </div>
              <div>
                <span className="text-slate-500 block">Assessment Timestamp</span>
                <p className="font-bold text-slate-900 font-mono text-xs mt-0.5">
                  <b>Date:</b> {time}
                </p>
              </div>
            </div>
          </div>

          {/* 2. image-card */}
          <div className="card image-card bg-white rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Captured Image & YOLO Bounding Detection
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-full max-w-[360px] aspect-video sm:aspect-4/3 rounded-xl overflow-hidden bg-slate-950 border-2 border-slate-800 shadow-sm flex items-center justify-center">
                {image && (image.startsWith('data:') || image.startsWith('http')) ? (
                  <img
                    src={image}
                    alt="Captured Skin Lesion"
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-slate-400 text-xs font-mono">
                    [Image: {image}]
                  </div>
                )}
                {/* Bounding box annotation on captured snapshot */}
                {disease !== 'None' && preset && (
                  <div 
                    className="absolute border-2 border-blue-400 bg-blue-500/20 rounded pointer-events-none"
                    style={{
                      left: `${preset.box.x}%`,
                      top: `${preset.box.y}%`,
                      width: `${preset.box.width}%`,
                      height: `${preset.box.height}%`
                    }}
                  >
                    <div className="absolute -top-5 left-0 bg-blue-600 text-white text-[10px] font-bold font-mono px-1.5 py-0.2 rounded shadow">
                      {disease} {modelConf}
                    </div>
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-600 space-y-2 flex-1">
                <p className="font-semibold text-slate-900">ESP32-CAM Image Capture Metadata:</p>
                <ul className="list-disc list-inside space-y-1 text-slate-500 font-mono text-[11px]">
                  <li>Sensor Resolution: 320 x 240 (RGB)</li>
                  <li>Inference Engine: YOLOv8 PyTorch / Roboflow</li>
                  <li>Detected Class: <strong className="text-blue-700">{disease}</strong></li>
                  <li>Inference Confidence: <strong className="text-slate-900">{modelConf}</strong></li>
                </ul>
              </div>
            </div>
          </div>

          {/* 3. qa-card */}
          <div className="card qa-card bg-slate-50/70 rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              Clinical Questionnaire Responses
            </h3>
            {qa && Object.keys(qa).length > 0 ? (
              <ul className="divide-y divide-slate-200/80 text-xs">
                {Object.entries(qa).map(([question, answer], i) => (
                  <li key={i} className="py-2.5 flex items-start justify-between gap-4">
                    <strong className="text-slate-800 font-medium leading-snug">
                      {i + 1}. {question}
                    </strong>
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono shrink-0 ${
                      answer === 'Yes' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      answer === 'No' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                      'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      Answer: {answer || 'Not answered'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 italic py-2">No questionnaire data available.</p>
            )}
          </div>

          {/* 4. summary-card */}
          <div className="card summary-card bg-blue-50/50 rounded-xl p-5 border border-blue-200/80">
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-900 border-b border-blue-200 pb-2 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              Detection Summary & Confidence Breakdown
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <span className="text-slate-500 block text-[11px]">Detected Condition</span>
                <p className="font-bold text-slate-900 text-base mt-1">
                  <b>Detected Condition:</b> <span className="text-blue-700">{disease}</span>
                </p>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <span className="text-slate-500 block text-[11px]">Model Confidence</span>
                <p className="font-bold text-slate-900 text-base font-mono mt-1">
                  <b>Model Confidence:</b> {modelConf}
                </p>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <span className="text-slate-500 block text-[11px]">Clinical Confidence</span>
                <p className="font-bold text-emerald-700 text-base font-mono mt-1">
                  <b>Clinical Confidence:</b> {clinicalConf}
                </p>
              </div>

              <div className="bg-blue-600 text-white p-3 rounded-lg shadow-sm">
                <span className="text-blue-200 block text-[11px] uppercase tracking-wider font-semibold">Overall Diagnostic</span>
                <p className="font-extrabold text-white text-lg font-mono mt-1">
                  {overallConf} <span className="text-xs text-blue-200 font-normal">/ 1.00</span>
                </p>
              </div>
            </div>
          </div>

          {/* 5. interpretation-card */}
          <div className="card interpretation-card bg-slate-50/80 rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Clinical Interpretation
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Based on the captured image, questionnaire responses, and confidence scores,
              the findings are consistent with the detected condition.
            </p>
          </div>

          {/* 6. assessment-card */}
          <div className="card assessment-card bg-white rounded-xl p-5 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Assessment & Recommendation
            </h3>
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs text-slate-800 font-medium leading-relaxed">
              <p>{assessment}</p>
            </div>
            
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <i>This report is a clinical decision-support document and not a definitive diagnosis.</i>
              </p>
            </div>
          </div>

        </div>

        {/* Signature & Validation Footer */}
        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="font-mono text-[10px]">
            System ID: SSA-ESP32-CAM-YOLOv8 &bull; Verified Build 2026.1
          </div>
          <div className="text-right">
            <div className="w-36 border-b border-slate-400 mb-1" />
            <span className="text-[11px] text-slate-600 font-semibold">Attending Clinical Officer</span>
          </div>
        </div>

      </div>
    </div>
  );
};
