import React from 'react';
import { 
  Cpu, 
  Activity, 
  Sun, 
  Radio, 
  MoveVertical, 
  Sliders, 
  Zap, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { HardwareState } from '../types';

interface HardwareDeckViewProps {
  hardware: HardwareState;
  onUpdateHardware: (updated: Partial<HardwareState>) => void;
  onBackToLive: () => void;
}

export const HardwareDeckView: React.FC<HardwareDeckViewProps> = ({
  hardware,
  onUpdateHardware,
  onBackToLive
}) => {
  const handleTouchCycle = () => {
    const nextMode = ((hardware.touchMode + 1) % 3) as 0 | 1 | 2;
    onUpdateHardware({ touchMode: nextMode });
  };

  const handleTiltStep = (direction: 'up' | 'down') => {
    const delta = direction === 'up' ? 5 : -5;
    const newAngle = Math.max(-45, Math.min(45, hardware.tiltAngle + delta));
    const nextStep = (hardware.stepperIndex + (direction === 'up' ? 1 : 7)) % 8;
    onUpdateHardware({ tiltAngle: newAngle, stepperIndex: nextStep });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="glass-panel p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all duration-300">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              onClick={onBackToLive}
              className="px-4 py-2 rounded-xl text-slate-500 hover:text-indigo-700 hover:bg-indigo-50/50 border border-slate-200/50 hover:border-indigo-200 bg-white/40 backdrop-blur-md transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Scanner</span>
            </button>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="w-6 h-6 text-indigo-600" />
              Hardware Telemetry Deck
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time interface for Arduino Uno R3, ESP32-CAM, Ultrasonic Sensor (4-9cm), LDR, NeoPixel Ring & 28BYJ-48 Stepper Motor
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Arduino Uno R3 Connected (9600 baud)
          </span>
        </div>
      </div>

      {/* Grid of Hardware Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Module 1: Touch Sensor Mode Controller */}
        <div className="glass-panel p-5 flex flex-col justify-between space-y-5 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-200/50 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Touch Sensor (Pin 8)</h4>
                <p className="text-[11px] text-slate-500">Mode Cycle Switch (0 → 1 → 2)</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
              MODE {hardware.touchMode}
            </span>
          </div>

          <div className="space-y-2">
            <div className={`p-3 rounded-xl border text-xs transition-all ${
              hardware.touchMode === 0 ? 'bg-slate-100 text-slate-800 border-slate-300 font-bold' : 'bg-slate-50 text-slate-400 border-slate-100'
            }`}>
              MODE 0: System Standby (Sensors OFF)
            </div>
            <div className={`p-3 rounded-xl border text-xs transition-all ${
              hardware.touchMode === 1 ? 'bg-blue-50 text-blue-900 border-blue-300 font-bold' : 'bg-slate-50 text-slate-400 border-slate-100'
            }`}>
              MODE 1: Basic (Ultrasonic + Status LEDs)
            </div>
            <div className={`p-3 rounded-xl border text-xs transition-all ${
              hardware.touchMode === 2 ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold' : 'bg-slate-50 text-slate-400 border-slate-100'
            }`}>
              MODE 2: Full (Ultrasonic + NeoPixel Ring + LDR)
            </div>
          </div>

          <button
            onClick={handleTouchCycle}
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            <span>Simulate Touch (Cycle Mode)</span>
          </button>
        </div>

        {/* Module 2: HC-SR04 Ultrasonic Distance Sensor */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Ultrasonic Sensor (HC-SR04)</h4>
                <p className="text-[11px] text-slate-500">Trig: Pin 3 | Echo: Pin 2</p>
              </div>
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
              hardware.cyanLedActive ? 'bg-cyan-50 text-cyan-800 border-cyan-300' : 'bg-rose-50 text-rose-800 border-rose-300'
            }`}>
              {hardware.cyanLedActive ? 'IN RANGE (4-9cm)' : 'OUT OF RANGE'}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500 font-medium">Distance Measurement:</span>
              <span className="text-2xl font-bold font-mono text-slate-900">{hardware.distanceCm.toFixed(1)} cm</span>
            </div>

            {/* Slider to simulate distance */}
            <div>
              <input
                type="range"
                min="1"
                max="30"
                step="0.5"
                value={hardware.distanceCm}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  const isOptimal = val >= 4 && val <= 9;
                  onUpdateHardware({
                    distanceCm: val,
                    cyanLedActive: isOptimal,
                    redLedActive: !isOptimal
                  });
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>1 cm (Too Close)</span>
                <span className="text-cyan-600 font-bold">4-9 cm (Optimal)</span>
                <span>30 cm (Too Far)</span>
              </div>
            </div>

            {/* Arduino Status LED pair visualizer */}
            <div className="flex items-center justify-around p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <div className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${hardware.cyanLedActive ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-300'}`} />
                <span className="text-[11px] font-mono text-slate-600">CYAN LEDs (Pin 10,11)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${hardware.redLedActive ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-slate-300'}`} />
                <span className="text-[11px] font-mono text-slate-600">RED LEDs (Pin 12,13)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Module 3: LDR Light Sensor & NeoPixel RGB Ring */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">LDR & NeoPixel Ring (12 LEDs)</h4>
                <p className="text-[11px] text-slate-500">LDR: Pin A0 | NeoPixel: Pin 6</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg">
              {hardware.neoBrightness} PWM
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-slate-500 font-medium">Ambient Light Sensor (LDR):</span>
              <span className="font-mono font-bold text-slate-900">{hardware.lightValue} ADC</span>
            </div>

            <input
              type="range"
              min="50"
              max="950"
              value={hardware.lightValue}
              onChange={(e) => {
                const ldr = parseInt(e.target.value);
                // Compute base brightness matching computeBrightness() in Arduino
                let base = 1;
                if (ldr < 200) base = 5;
                else if (ldr < 400) base = 4;
                else if (ldr < 600) base = 3;
                else if (ldr < 800) base = 2;
                if (hardware.distanceCm >= 4 && hardware.distanceCm <= 9) base -= 15;
                const finalB = Math.min(60, Math.max(22, base + 35));
                onUpdateHardware({ lightValue: ldr, neoBrightness: finalB });
              }}
              className="w-full accent-amber-500 cursor-pointer"
            />

            {/* NeoPixel 12 LED Ring Visualizer */}
            <div className="flex items-center justify-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div 
                className="w-16 h-16 rounded-full border-4 border-amber-300/80 flex items-center justify-center transition-all duration-300"
                style={{
                  boxShadow: `0 0 ${hardware.neoBrightness * 0.6}px rgba(251, 191, 36, 0.7)`
                }}
              >
                <span className="text-[10px] font-mono text-amber-200 font-bold">12 RGB</span>
              </div>
            </div>
          </div>
        </div>

        {/* Module 4: 28BYJ-48 Stepper Motor Tilt Mechanism */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 md:col-span-2 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <MoveVertical className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Camera Angle Stepper (28BYJ-48 + ULN2003 Driver)</h4>
                <p className="text-[11px] text-slate-500">Pins: IN1(4), IN2(5), IN3(6), IN4(7) &bull; 8-Step Full Torque Sequence</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg">
              Angle: {hardware.tiltAngle}°
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-700">Tilt Positioning Control</span>
              <p className="text-xs text-slate-500">
                Controls the motorized tilt angle of the ESP32-CAM platform for optimal skin inspection.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => handleTiltStep('down')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all"
              >
                &darr; Tilt Down (-5°)
              </button>
              <button
                onClick={() => onUpdateHardware({ tiltAngle: 0 })}
                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 text-xs font-medium rounded-xl border border-slate-200 transition-all"
              >
                Center (0°)
              </button>
              <button
                onClick={() => handleTiltStep('up')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all"
              >
                &uarr; Tilt Up (+5°)
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center font-mono text-xs">
              <span className="text-slate-400 block text-[10px]">8-STEP SEQUENCE STATE</span>
              <span className="text-indigo-700 font-bold">Step Index: {hardware.stepperIndex} / 7</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
