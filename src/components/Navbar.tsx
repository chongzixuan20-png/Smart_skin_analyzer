import React from 'react';
import { 
  Activity, 
  Camera, 
  History, 
  FileText, 
  Cpu, 
  Settings, 
  Sparkles,
  ShieldCheck,
  Radio
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'detection' | 'history' | 'report' | 'hardware';
  onSelectTab: (tab: 'detection' | 'history' | 'report' | 'hardware') => void;
  isCameraActive: boolean;
  isFrozen: boolean;
  recordsCount: number;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  isCameraActive,
  isFrozen,
  recordsCount,
  onOpenSettings
}) => {
  return (
    <header className="sticky top-4 z-40 mx-4 sm:mx-6 lg:mx-8 mb-6 glass-panel-dark text-white rounded-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('detection')}>
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 p-[1.5px] shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <div className="w-full h-full bg-slate-900 rounded-[10.5px] flex items-center justify-center">
                <Activity className="w-5 h-5 text-cyan-300" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 border-2 border-slate-900 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            </div>
            
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                  Smart Skin Analyser
                </h1>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                ESP32-CAM Embedded Diagnostic & Clinical Screening
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              id="nav-live-detection-btn"
              onClick={() => onSelectTab('detection')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'detection'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-500/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Live Detection</span>
              {isFrozen && (
                <span className="px-1.5 py-0.5 text-[10px] uppercase tracking-wider bg-amber-500 text-slate-950 rounded font-bold">
                  Frozen
                </span>
              )}
            </button>

            <button
              id="nav-history-btn"
              onClick={() => onSelectTab('history')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'history'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-500/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <History className="w-4 h-4" />
              <span>History</span>
              {recordsCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] bg-slate-800 text-slate-200 border border-slate-700 rounded-full font-mono">
                  {recordsCount}
                </span>
              )}
            </button>

            <button
              id="nav-hardware-btn"
              onClick={() => onSelectTab('hardware')}
              className={`hidden md:flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'hardware'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-500/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Cpu className="w-4 h-4 text-teal-400" />
              <span>Sensors & Deck</span>
            </button>

            <button
              id="nav-settings-btn"
              onClick={onOpenSettings}
              title="Camera Stream & Hardware Configuration"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
            >
              <Settings className="w-4 h-4" />
            </button>
          </nav>

        </div>
      </div>
    </header>
  );
};
