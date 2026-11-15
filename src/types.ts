export type DiseaseType =
  | "Chickenpox"
  | "Monkeypox"
  | "Acne"
  | "Psoriasis"
  | "Ringworm"
  | "Measles"
  | "warts"
  | "Healthy Skin"
  | "None";

export interface DetectionResult {
  disease: DiseaseType;
  confidence: number; // 0.00 to 1.00
  box?: {
    x: number; // 0-100%
    y: number; // 0-100%
    width: number; // 0-100%
    height: number; // 0-100%
  };
  isDisease?: boolean;
  findings?: string;
  severity?: string;
  recommendation?: string;
}

export interface PatientRecord {
  "Report Reference"?: string;
  "Patient ID": string;
  "Age": string;
  "Disease": DiseaseType;
  "Model Confidence": string | number;
  "Clinical Confidence": string | number;
  "Overall Diagnostic Confidence": string | number;
  "Time": string;
  "Image": string; // filename or base64
  "qa"?: Record<string, "Yes" | "No" | "Not sure" | "">;
  "notes"?: string;
}

export interface CaseData {
  patient_id: string;
  age: string;
  disease: DiseaseType;
  model_conf: string;
  answers: Record<string, "Yes" | "No" | "Not sure" | "">;
  clinical_conf: string;
  overall_conf: string;
  image_data?: string;
  image_name?: string;
  frozenAt?: string;
}

export interface HardwareState {
  touchMode: 0 | 1 | 2; // 0: OFF, 1: BASIC (Ultrasonic + LEDs), 2: FULL (Ultrasonic + LED + NeoPixel + LDR)
  distanceCm: number; // Ultrasonic reading
  lightValue: number; // LDR analog reading 0-1023
  neoBrightness: number; // Computed 22-60
  tiltAngle: number; // -45 to +45 deg (Stepper 28BYJ-48)
  stepperIndex: number; // 0-7
  cyanLedActive: boolean; // 4-9cm optimal zone
  redLedActive: boolean; // out of range
  buzzerActive: boolean; // audible feedback
}
