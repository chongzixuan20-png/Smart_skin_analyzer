import { DiseaseType, PatientRecord } from '../types';

export const DISEASE_QUESTIONS: Record<Exclude<DiseaseType, 'None'>, string[]> = {
  "Healthy Skin": [
    "No painful or itchy skin rash?",
    "No unexplained lumps or blisters?",
    "Uniform skin tone and texture?",
    "No expanding or changing moles?",
    "Skin barrier hydrated and intact?",
    "Clear of active dermatological infection?"
  ],
  "Chickenpox": [
    "Red spots turning to blisters?",
    "Different lesion stages?",
    "Fever before rash?",
    "Widespread rash?",
    "Contact with chickenpox patient?",
    "Unvaccinated or unsure?"
  ],
  "Monkeypox": [
    "Fever or fatigue before rash?",
    "Deep, firm, painful lesions?",
    "Lesions at same development stage?",
    "Swollen lymph nodes?",
    "Close contact with infected person?",
    "Recent travel to outbreak areas?"
  ],
  "Acne": [
    "Recurrent pimples or blackheads?",
    "Painful or inflamed lesions?",
    "Breakouts worsen with stress?",
    "Oily skin or excess sebum?",
    "Diet worsens acne?",
    "Persisted more than 4 weeks?"
  ],
  "Psoriasis": [
    "Thick red patches with silvery scales?",
    "Commonly on elbows or knees?",
    "Chronic or recurring condition?",
    "Bleeding when scales removed?",
    "Worsened by stress or cold?",
    "Family history of psoriasis?"
  ],
  "Ringworm": [
    "Ring-shaped rash with raised edge?",
    "Clearer center than edge?",
    "Itchy or scaly area?",
    "Shared towels or clothes?",
    "Contact with animals?",
    "Improved with antifungal treatment?"
  ],
  "Measles": [
    "High fever before rash?",
    "Rash started on face?",
    "Cough or runny nose?",
    "White spots in mouth?",
    "Widespread non-itchy rash?",
    "Unvaccinated or unsure of MMR?"
  ],
  "warts": [
    "Small rough raised growths?",
    "Painless or mildly uncomfortable?",
    "Slow growing?",
    "Located on hands or feet?",
    "Used public facilities often?",
    "Lasted longer than 3 months?"
  ]
};

export const CLINICAL_ASSESSMENTS: Record<DiseaseType, string> = {
  "Healthy Skin": "No pathological skin lesions or dermatological diseases detected. Skin texture, pigmentation, and barrier appear healthy and normal.",
  "Acne": "This condition is usually mild and can often be managed with topical or oral medication in an outpatient setting.",
  "Monkeypox": "This is a potentially serious infectious disease. Hospital referral and isolation are recommended.",
  "Chickenpox": "This condition is usually self-limiting, but isolation and monitoring are advised.",
  "Measles": "This is a high-risk infectious disease. Immediate hospital referral is strongly recommended.",
  "Ringworm": "This fungal infection typically responds well to antifungal treatment.",
  "Psoriasis": "This is a chronic condition requiring long-term dermatological management.",
  "warts": "Warts are usually caused by human papillomavirus (HPV). They are generally benign and can be treated with topical therapy, cryotherapy, or minor procedures if persistent.",
  "None": "Awaiting direct skin scanning or camera input."
};

export const CLINICAL_MAP = [0, 0.4, 0.6, 0.8, 0.95, 0.99];

export function calculateClinicalConfidence(yesCount: number): number {
  return CLINICAL_MAP[Math.min(yesCount, 5)];
}

export function calculateOverallConfidence(clinicalConf: number, modelConf: number): string {
  return ((clinicalConf + modelConf) / 2).toFixed(2);
}

export interface DiseasePreset {
  id: DiseaseType;
  name: string;
  category: 'Viral' | 'Inflammatory' | 'Fungal' | 'Bacterial/Other';
  sampleConf: number;
  sampleImg: string;
  box: { x: number; y: number; width: number; height: number };
  description: string;
  severity: 'Mild' | 'Moderate' | 'High' | 'Critical';
}

