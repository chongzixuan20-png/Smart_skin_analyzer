import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Wifi, 
  Cpu, 
  ExternalLink, 
  Save, 
  RotateCcw,
  CheckCircle2,
  BookOpen
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  esp32Url: string;
  onSaveEsp32Url: (url: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  esp32Url,
  onSaveEsp32Url
}) => {
  if (!isOpen) return null;

  const [urlInput, setUrlInput] = useState(esp32Url);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEsp32Url(urlInput.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-600/30 text-blue-400 rounded-lg">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">System & Hardware Settings</h3>
              <p className="text-xs text-slate-400">ESP32-CAM Endpoint & AI Inference Config</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-5">
          
          {/* ESP32 Stream URL */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Wifi className="w-4 h-4 text-blue-600" />
              ESP32-CAM MJPEG Stream Endpoint:
            </label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="http://192.168.4.1:81/stream"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-500">
              Default ESP32 Access Point IP: <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700">http://192.168.4.1:81/stream</code>
            </p>
          </div>

          {/* Project Credentials & References (from PDF) */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Project Specification & References</span>
            </div>
            <ul className="space-y-1 text-slate-600 text-[11px]">
              <li>&bull; YOLO Model: <code className="text-slate-800">best.1.pt</code> (Roboflow 7-class dermatological dataset)</li>
              <li>&bull; Microcontroller: Arduino Uno R3 (9600 Baud Serial)</li>
              <li>&bull; Sensors: HC-SR04 Ultrasonic (4-9cm target), LDR Photocell, Adafruit NeoPixel Ring</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setUrlInput('http://192.168.4.1:81/stream')}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>

            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
