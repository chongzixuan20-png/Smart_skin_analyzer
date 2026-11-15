import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  FileText, 
  Download, 
  ArrowLeft, 
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  X
} from 'lucide-react';
import { PatientRecord, DiseaseType } from '../types';
import { storageService } from '../services/storageService';

interface HistoryViewProps {
  records: PatientRecord[];
  onSelectReport: (record: PatientRecord) => void;
  onBackToLive: () => void;
  onDeleteRecord: (identifier: number | string | { patientId?: string; time?: string; ref?: string }) => void;
  onResetRecords: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  records,
  onSelectReport,
  onBackToLive,
  onDeleteRecord,
  onResetRecords
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiseaseFilter, setSelectedDiseaseFilter] = useState<string>('all');
  const [recordToDelete, setRecordToDelete] = useState<PatientRecord | null>(null);

  // Filtered records - strictly match Patient ID
  const filteredRecords = records.filter((r) => {
    const term = searchTerm.trim().toLowerCase();
    let matchesId = true;
    if (term) {
      // If user specifically typed "ssa-...", match report reference; otherwise strictly match Patient ID
      if (term.startsWith('ssa-')) {
        matchesId = (r['Report Reference'] || '').toLowerCase().includes(term);
      } else {
        matchesId = r['Patient ID'].toLowerCase().includes(term);
      }
    }
    const matchesDisease = selectedDiseaseFilter === 'all' || r['Disease'].toLowerCase() === selectedDiseaseFilter.toLowerCase();
    return matchesId && matchesDisease;
  });

  // Calculate quick stats
  const totalCount = records.length;
  const avgConfidence = totalCount > 0
    ? (records.reduce((acc, r) => acc + (parseFloat(String(r['Overall Diagnostic Confidence'])) || 0), 0) / totalCount).toFixed(2)
    : '0.00';

  const diseaseCounts: Record<string, number> = {};
  records.forEach(r => {
    diseaseCounts[r['Disease']] = (diseaseCounts[r['Disease']] || 0) + 1;
  });
  const topDisease = Object.entries(diseaseCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

  const handleConfirmDelete = () => {
    if (recordToDelete) {
      onDeleteRecord({
        ref: recordToDelete['Report Reference'],
        patientId: recordToDelete['Patient ID'],
        time: recordToDelete['Time']
      });
      setRecordToDelete(null);
    }
  };

  const getDiseaseBadgeColor = (disease: string) => {
    switch (disease.toLowerCase()) {
      case 'healthy skin':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'monkeypox':
      case 'measles':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'chickenpox':
      case 'psoriasis':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'acne':
      case 'ringworm':
      case 'warts':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Header bar */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition-all duration-300">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              onClick={onBackToLive}
              className="px-4 py-2 rounded-xl text-slate-500 hover:text-indigo-700 hover:bg-indigo-50/50 border border-slate-200/50 hover:border-indigo-200 bg-white/40 backdrop-blur-md transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Scanner</span>
            </button>
            <h2 className="text-xl font-bold text-slate-900">Detection History Log</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Clinical screening archives and YOLO inference records stored in database
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => storageService.exportCsv()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={onResetRecords}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
            title="Reload default report sample cases"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Demo Records</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-panel p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Evaluated Cases</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">{totalCount}</span>
            <span className="text-xs font-semibold text-slate-400">records</span>
          </div>
        </div>

        <div className="glass-panel p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Average Diagnostic Conf.</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-indigo-600 font-mono">{avgConfidence}</span>
            <span className="text-xs font-semibold text-slate-400">/ 1.00</span>
          </div>
        </div>

        <div className="glass-panel p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Top Detected Condition</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 truncate">{topDisease}</span>
            <span className="text-xs font-semibold text-slate-400">
              ({diseaseCounts[topDisease] || 0} cases)
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80 group">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Strict search by exact Patient ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 bg-white/60 border border-slate-200/60 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedDiseaseFilter}
              onChange={(e) => setSelectedDiseaseFilter(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-white/60 border border-slate-200/60 text-slate-700 text-sm font-bold rounded-xl appearance-none shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            >
            <option value="all">All Conditions</option>
            <option value="Acne">Acne</option>
            <option value="Chickenpox">Chickenpox</option>
            <option value="Monkeypox">Monkeypox</option>
            <option value="Measles">Measles</option>
            <option value="Psoriasis">Psoriasis</option>
            <option value="Ringworm">Ringworm</option>
            <option value="warts">Warts</option>
          </select>
        </div>
      </div>
      </div>

      {/* Medical Records Table */}
      <div className="glass-panel overflow-hidden border border-slate-200/50 shadow-sm transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/40 border-b border-slate-200/50 text-[11px] font-bold text-slate-500 uppercase tracking-widest backdrop-blur-md">
                <th className="py-3.5 px-4 text-left">Ref No.</th>
                <th className="py-3.5 px-3 text-left">Patient ID</th>
                <th className="py-3.5 px-3 text-center">Age</th>
                <th className="py-3.5 px-4 text-left">Disease</th>
                <th className="py-3.5 px-3 text-center">Model Conf.</th>
                <th className="py-3.5 px-3 text-center">Clinical Conf.</th>
                <th className="py-3.5 px-3 text-center">Overall Conf.</th>
                <th className="py-3.5 px-4 text-left">Time</th>
                <th className="py-3.5 px-4 text-center">Snapshot</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <p className="text-sm font-medium">No records found</p>
                    <p className="text-xs text-slate-500 mt-1">Capture a live scan or clear active filters.</p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r, idx) => (
                  <tr key={`${r['Report Reference'] || r['Patient ID']}-${r['Time']}-${idx}`} className="hover:bg-slate-50/60 transition-colors">
                    {/* Unique Report Reference */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <button
                        onClick={() => onSelectReport(r)}
                        className="hover:underline text-left cursor-pointer inline-flex items-center gap-1.5 group"
                        title="View this clinical report"
                      >
                        <span className="bg-blue-50/80 group-hover:bg-blue-100 text-blue-700 font-mono font-bold px-2 py-0.5 rounded border border-blue-200/80 text-[11px] transition-colors">
                          {r['Report Reference']}
                        </span>
                      </button>
                    </td>

                    {/* Patient ID with Report Link */}
                    <td className="py-3.5 px-3 font-mono font-bold text-blue-600">
                      <button
                        onClick={() => onSelectReport(r)}
                        className="hover:underline flex items-center gap-1 text-left cursor-pointer"
                        title="View clinical report for this patient"
                      >
                        <span>{r['Patient ID']}</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </button>
                    </td>

                    {/* Age */}
                    <td className="py-3.5 px-3 text-center text-slate-700 font-medium font-mono">
                      {r['Age']}
                    </td>

                    {/* Disease Badge */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getDiseaseBadgeColor(r['Disease'])}`}>
                        {r['Disease']}
                      </span>
                    </td>

                    {/* Model Confidence */}
                    <td className="py-3.5 px-3 text-center font-mono font-medium text-slate-700">
                      {r['Model Confidence']}
                    </td>

                    {/* Clinical Confidence */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-emerald-600">
                      {r['Clinical Confidence']}
                    </td>

                    {/* Overall Confidence */}
                    <td className="py-3.5 px-3 text-center font-mono font-extrabold text-blue-700">
                      {r['Overall Diagnostic Confidence']}
                    </td>

                    {/* Timestamp */}
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                      {r['Time']}
                    </td>

                    {/* Image Preview */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="w-14 h-10 mx-auto rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {r['Image'] && (r['Image'].startsWith('data:') || r['Image'].startsWith('http')) ? (
                          <img
                            src={r['Image']}
                            alt="Snapshot"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-[9px] text-slate-400 font-mono">Image</span>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onSelectReport(r)}
                          className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Report</span>
                        </button>

                        <button
                          className="delete-btn px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                          onClick={() => setRecordToDelete(r)}
                          title="Delete record from database"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal for Deletion */}
      {recordToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Delete Case Record</h3>
                  <p className="text-xs text-slate-500">Confirm permanent record removal</p>
                </div>
              </div>
              <button
                onClick={() => setRecordToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Patient ID:</span>
                <span className="font-mono font-bold text-slate-800">{recordToDelete['Patient ID']}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Condition:</span>
                <span className="font-semibold text-blue-700">{recordToDelete['Disease']}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Assessment Time:</span>
                <span className="font-mono text-slate-700">{recordToDelete['Time']}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to delete this case record? This operation will remove the diagnostic data from local persistence.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setRecordToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