export const DISEASE_PRESETS: DiseasePreset[] = [
  {
    id: "Monkeypox",
    name: "Monkeypox (mpox)",
    category: "Viral",
    sampleConf: 0.81,
    sampleImg: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    box: { x: 22, y: 18, width: 56, height: 64 },
    description: "Deep, well-circumscribed umbilicated pustular lesions.",
    severity: "Critical"
  },
  {
    id: "Psoriasis",
    name: "Psoriasis",
    category: "Inflammatory",
    sampleConf: 0.92,
    sampleImg: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80",
    box: { x: 20, y: 25, width: 60, height: 50 },
    description: "Erythematous plaques with distinctive silvery-white micaceous scales.",
    severity: "Moderate"
  },
  {
    id: "Acne",
    name: "Acne",
    category: "Inflammatory",
    sampleConf: 0.95,
    sampleImg: "https://images.unsplash.com/photo-1512290900672-1f4a95e0c5b7?auto=format&fit=crop&w=600&q=80",
    box: { x: 30, y: 28, width: 42, height: 45 },
    description: "Inflammatory papules, pustules, and comedones.",
    severity: "Mild"
  },
  {
    id: "Chickenpox",
    name: "Chickenpox",
    category: "Viral",
    sampleConf: 0.88,
    sampleImg: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=600&q=80",
    box: { x: 25, y: 22, width: 50, height: 55 },
    description: "Pruritic vesicular rash presenting 'dew drops on a rose petal' appearance.",
    severity: "High"
  },
  {
    id: "Ringworm",
    name: "Ringworm (Tinea)",
    category: "Fungal",
    sampleConf: 0.89,
    sampleImg: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80",
    box: { x: 28, y: 24, width: 44, height: 52 },
    description: "Annular erythematous scaly plaque with central clearing.",
    severity: "Mild"
  },
  {
    id: "Measles",
    name: "Measles",
    category: "Viral",
    sampleConf: 0.91,
    sampleImg: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=600&q=80",
    box: { x: 18, y: 20, width: 64, height: 60 },
    description: "Confluent erythematous maculopapular exanthem starting cephalically.",
    severity: "Critical"
  },
  {
    id: "warts",
    name: "Warts (Verruca)",
    category: "Viral",
    sampleConf: 0.85,
    sampleImg: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    box: { x: 35, y: 30, width: 32, height: 40 },
    description: "Hyperkeratotic, exophytic verrucous papules with punctate black dots.",
    severity: "Mild"
  }
];

export const INITIAL_RECORDS: PatientRecord[] = [
  {
    "Report Reference": "SSA-000003",
    "Patient ID": "000003",
    "Age": "36",
    "Disease": "Psoriasis",
    "Model Confidence": "0.92",
    "Clinical Confidence": "0.95",
    "Overall Diagnostic Confidence": "0.92",
    "Time": "2026-01-18 16:19:05",
    "Image": "sample_psoriasis_03.jpg",
    "qa": {
      "Thick red patches with silvery scales?": "Yes",
      "Commonly on elbows or knees?": "Yes",
      "Chronic or recurring condition?": "Yes",
      "Bleeding when scales removed?": "Yes",
      "Worsened by stress or cold?": "Not sure",
      "Family history of psoriasis?": "Not sure"
    }
  },
  {
    "Report Reference": "SSA-000002",
    "Patient ID": "000002",
    "Age": "24",
    "Disease": "Acne",
    "Model Confidence": "0.45",
    "Clinical Confidence": "0.99",
    "Overall Diagnostic Confidence": "0.72",
    "Time": "2026-01-18 16:13:03",
    "Image": "sample_acne_02.jpg",
    "qa": {
      "Recurrent pimples or blackheads?": "Yes",
      "Painful or inflamed lesions?": "Yes",
      "Breakouts worsen with stress?": "Yes",
      "Oily skin or excess sebum?": "Yes",
      "Diet worsens acne?": "Yes",
      "Persisted more than 4 weeks?": "Yes"
    }
  },
  {
    "Report Reference": "SSA-000001",
    "Patient ID": "000001",
    "Age": "14",
    "Disease": "Acne",
    "Model Confidence": "0.5",
    "Clinical Confidence": "0.95",
    "Overall Diagnostic Confidence": "0.74",
    "Time": "2026-01-18 16:00:11",
    "Image": "sample_acne_01.jpg",
    "qa": {
      "Recurrent pimples or blackheads?": "Yes",
      "Painful or inflamed lesions?": "Yes",
      "Breakouts worsen with stress?": "Yes",
      "Oily skin or excess sebum?": "Yes",
      "Diet worsens acne?": "Not sure",
      "Persisted more than 4 weeks?": "Yes"
    }
  }
];
