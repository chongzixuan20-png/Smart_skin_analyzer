import React, { useState, useEffect } from 'react';
import { 
  User, 
  Hash, 
  Calendar, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Info,
  Layers,
  Cpu,
  RotateCw,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { 
  DiseaseType, 
  DetectionResult, 
  PatientRecord, 
  CaseData, 
  HardwareState 
} from './types';
import { 
  DISEASE_PRESETS, 
  INITIAL_RECORDS, 
  CLINICAL_ASSESSMENTS, 
  DiseasePreset 
} from './data/diseaseDatabase';
import { storageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { LiveCameraSection } from './components/LiveCameraSection';
import { DetectionResultCard } from './components/DetectionResultCard';
import { ClinicalQuestionsCard } from './components/ClinicalQuestionsCard';
import { HistoryView } from './components/HistoryView';
import { MedicalReportView } from './components/MedicalReportView';
import { HardwareDeckView } from './components/HardwareDeckView';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<'detection' | 'history' | 'report' | 'hardware'>('detection');

  // Patient Details
  const [patientId, setPatientId] = useState<string>('000004');
  const [age, setAge] = useState<string>('26');

  // Camera & Detection
  const [isCamActive, setIsCamActive] = useState<boolean>(true);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [currentDetection, setCurrentDetection] = useState<DetectionResult>({
    disease: 'Healthy Skin',
    confidence: 0.95,
    box: { x: 20, y: 15, width: 60, height: 70 },
    isDisease: false,
    findings: 'Clear epidermis with uniform pigmentation and healthy skin barrier.'
  });

  // Current Case & Records
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [selectedReportRecord, setSelectedReportRecord] = useState<PatientRecord | null>(null);
  const [isClinicalSubmitted, setIsClinicalSubmitted] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  // Hardware State Simulation (Matches Arduino Uno R3 code)
  const [hardware, setHardware] = useState<HardwareState>({
    touchMode: 2, // Mode 2: Full
    distanceCm: 6.2, // Within 4-9cm optimal zone
    lightValue: 320,
    neoBrightness: 45,
    tiltAngle: 0,
    stepperIndex: 0,
    cyanLedActive: true,
    redLedActive: false,
    buzzerActive: false
  });

  // ESP32 Settings
  const [esp32Url, setEsp32Url] = useState<string>(storageService.getEsp32Url());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Restore on Load
  useEffect(() => {
    const loadedRecords = storageService.getRecords();
    setRecords(loadedRecords);

    if (storageService.isFrozen()) {
      const savedCase = storageService.getCase();
      if (savedCase) {
        setCaseData(savedCase);
        setPatientId(savedCase.patient_id);
        setAge(savedCase.age);
        setIsFrozen(true);
        setCurrentDetection({
          disease: savedCase.disease,
          confidence: parseFloat(savedCase.model_conf) || 0
        });
        if (savedCase.clinical_conf !== '0') {
          setIsClinicalSubmitted(true);
        }
      }
    }
  }, []);

  // Show temporary toast message
  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Capture Snapshot Handler (Matching capture() function)
  const handleCapture = (capturedImageBase64?: string, result?: DetectionResult) => {
    if (!patientId.trim()) {
      showToast('Please enter a Patient ID before capturing a snapshot.', 'warning');
      return;
    }
    if (!age.trim()) {
      showToast('Please enter Patient Age before capturing a snapshot.', 'warning');
      return;
    }

    const targetDetection = result || currentDetection;
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const fallbackImage = DISEASE_PRESETS.find(p => p.id === targetDetection.disease)?.sampleImg || 'snapshot.jpg';
    const finalImage = capturedImageBase64 || fallbackImage;

    const newCase: CaseData = {
      patient_id: patientId.trim(),
      age: age.trim(),
      disease: targetDetection.disease,
      model_conf: targetDetection.confidence.toFixed(2),
      answers: {},
      clinical_conf: "0",
      overall_conf: "0",
      image_data: finalImage,
      image_name: `${patientId.trim()}_${Date.now()}.jpg`,
      frozenAt: timestamp
    };

    // Save to local storage & freeze state
    storageService.saveCase(newCase);
    setCaseData(newCase);
    setCurrentDetection(targetDetection);
    setIsFrozen(true);
    setIsClinicalSubmitted(false);

    // Also create initial record in history table
    const newRecord: PatientRecord = {
      "Patient ID": newCase.patient_id,
      "Age": newCase.age,
      "Disease": newCase.disease,
      "Model Confidence": newCase.model_conf,
      "Clinical Confidence": "0",
      "Overall Diagnostic Confidence": "0",
      "Time": timestamp,
      "Image": finalImage,
      "qa": {}
    };
    storageService.saveRecord(newRecord);
    setRecords(storageService.getRecords());

    showToast(`Case captured: ${targetDetection.disease} (${(targetDetection.confidence * 100).toFixed(0)}% conf). Complete assessment below.`, 'success');
  };

  // Camera start / stop handlers
  const handleStartCam = () => {
    setIsCamActive(true);
    showToast('Direct skin vision stream initialized', 'info');
  };

  const handleStopCam = () => {
    setIsCamActive(false);
    showToast('Camera feed stopped', 'info');
  };
  const handleRefreshCase = () => {
    storageService.clearCase();
    setIsFrozen(false);
    setCaseData(null);
    setIsClinicalSubmitted(false);
    showToast('Case reset. Patient fields unlocked for new examination.', 'info');
  };

  // Submit Clinical Assessment (Matching submitClinical() function)
  const handleSubmitClinical = (data: {
    clinical: number;
    overall: string;
    answers: Record<string, 'Yes' | 'No' | 'Not sure' | ''>;
  }) => {
    if (!caseData) return;

    const updatedCase: CaseData = {
      ...caseData,
      answers: data.answers,
      clinical_conf: data.clinical.toString(),
      overall_conf: data.overall
    };

    storageService.saveCase(updatedCase);
    setCaseData(updatedCase);
    setIsClinicalSubmitted(true);

    // Update records history
    const recordToUpdate: PatientRecord = {
      "Patient ID": updatedCase.patient_id,
      "Age": updatedCase.age,
      "Disease": updatedCase.disease,
      "Model Confidence": updatedCase.model_conf,
      "Clinical Confidence": data.clinical.toFixed(2),
      "Overall Diagnostic Confidence": data.overall,
      "Time": updatedCase.frozenAt || new Date().toISOString().replace('T', ' ').slice(0, 19),
      "Image": updatedCase.image_data || 'snapshot.jpg',
      "qa": data.answers
    };

    storageService.saveRecord(recordToUpdate);
    const updatedRecords = storageService.getRecords();
    setRecords(updatedRecords);
    const matchedRecord = updatedRecords.find(
      r => r['Patient ID'] === recordToUpdate['Patient ID'] && r['Time'] === recordToUpdate['Time']
    );
    setSelectedReportRecord(matchedRecord || recordToUpdate);

    showToast(`Clinical assessment finalized. Overall diagnostic score: ${data.overall}`, 'success');
  };

  // View Report from record or patient ID / reference
  const handleSelectReport = (recordOrId: PatientRecord | string) => {
    if (typeof recordOrId === 'object' && recordOrId !== null) {
      setSelectedReportRecord(recordOrId);
      setCurrentTab('report');
    } else {
      const found = records.find(r => r['Report Reference'] === recordOrId || r['Patient ID'] === recordOrId);
      if (found) {
        setSelectedReportRecord(found);
        setCurrentTab('report');
      } else {
        showToast(`Record ${recordOrId} not found`, 'warning');
      }
    }
  };

  // Delete Record
  const handleDeleteRecord = (identifier: number | { patientId: string; time?: string }) => {
    const updated = storageService.deleteRecord(identifier);
    setRecords([...updated]);
    showToast('Record removed from database', 'info');
  };

  // Reset demo records
  const handleResetRecords = () => {
    const reset = storageService.resetRecordsToDefault();
    setRecords([...reset]);
    showToast('Demo clinical dataset restored', 'info');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white relative overflow-hidden">
      
      {/* Watercolor Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-fuchsia-300/50 mix-blend-multiply filter blur-[80px] opacity-70 animate-blob pointer-events-none z-0"></div>
      <div className="absolute top-[10%] right-[-5%] w-[35vw] h-[35vw] rounded-full bg-cyan-300/50 mix-blend-multiply filter blur-[80px] opacity-70 animate-blob animation-delay-2000 pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[10%] w-[45vw] h-[45vw] rounded-full bg-pink-300/50 mix-blend-multiply filter blur-[80px] opacity-70 animate-blob animation-delay-4000 pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] right-[10%] w-[30vw] h-[30vw] rounded-full bg-yellow-200/50 mix-blend-multiply filter blur-[80px] opacity-70 animate-blob animation-delay-6000 pointer-events-none z-0"></div>
      
      {/* Main App Content */}
      <div className="relative z-10 flex flex-col flex-1 w-full h-full">
        {/* Top Navbar */}
        <Navbar
          currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isCameraActive={isCamActive}
        isFrozen={isFrozen}
        recordsCount={records.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className={`px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border text-xs font-semibold ${
            toast.type === 'success' ? 'bg-slate-900 text-white border-slate-700' :
            toast.type === 'warning' ? 'bg-amber-900 text-amber-100 border-amber-700' :
            'bg-blue-900 text-blue-100 border-blue-700'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-400' :
              toast.type === 'warning' ? 'bg-amber-400' : 'bg-blue-400'
            }`} />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* VIEW 1: LIVE DETECTION & CLINICAL ASSESSMENT */}
        {currentTab === 'detection' && (
          <div className="space-y-6">
            
            {/* Top Bar with Case Status & Quick Link */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-400/20 text-teal-300 border border-teal-400/30">
                    Clinical Decision Support Tool
                  </span>
                  <span className="text-xs text-slate-300">
                    ESP32-CAM Embedded AI System
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Real-time AI Skin Disease Screening
                </h2>
                <p className="text-xs text-slate-300 max-w-2xl">
                  Connect ESP32-CAM module, verify sensor distance in the 4-9cm target window, and complete the clinical questionnaire for multi-factor diagnosis.
                </p>
              </div>

              {/* Status Box */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 text-xs">
                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-300">Workflow State</span>
                  <span className="font-bold text-white">
                    {isFrozen ? 'Case Frozen (Evaluating)' : 'Live Scanning'}
                  </span>
                </div>
                <div className={`w-3 h-3 rounded-full ${isFrozen ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              </div>
            </div>

            {/* Grid Layout: Left Column (Patient Info & Detection Cards), Right Column (Camera & Live Feed) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Card: Patient Info */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">Patient Information</h3>
                        <p className="text-xs text-slate-500">Subject Demographics & Metadata</p>
                      </div>
                    </div>

                    {isFrozen && (
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        Locked
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Patient ID <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="patient_id"
                        type="text"
                        placeholder="Enter Patient ID (e.g. 000004)"
                        value={patientId}
                        disabled={isFrozen}
                        onChange={(e) => setPatientId(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono border transition-all ${
                          isFrozen
                            ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Age (Years) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="age"
                        type="number"
                        placeholder="Enter Age (e.g. 26)"
                        value={age}
                        disabled={isFrozen}
                        onChange={(e) => setAge(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono border transition-all ${
                          isFrozen
                            ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                  </div>

                  {isFrozen && (
                    <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-center justify-between">
                      <span>Inputs locked while case is active.</span>
                      <button
                        onClick={handleRefreshCase}
                        className="text-blue-700 font-bold hover:underline"
                      >
                        Unlock & Reset
                      </button>
                    </div>
                  )}
                </div>

                {/* Card: AI Detection Result */}
                <DetectionResultCard
                  disease={currentDetection.disease}
                  modelConfidence={currentDetection.confidence}
                  isFrozen={isFrozen}
                  findings={currentDetection.findings}
                />

              </div>

              {/* Right Column (7 Cols): Live Camera & Clinical Questions */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Live Camera View */}
                <LiveCameraSection
                  isCamActive={isCamActive}
                  isFrozen={isFrozen}
                  onStartCam={handleStartCam}
                  onStopCam={handleStopCam}
                  onCapture={handleCapture}
                  onRefreshCase={handleRefreshCase}
                  currentDetection={currentDetection}
                  onUpdateDetection={setCurrentDetection}
                  hardware={hardware}
                  esp32Url={esp32Url}
                />

                {/* Clinical Assessment Questions (Shown after capture or when case is active) */}
                {isFrozen && currentDetection.disease !== 'None' && (
                  <ClinicalQuestionsCard
                    disease={currentDetection.disease}
                    modelConfidence={currentDetection.confidence}
                    savedAnswers={caseData?.answers || {}}
                    savedClinicalConf={caseData?.clinical_conf || '0'}
                    savedOverallConf={caseData?.overall_conf || '0'}
                    onSubmitAssessment={handleSubmitClinical}
                    onViewReport={() => {
                      if (caseData) {
                        handleSelectReport(caseData.patient_id);
                      }
                    }}
                    isSubmitted={isClinicalSubmitted}
                  />
                )}

              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: DETECTION HISTORY */}
        {currentTab === 'history' && (
          <HistoryView
            records={records}
            onSelectReport={handleSelectReport}
            onBackToLive={() => setCurrentTab('detection')}
            onDeleteRecord={handleDeleteRecord}
            onResetRecords={handleResetRecords}
          />
        )}

        {/* VIEW 3: CLINICAL ASSESSMENT MEDICAL REPORT */}
        {currentTab === 'report' && (
          selectedReportRecord ? (
            <MedicalReportView
              record={selectedReportRecord}
              onBack={() => setCurrentTab('history')}
            />
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 max-w-lg mx-auto space-y-4">
              <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-slate-800">No Patient Report Selected</h3>
                <p className="text-xs text-slate-500 mt-1">Please select a record from Detection History to view its formal medical report.</p>
              </div>
              <button
                onClick={() => setCurrentTab('history')}
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
              >
                Go to History Records
              </button>
            </div>
          )
        )}

        {/* VIEW 4: HARDWARE & SENSOR TELEMETRY DECK */}
        {currentTab === 'hardware' && (
          <HardwareDeckView
            hardware={hardware}
            onUpdateHardware={(updated) => setHardware(prev => ({ ...prev, ...updated }))}
            onBackToLive={() => setCurrentTab('detection')}
          />
        )}

      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        esp32Url={esp32Url}
        onSaveEsp32Url={(newUrl) => {
          setEsp32Url(newUrl);
          storageService.setEsp32Url(newUrl);
          showToast('ESP32 endpoint URL updated', 'success');
        }}
      />

      </div>
    </div>
  );
}
