import { CaseData, PatientRecord, DiseaseType } from '../types';
import { INITIAL_RECORDS } from '../data/diseaseDatabase';

const STORAGE_KEYS = {
  CASE_DATA: 'caseData',
  CASE_FROZEN: 'caseFrozen',
  RECORDS: 'smart_skin_records',
  ESP32_STREAM_URL: 'smart_skin_esp32_url',
  HARDWARE_MODE: 'smart_skin_hardware_mode'
};

export const storageService = {
  // Case State (for freeze/resume workflow)
  saveCase(data: CaseData): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CASE_DATA, JSON.stringify(data));
      localStorage.setItem(STORAGE_KEYS.CASE_FROZEN, 'true');
    } catch (e) {
      console.warn('Failed to save case to localStorage', e);
    }
  },

  getCase(): CaseData | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CASE_DATA);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  clearCase(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.CASE_DATA);
      localStorage.removeItem(STORAGE_KEYS.CASE_FROZEN);
    } catch (e) {
      console.warn('Failed to clear case', e);
    }
  },

  isFrozen(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEYS.CASE_FROZEN) === 'true';
    } catch {
      return false;
    }
  },

  // Records Table (matching records.csv with unique sequential references)
  normalizeReferences(records: PatientRecord[]): PatientRecord[] {
    const total = records.length;
    records.forEach((r, idx) => {
      // Index 0 is newest (top of table), index (total - 1) is oldest (bottom of table)
      // Sequence from bottom to top: bottom = 1 (SSA-000001), next = 2 (SSA-000002), top = total
      const seq = total - idx;
      r['Report Reference'] = `SSA-${String(seq).padStart(6, '0')}`;
    });
    return records;
  },

  getRecords(): PatientRecord[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.RECORDS);
      let records: PatientRecord[];
      if (!stored) {
        records = [...INITIAL_RECORDS];
      } else {
        records = JSON.parse(stored);
      }
      this.normalizeReferences(records);
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
      return records;
    } catch {
      return this.normalizeReferences([...INITIAL_RECORDS]);
    }
  },

  saveRecord(record: PatientRecord): void {
    try {
      const current = this.getRecords();
      // check if existing record needs update or prepend
      const existingIdx = current.findIndex(
        r => (record['Report Reference'] && r['Report Reference'] === record['Report Reference']) ||
             (r['Patient ID'] === record['Patient ID'] && r['Time'] === record['Time'])
      );
      if (existingIdx >= 0) {
        current[existingIdx] = { ...current[existingIdx], ...record };
      } else {
        current.unshift(record);
      }
      this.normalizeReferences(current);
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(current));
    } catch (e) {
      console.warn('Failed to save record', e);
    }
  },

  deleteRecord(identifier: number | string | { patientId?: string; time?: string; ref?: string }): PatientRecord[] {
    try {
      let current = this.getRecords();
      if (typeof identifier === 'number') {
        if (identifier >= 0 && identifier < current.length) {
          current.splice(identifier, 1);
        }
      } else if (typeof identifier === 'string') {
        current = current.filter(r => r['Report Reference'] !== identifier && r['Patient ID'] !== identifier);
      } else {
        const idx = current.findIndex(
          r => (identifier.ref && r['Report Reference'] === identifier.ref) ||
               (identifier.patientId && r['Patient ID'] === identifier.patientId && (!identifier.time || r['Time'] === identifier.time))
        );
        if (idx >= 0) {
          current.splice(idx, 1);
        }
      }
      this.normalizeReferences(current);
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(current));
      return current;
    } catch {
      return this.getRecords();
    }
  },

  resetRecordsToDefault(): PatientRecord[] {
    try {
      const reset = this.normalizeReferences([...INITIAL_RECORDS]);
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(reset));
      return reset;
    } catch {
      return INITIAL_RECORDS;
    }
  },

  // ESP32 Settings
  getEsp32Url(): string {
    return localStorage.getItem(STORAGE_KEYS.ESP32_STREAM_URL) || 'http://192.168.4.1:81/stream';
  },

  setEsp32Url(url: string): void {
    localStorage.setItem(STORAGE_KEYS.ESP32_STREAM_URL, url);
  },

  // Export CSV
  exportCsv(): void {
    const records = this.getRecords();
    const headers = ['Report Reference', 'Patient ID', 'Age', 'Disease', 'Model Confidence', 'Clinical Confidence', 'Overall Diagnostic Confidence', 'Time', 'Image'];
    const rows = records.map(r => [
      `"${r['Report Reference'] || ''}"`,
      `"${r['Patient ID']}"`,
      `"${r['Age']}"`,
      `"${r['Disease']}"`,
      `"${r['Model Confidence']}"`,
      `"${r['Clinical Confidence']}"`,
      `"${r['Overall Diagnostic Confidence']}"`,
      `"${r['Time']}"`,
      `"${r['Image']}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `skin_analyser_records_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
