import React, { useRef, useEffect, useState, DragEvent, ChangeEvent, useCallback } from 'react';
import { 
  Camera, 
  VideoOff, 
  Radio, 
  RotateCw, 
  Aperture, 
  Upload, 
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Zap,
  FileImage,
  RefreshCw,
  FolderOpen,
  Eye,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Scan
} from 'lucide-react';
import { DiseaseType, DetectionResult, HardwareState } from '../types';
import { skinAnalysisService } from '../services/skinAnalysisService';

interface LiveCameraSectionProps {
  isCamActive: boolean;
  isFrozen: boolean;
  onStartCam: () => void;
  onStopCam: () => void;
  onCapture: (capturedImageBase64?: string, result?: DetectionResult) => void;
  onRefreshCase: () => void;
  currentDetection: DetectionResult;
  onUpdateDetection: (result: DetectionResult) => void;
  hardware: HardwareState;
  esp32Url: string;
}

export const LiveCameraSection: React.FC<LiveCameraSectionProps> = ({
  isCamActive,
  isFrozen,
  onStartCam,
  onStopCam,
  onCapture,
  onRefreshCase,
  currentDetection,
  onUpdateDetection,
  hardware,
  esp32Url
}) => {
  const [feedSource, setFeedSource] = useState<'webcam' | 'esp32' | 'upload'>('webcam');
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [lastAnalyzedTime, setLastAnalyzedTime] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const analyzingRef = useRef<boolean>(false);

  const isHealthy = currentDetection.disease === 'Healthy Skin';

  // Handle webcam stream start/stop
  useEffect(() => {
    if (isCamActive && feedSource === 'webcam') {
      startWebcam();
    } else {
      stopWebcam();
    }
    return () => {
      stopWebcam();
    };
  }, [isCamActive, feedSource]);

  const startWebcam = async () => {
    setWebcamError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'environment' }
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } else {
        setWebcamError('Webcam API is not supported on this browser context.');
      }
    } catch (err: any) {
      console.warn('Webcam access error:', err);
      setWebcamError(err?.message || 'Unable to access device camera.');
    }
  };

  const stopWebcam = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Perform AI analysis on current frame
  const performLiveAnalysis = useCallback(async () => {
    if (isFrozen || analyzingRef.current) return;

    let frameBase64: string | null = null;

    if (feedSource === 'webcam' && videoRef.current && videoRef.current.readyState >= 2) {
      frameBase64 = skinAnalysisService.captureFrame(videoRef.current);
    } else if (feedSource === 'upload' && uploadedImage) {
      frameBase64 = uploadedImage;
    }

    if (!frameBase64) return;

    analyzingRef.current = true;
    setIsAnalyzing(true);

    try {
      const result = await skinAnalysisService.analyzeSkin(frameBase64);
      if (!isFrozen) {
        onUpdateDetection(result);
        setLastAnalyzedTime(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.warn('Live detection cycle error:', error);
    } finally {
      analyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }, [isFrozen, feedSource, uploadedImage, onUpdateDetection]);

  // Periodic automatic real-time skin analysis while camera is live
  useEffect(() => {
    if (isFrozen || !isCamActive || feedSource !== 'webcam') return;

    // Initial analysis shortly after webcam starts
    const initialTimer = setTimeout(() => {
      performLiveAnalysis();
    }, 1200);

    // Continuous real-time detection interval (every 2.8s)
    const interval = setInterval(() => {
      performLiveAnalysis();
    }, 2800);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isFrozen, isCamActive, feedSource, performLiveAnalysis]);

  // Handle Uploaded File Processing
  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPEG, PNG, or WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setUploadedImage(dataUrl);
      setUploadedFileName(file.name);
      
      if (!isCamActive) {
        onStartCam();
      }

      setIsAnalyzing(true);
      try {
        const result = await skinAnalysisService.analyzeSkin(dataUrl);
        onUpdateDetection(result);
        setLastAnalyzedTime(new Date().toLocaleTimeString());
      } catch (err) {
        console.warn('Error analyzing uploaded photo:', err);
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleCaptureClick = () => {
    let capturedImage = 'snapshot.jpg';
    
    if (feedSource === 'upload' && uploadedImage) {
      capturedImage = uploadedImage;
    } else if (feedSource === 'webcam' && videoRef.current && videoRef.current.videoWidth) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          capturedImage = canvas.toDataURL('image/jpeg', 0.88);
        }
      } catch (e) {
        console.warn('Could not grab frame from video element', e);
      }
    }
    onCapture(capturedImage, currentDetection);
  };

  // Get active bounding box coordinates
  const box = currentDetection.box || { x: 20, y: 15, width: 60, height: 70 };

  return (
    <div className="glass-panel overflow-hidden flex flex-col">
      {/* Card Header with Hardware Status Pill */}
      <div className="px-5 py-4 border-b border-slate-200/50 flex flex-wrap items-center justify-between gap-3 bg-white/40">
        <div className="flex items-center gap-2.5">
          <div className={`p-2.5 rounded-xl ${isCamActive ? 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-200 text-slate-500'}`}>
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Direct Skin Disease & Health Scanner
              {isCamActive && !isFrozen && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {feedSource === 'upload' ? 'Photo Analyzed' : 'Live Auto-Diagnosing'}
                </span>
              )}
              {isFrozen && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Frame Frozen &bull; Diagnosis Locked
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500">
              {feedSource === 'upload' 
                ? 'Clinical Photo Upload & Direct AI Dermatological Evaluation'
                : 'Direct Browser Webcam / ESP32-CAM AI Vision Feed'}
            </p>
          </div>
        </div>

        {/* Source Selector Tab (Webcam, ESP Stream, Upload Photo) */}
        <div className="flex items-center bg-slate-200/50 backdrop-blur-md p-1 rounded-xl text-xs font-medium text-slate-600 border border-slate-300/50 shadow-inner">
          <button
            onClick={() => setFeedSource('webcam')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
              feedSource === 'webcam' ? 'bg-white text-indigo-700 font-bold shadow-sm' : 'hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Browser Webcam</span>
          </button>
          
          <button
            onClick={() => setFeedSource('esp32')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
              feedSource === 'esp32' ? 'bg-white text-indigo-700 font-bold shadow-sm' : 'hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>ESP Stream</span>
          </button>

          <button
            onClick={() => {
              setFeedSource('upload');
              if (!isCamActive) onStartCam();
            }}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
              feedSource === 'upload' ? 'bg-white text-indigo-700 font-bold shadow-sm' : 'hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>
        </div>
      </div>

      {/* Hidden File Input for Photo Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Camera Viewport & Overlays */}
      <div className="p-5 space-y-4">
        <div 
          id="cameraBox"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative w-full aspect-video sm:h-80 bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border-4 transition-all duration-300 shadow-2xl ${
            isDragging ? 'border-indigo-500 ring-4 ring-indigo-500/20 bg-slate-800' :
            isCamActive 
              ? isHealthy ? 'border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)]' : 'border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.2)]' 
              : 'border-slate-800 bg-slate-950'
          }`}
        >
          {/* Active View: Uploaded Photo */}
          {feedSource === 'upload' && uploadedImage && (
            <div className="relative w-full h-full bg-slate-950 flex items-center justify-center">
              <img
                src={uploadedImage}
                alt="Uploaded Dermatological Scan"
                className="w-full h-full object-contain select-none"
              />
              
              {/* Real-time Bounding Box Overlay for Uploaded Image */}
              {currentDetection.disease !== 'None' && (
                <div
                  className={`absolute border-2 rounded-md pointer-events-none transition-all duration-300 shadow-sm ${
                    isHealthy 
                      ? 'border-emerald-400 bg-emerald-500/15' 
                      : 'border-rose-400 bg-rose-500/15'
                  }`}
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`
                  }}
                >
                  {/* Tag label */}
                  <div className={`absolute -top-7 left-0 text-white text-xs font-bold font-mono px-2 py-0.5 rounded shadow flex items-center gap-1.5 whitespace-nowrap ${
                    isHealthy ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}>
                    {isHealthy ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                    <span>{currentDetection.disease}</span>
                    <span className={`px-1 py-0.2 rounded text-[10px] ${isHealthy ? 'bg-emerald-800 text-emerald-100' : 'bg-rose-800 text-rose-100'}`}>
                      {(currentDetection.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Quick Change Photo floating control */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute top-3 right-3 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md text-white text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                <span>Replace Photo</span>
              </button>

              {uploadedFileName && (
                <div className="absolute bottom-2 left-2 bg-slate-900/85 backdrop-blur px-2.5 py-1 rounded text-[11px] font-mono text-slate-200 border border-slate-700 flex items-center gap-1.5 max-w-[200px] truncate">
                  <FileImage className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{uploadedFileName}</span>
                </div>
              )}
            </div>
          )}

          {/* Active View: Upload Photo Empty State / Dropzone */}
          {feedSource === 'upload' && !uploadedImage && (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="text-center p-8 text-slate-300 space-y-3 cursor-pointer w-full h-full flex flex-col items-center justify-center hover:bg-slate-900/80 transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-950/60 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner group-hover:scale-105 transition-transform">
                <Upload className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-sm">
                <p className="text-sm font-semibold text-slate-100">Upload Clinical Photo to Analyze</p>
                <p className="text-xs text-slate-400">
                  Drag & drop your skin lesion image here, or <span className="text-blue-400 underline font-medium">browse device files</span>
                </p>
                <p className="text-[10px] font-mono text-slate-500 pt-1">
                  Supports JPG, PNG, WEBP &bull; AI directly classifies Healthy Skin or one of the 7 diseases
                </p>
              </div>
            </div>
          )}

          {/* Active View: Webcam Video */}
          {isCamActive && feedSource === 'webcam' && (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
              
              {/* Real-time Dynamic AI Bounding Box Overlay on Webcam */}
              {currentDetection.disease !== 'None' && (
                <div 
                  className={`absolute border-2 rounded-md pointer-events-none transition-all duration-300 ${
                    isHealthy 
                      ? 'border-emerald-400 bg-emerald-500/15' 
                      : 'border-rose-400 bg-rose-500/15'
                  }`}
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`
                  }}
                >
                  <div className={`absolute -top-7 left-0 text-white text-xs font-bold font-mono px-2 py-0.5 rounded shadow flex items-center gap-1.5 whitespace-nowrap ${
                    isHealthy ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}>
                    {isHealthy ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                    <span>{currentDetection.disease}</span>
                    <span className={`px-1 py-0.2 rounded text-[10px] ${isHealthy ? 'bg-emerald-800 text-emerald-100' : 'bg-rose-800 text-rose-100'}`}>
                      {(currentDetection.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Scanning status icon */}
              {isAnalyzing && (
                <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-xl px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-cyan-300 border border-cyan-500/50 flex items-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.3)] animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>AI Scanning...</span>
                </div>
              )}
            </div>
          )}

          {/* Active View: ESP32 Stream */}
          {isCamActive && feedSource === 'esp32' && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={esp32Url}
                alt="ESP32 MJPEG Live Feed"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur text-white text-xs px-2.5 py-1 rounded font-mono border border-slate-700">
                URL: {esp32Url}
              </div>
            </div>
          )}

          {/* Camera Inactive Placeholder */}
          {!isCamActive && feedSource !== 'upload' && (
            <div className="text-center p-6 text-slate-400 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-800/80 flex items-center justify-center text-slate-400 border border-slate-700">
                <VideoOff className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">Camera Feed is Offline</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Click <strong className="text-blue-400">Open Camera</strong> to start automatic real-time skin screening, or choose <strong className="text-blue-400">Upload Photo</strong>.
                </p>
              </div>
            </div>
          )}

          {/* In-viewport Sensor HUD Badges */}
          {isCamActive && feedSource !== 'upload' && (
            <div className="absolute top-3 left-3 flex flex-wrap gap-2 pointer-events-none">
              {/* Distance sensor indicator */}
              <div className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium backdrop-blur-md flex items-center gap-1.5 border shadow-sm ${
                hardware.cyanLedActive
                  ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                  : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
              }`}>
                <span className={`w-2 h-2 rounded-full ${hardware.cyanLedActive ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-rose-500'}`} />
                <span>Dist: {hardware.distanceCm.toFixed(1)} cm</span>
                <span className="text-[9px] opacity-75">
                  {hardware.cyanLedActive ? '(Optimal 4-9cm)' : '(Adjust Dist)'}
                </span>
              </div>

              {/* Illumination indicator */}
              <div className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-slate-900/80 text-amber-300 border border-amber-500/30 backdrop-blur-md flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>Ring LED: {hardware.neoBrightness} PWM</span>
              </div>
            </div>
          )}

          {/* YOLO Detection watermark */}
          {(isCamActive || (feedSource === 'upload' && uploadedImage)) && (
            <div className="absolute bottom-2 right-2 bg-slate-900/85 backdrop-blur px-2.5 py-1 rounded text-[10px] font-mono text-slate-300 border border-slate-700 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isHealthy ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span>YOLOv8 Vision Classifier &bull; 7 Pathologies + Healthy Skin</span>
            </div>
          )}
        </div>

        {/* Live Automatic Detection Information Banner (Replaces manual selection button grid) */}
        <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm backdrop-blur-md transition-all duration-300 ${
          isHealthy 
            ? 'bg-emerald-50/80 border-emerald-200/60' 
            : currentDetection.disease !== 'None' 
              ? 'bg-rose-50/80 border-rose-200/60' 
              : 'bg-white/60 border-slate-200/60'
        }`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl shadow-inner ${
              isHealthy ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white' : 
              currentDetection.disease !== 'None' ? 'bg-gradient-to-br from-rose-400 to-red-500 text-white' : 'bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600'
            }`}>
              {isHealthy ? <ShieldCheck className="w-6 h-6" /> : <Scan className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Live Screening Status
                </span>
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-sm ${
                  isHealthy ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 
                  currentDetection.disease !== 'None' ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-slate-200 text-slate-600'
                }`}>
                  {currentDetection.disease}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {isHealthy 
                  ? 'Healthy skin verified. No pathological lesion observed in target window.' 
                  : currentDetection.disease !== 'None'
                    ? `Dermatological lesion detected (${(currentDetection.confidence * 100).toFixed(0)}% confidence). Review findings and freeze snapshot to assess.`
                    : 'Aim camera at skin area or upload photo to initiate automated detection.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isCamActive && !isFrozen && (
              <button
                type="button"
                onClick={() => performLiveAnalysis()}
                disabled={isAnalyzing}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
                <span>{isAnalyzing ? 'Scanning...' : 'Re-Scan Now'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Diagnostic Scope Badge Reference (Read-only reference of trained target classes) */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Trained Condition Classes:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Healthy Skin</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Acne</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Chickenpox</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Monkeypox</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Psoriasis</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Ringworm</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Measles</span>
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">Warts</span>
          </div>
        </div>

        {/* Camera Control Action Buttons */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {feedSource === 'upload' ? (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{uploadedImage ? 'Choose Different Photo' : 'Select Photo'}</span>
            </button>
          ) : !isCamActive ? (
            <button
              id="startCamBtn"
              onClick={onStartCam}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/30 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Open Camera</span>
            </button>
          ) : (
            <button
              id="stopCamBtn"
              onClick={onStopCam}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer"
            >
              <VideoOff className="w-4 h-4" />
              <span>Close Camera</span>
            </button>
          )}

          <button
            id="captureBtn"
            disabled={(!isCamActive && !uploadedImage) || isFrozen}
            onClick={handleCaptureClick}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 shadow-lg cursor-pointer ${
              (!isCamActive && !uploadedImage) || isFrozen
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 active:scale-[0.98] text-white shadow-emerald-500/40'
            }`}
          >
            <Aperture className="w-4 h-4" />
            <span>{feedSource === 'upload' ? 'Analyze & Freeze Case' : 'Capture & Freeze Case'}</span>
          </button>

          <button
            id="refreshCaseBtn"
            onClick={() => {
              setUploadedImage(null);
              setUploadedFileName(null);
              onRefreshCase();
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-sm font-medium rounded-xl transition-all ml-auto border border-slate-200 cursor-pointer"
          >
            <RotateCw className="w-4 h-4 text-slate-500" />
            <span>Refresh Case</span>
          </button>
        </div>

        {webcamError && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{webcamError}</span>
          </div>
        )}
      </div>
    </div>
  );
};
