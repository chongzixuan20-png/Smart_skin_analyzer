import jsPDF from 'jspdf';
import { PatientRecord, DiseaseType } from '../types';
import { CLINICAL_ASSESSMENTS, DISEASE_PRESETS } from '../data/diseaseDatabase';

/**
 * Loads an image from a URL or data URI safely into an HTMLImageElement
 */
async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
    // Timeout after 3 seconds so PDF generation is never blocked
    setTimeout(() => resolve(null), 3000);
  });
}

/**
 * Generates and downloads a clinical PDF diagnostic report for a patient record.
 */
export async function generateMedicalReportPdf(record: PatientRecord): Promise<boolean> {
  try {
    const patientId = record['Patient ID'] || 'N/A';
    const age = record['Age'] || 'N/A';
    const disease = (record['Disease'] || 'None') as DiseaseType;
    const modelConf = String(record['Model Confidence'] || '0.00');
    const clinicalConf = String(record['Clinical Confidence'] || '0.00');
    const overallConf = String(record['Overall Diagnostic Confidence'] || '0.00');
    const timestamp = record['Time'] || new Date().toLocaleString();
    const qa = record.qa || {};
    const assessment = CLINICAL_ASSESSMENTS[disease] || 'Further clinical evaluation is recommended.';
    const preset = DISEASE_PRESETS.find(p => p.id.toLowerCase() === disease.toLowerCase());

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let currentY = margin;

    // Helper: Check page break
    const checkPageBreak = (requiredHeight: number) => {
      if (currentY + requiredHeight > pageHeight - 20) {
        pdf.addPage();
        currentY = margin;
        // Top mini header on subsequent pages
        pdf.setFillColor(30, 64, 175);
        pdf.rect(margin, currentY, contentWidth, 3, 'F');
        currentY += 6;
      }
    };

    // --- 1. HEADER SECTION ---
    // Blue accent top banner
    pdf.setFillColor(30, 58, 138); // Navy blue
    pdf.roundedRect(margin, currentY, contentWidth, 24, 2, 2, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text('SMART SKIN ANALYSER', margin + 6, currentY + 9);

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(191, 219, 254); // light blue
    pdf.text('CLINICAL ASSESSMENT & DIAGNOSTIC DECISION-SUPPORT REPORT', margin + 6, currentY + 15);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(224, 231, 255);
    pdf.text('Automated AI Dermatological Diagnostic System | ESP32-CAM + YOLOv8 Inference', margin + 6, currentY + 20);

    // Reference ID badge inside header
    const refNumber = record['Report Reference'] || `SSA-${patientId || '000001'}`;
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(224, 231, 255);
    pdf.text('REPORT REFERENCE', pageWidth - margin - 6, currentY + 8, { align: 'right' });
    pdf.setFontSize(9);
    pdf.setTextColor(255, 255, 255);
    pdf.text(refNumber, pageWidth - margin - 6, currentY + 14, { align: 'right' });
    pdf.setFontSize(7);
    pdf.setTextColor(191, 219, 254);
    pdf.text(timestamp, pageWidth - margin - 6, currentY + 19, { align: 'right' });

    currentY += 28;

    // --- 2. PATIENT INFORMATION CARD ---
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(margin, currentY, contentWidth, 18, 1.5, 1.5, 'FD');

    pdf.setFontSize(8.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);

    const col1X = margin + 5;
    const col2X = margin + 50;
    const col3X = margin + 95;
    const col4X = margin + 140;

    // Row Labels
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text('PATIENT ID', col1X, currentY + 6);
    pdf.text('PATIENT AGE', col2X, currentY + 6);
    pdf.text('ASSESSMENT DATE & TIME', col3X, currentY + 6);
    pdf.text('DIAGNOSTIC MODALITY', col4X, currentY + 6);

    // Row Values
    pdf.setFontSize(8.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text(patientId, col1X, currentY + 12);
    pdf.text(`${age} years`, col2X, currentY + 12);
    pdf.text(timestamp, col3X, currentY + 12);
    pdf.text('ESP32-CAM + YOLOv8', col4X, currentY + 12);

    currentY += 22;

    // --- 3. LESION IMAGE & HARDWARE INFERENCE CARD ---
    checkPageBreak(58);
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(margin, currentY, contentWidth, 54, 1.5, 1.5, 'FD');

    // Section title
    pdf.setFillColor(241, 245, 249);
    pdf.rect(margin, currentY, contentWidth, 7, 'F');
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);
    pdf.text('CAPTURED LESION SNAPSHOT & YOLOv8 OBJECT DETECTION', margin + 4, currentY + 5);

    const imgBoxX = margin + 5;
    const imgBoxY = currentY + 10;
    const imgBoxW = 58;
    const imgBoxH = 40;

    // Try embedding image
    let imageEmbedded = false;
    if (record.Image) {
      try {
        const loadedImg = await loadImageSafe(record.Image);
        if (loadedImg) {
          // Draw image to offscreen canvas to standardize format
          const canvas = document.createElement('canvas');
          canvas.width = loadedImg.width || 320;
          canvas.height = loadedImg.height || 240;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);
            
            // Draw bounding box if present
            if (preset && preset.box && disease !== 'None') {
              const bx = (preset.box.x / 100) * canvas.width;
              const by = (preset.box.y / 100) * canvas.height;
              const bw = (preset.box.width / 100) * canvas.width;
              const bh = (preset.box.height / 100) * canvas.height;

              ctx.strokeStyle = '#3b82f6';
              ctx.lineWidth = Math.max(3, canvas.width / 100);
              ctx.strokeRect(bx, by, bw, bh);

              // Label banner
              ctx.fillStyle = '#2563eb';
              const labelText = `${disease} ${modelConf}`;
              ctx.font = 'bold 14px sans-serif';
              const textWidth = ctx.measureText(labelText).width;
              ctx.fillRect(bx, Math.max(0, by - 22), textWidth + 12, 20);
              ctx.fillStyle = '#ffffff';
              ctx.fillText(labelText, bx + 6, Math.max(14, by - 7));
            }

            const imgDataUrl = canvas.toDataURL('image/jpeg', 0.9);
            pdf.addImage(imgDataUrl, 'JPEG', imgBoxX, imgBoxY, imgBoxW, imgBoxH);
            imageEmbedded = true;
          }
        }
      } catch (err) {
        console.warn('Image render fallback in PDF:', err);
      }
    }

    if (!imageEmbedded) {
      // Fallback Lesion Image placeholder in PDF
      pdf.setFillColor(15, 23, 42); // Dark slate
      pdf.rect(imgBoxX, imgBoxY, imgBoxW, imgBoxH, 'F');
      pdf.setTextColor(148, 163, 184);
      pdf.setFontSize(7.5);
      pdf.setFont('helvetica', 'bold');
      pdf.text('[ LESION SNAPSHOT ]', imgBoxX + imgBoxW / 2, imgBoxY + 17, { align: 'center' });
      pdf.setFontSize(6.5);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Class: ${disease}`, imgBoxX + imgBoxW / 2, imgBoxY + 23, { align: 'center' });
      pdf.text(`Confidence: ${modelConf}`, imgBoxX + imgBoxW / 2, imgBoxY + 28, { align: 'center' });
      pdf.text('ESP32-CAM 320x240 RGB', imgBoxX + imgBoxW / 2, imgBoxY + 33, { align: 'center' });
    }

    // Image metadata on right side
    const metaX = imgBoxX + imgBoxW + 6;
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text('Hardware Capture & Deep Learning Inference Specifications:', metaX, currentY + 14);

    pdf.setFontSize(7.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(71, 85, 105);

    const specs = [
      ['Sensor Module:', 'ESP32-CAM OV2640 with Macro Clinical Optics'],
      ['Native Resolution:', '320 x 240 pixels (RGB 24-bit matrix)'],
      ['Inference Pipeline:', 'YOLOv8 PyTorch / Roboflow Dermatology Model'],
      ['Detected Class:', disease],
      ['Inference Score:', `${modelConf} (${(parseFloat(modelConf) * 100).toFixed(0)}% match)`]
    ];

    specs.forEach((spec, idx) => {
      const rowY = currentY + 20 + idx * 5.5;
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(100, 116, 139);
      pdf.text(spec[0], metaX, rowY);

      pdf.setFont('helvetica', spec[0] === 'Detected Class:' ? 'bold' : 'normal');
      pdf.setTextColor(spec[0] === 'Detected Class:' ? 29 : 51, spec[0] === 'Detected Class:' ? 78 : 65, spec[0] === 'Detected Class:' ? 216 : 85);
      pdf.text(spec[1], metaX + 32, rowY);
    });

    currentY += 58;

    // --- 4. DETECTION SUMMARY & CONFIDENCE BREAKDOWN (4 METRIC BOXES) ---
    checkPageBreak(28);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);
    pdf.text('DIAGNOSTIC CONFIDENCE MATRIX & MULTI-MODAL SYNTHESIS', margin, currentY + 4);
    currentY += 7;

    const boxGap = 3;
    const numBoxes = 4;
    const boxWidth = (contentWidth - boxGap * (numBoxes - 1)) / numBoxes;
    const boxHeight = 18;

    // 4.1 Detected Condition
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(margin, currentY, boxWidth, boxHeight, 1.5, 1.5, 'FD');
    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text('DETECTED CONDITION', margin + 3, currentY + 5);
    pdf.setFontSize(9.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(29, 78, 216);
    pdf.text(disease, margin + 3, currentY + 13);

    // 4.2 Model Confidence
    const b2X = margin + boxWidth + boxGap;
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(b2X, currentY, boxWidth, boxHeight, 1.5, 1.5, 'FD');
    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text('MODEL CONFIDENCE', b2X + 3, currentY + 5);
    pdf.setFontSize(10.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text(modelConf, b2X + 3, currentY + 13);

    // 4.3 Clinical Confidence
    const b3X = margin + (boxWidth + boxGap) * 2;
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(b3X, currentY, boxWidth, boxHeight, 1.5, 1.5, 'FD');
    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 116, 139);
    pdf.text('CLINICAL CONFIDENCE', b3X + 3, currentY + 5);
    pdf.setFontSize(10.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(16, 185, 129);
    pdf.text(clinicalConf, b3X + 3, currentY + 13);

    // 4.4 Overall Diagnostic Confidence
    const b4X = margin + (boxWidth + boxGap) * 3;
    pdf.setFillColor(29, 78, 216); // Royal Blue
    pdf.roundedRect(b4X, currentY, boxWidth, boxHeight, 1.5, 1.5, 'F');
    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(219, 234, 254);
    pdf.text('OVERALL DIAGNOSTIC', b4X + 3, currentY + 5);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.text(`${overallConf}`, b4X + 3, currentY + 13);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.text('/ 1.00', b4X + 16, currentY + 13);

    currentY += 23;

    // --- 5. CLINICAL QUESTIONNAIRE RESPONSES CARD ---
    const qaEntries = Object.entries(qa);
    const qaCardHeight = Math.max(22, 10 + qaEntries.length * 6.5);
    checkPageBreak(qaCardHeight);

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(margin, currentY, contentWidth, qaCardHeight, 1.5, 1.5, 'FD');

    pdf.setFillColor(241, 245, 249);
    pdf.rect(margin, currentY, contentWidth, 7, 'F');
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);
    pdf.text('CLINICAL QUESTIONNAIRE & SYMPTOM ASSESSMENT RESPONSES', margin + 4, currentY + 5);

    let qaY = currentY + 12;
    if (qaEntries.length > 0) {
      qaEntries.forEach(([q, ans], idx) => {
        pdf.setFontSize(7.5);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(30, 41, 59);
        const questionText = `${idx + 1}. ${q}`;
        pdf.text(questionText, margin + 5, qaY);

        // Answer Badge
        const ansStr = ans || 'Not answered';
        const badgeW = 18;
        const badgeH = 4.5;
        const badgeX = pageWidth - margin - badgeW - 4;
        const badgeY = qaY - 3.5;

        if (ans === 'Yes') {
          pdf.setFillColor(220, 252, 231); // light green
          pdf.roundedRect(badgeX, badgeY, badgeW, badgeH, 1, 1, 'F');
          pdf.setTextColor(22, 101, 52);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(6.5);
          pdf.text('Yes', badgeX + badgeW / 2, badgeY + 3.2, { align: 'center' });
        } else if (ans === 'No') {
          pdf.setFillColor(255, 228, 230); // light red
          pdf.roundedRect(badgeX, badgeY, badgeW, badgeH, 1, 1, 'F');
          pdf.setTextColor(159, 18, 57);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(6.5);
          pdf.text('No', badgeX + badgeW / 2, badgeY + 3.2, { align: 'center' });
        } else {
          pdf.setFillColor(254, 243, 199); // light yellow
          pdf.roundedRect(badgeX, badgeY, badgeW, badgeH, 1, 1, 'F');
          pdf.setTextColor(146, 64, 14);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(6.5);
          pdf.text(ansStr, badgeX + badgeW / 2, badgeY + 3.2, { align: 'center' });
        }

        qaY += 6.5;
      });
    } else {
      pdf.setFontSize(7.5);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(148, 163, 184);
      pdf.text('No interactive questionnaire responses were recorded for this patient case.', margin + 5, qaY + 2);
    }

    currentY += qaCardHeight + 5;

    // --- 6. CLINICAL INTERPRETATION & ASSESSMENT RECOMMENDATION ---
    checkPageBreak(38);
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(margin, currentY, contentWidth, 34, 1.5, 1.5, 'FD');

    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);
    pdf.text('CLINICAL INTERPRETATION & ACTIONABLE RECOMMENDATION', margin + 4, currentY + 6);

    // Assessment text
    pdf.setFontSize(7.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(51, 65, 85);
    const assessmentLines = pdf.splitTextToSize(assessment, contentWidth - 10);
    pdf.text(assessmentLines, margin + 5, currentY + 12);

    // Advisory Notice Box
    pdf.setFillColor(254, 242, 242);
    pdf.setDrawColor(254, 202, 202);
    pdf.roundedRect(margin + 4, currentY + 20, contentWidth - 8, 10, 1, 1, 'FD');

    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(153, 27, 27);
    pdf.text('NOTICE:', margin + 7, currentY + 26);
    pdf.setFont('helvetica', 'normal');
    pdf.text('This AI report is for clinical decision-support and does not replace definitive medical diagnosis.', margin + 21, currentY + 26);

    currentY += 38;

    // --- 7. FOOTER & CLINICAL SIGN-OFF ---
    checkPageBreak(22);
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.line(margin, currentY, pageWidth - margin, currentY);

    currentY += 5;
    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(148, 163, 184);
    pdf.text('System ID: SSA-ESP32-CAM-YOLOv8 • Clinical Screen Release 2026.1', margin, currentY + 4);
    pdf.text(`Generated: ${new Date().toISOString()}`, margin, currentY + 8);

    // Signature line
    const signX = pageWidth - margin - 50;
    pdf.setDrawColor(100, 116, 139);
    pdf.line(signX, currentY + 4, signX + 48, currentY + 4);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    pdf.text('Attending Clinical Officer', signX + 24, currentY + 9, { align: 'center' });

    // --- 8. TRIGGER DIRECT FILE DOWNLOAD ---
    const fileName = `Medical_Report_${refNumber.replace(/[^a-zA-Z0-9_-]/g, '')}_${disease.replace(/\s+/g, '_')}.pdf`;

    // 1) Standard jsPDF save
    pdf.save(fileName);

    // 2) Programmatic Blob anchor download fallback
    try {
      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      setTimeout(() => {
        if (document.body.contains(downloadLink)) {
          document.body.removeChild(downloadLink);
        }
        URL.revokeObjectURL(blobUrl);
      }, 3000);
    } catch (e) {
      console.warn('Fallback anchor download note:', e);
    }

    return true;
  } catch (error) {
    console.error('Error generating medical report PDF:', error);
    return false;
  }
}
