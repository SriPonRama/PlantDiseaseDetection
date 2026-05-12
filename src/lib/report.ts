import { HistoryRecord, PredictionResult } from '@/types';
import jsPDF from 'jspdf';

const wrapLines = (doc: jsPDF, text: string, maxWidth: number) => doc.splitTextToSize(text, maxWidth) as string[];

export const downloadPredictionPdf = (prediction: PredictionResult | HistoryRecord, fileName = 'plant-disease-report.pdf') => {
  const doc = new jsPDF();
  const margin = 16;
  let cursorY = 20;

  doc.setFontSize(18);
  doc.setTextColor(22, 163, 74);
  doc.text('Plant Disease Detection Report', margin, cursorY);

  cursorY += 12;
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  const rows = [
    `Disease: ${prediction.diseaseName}`,
    `Confidence: ${Math.round(prediction.confidence)}%`,
    `Severity: ${prediction.severity}`,
    `Generated: ${prediction.createdAt || new Date().toISOString()}`,
  ];

  rows.forEach((row) => {
    doc.text(row, margin, cursorY);
    cursorY += 8;
  });

  cursorY += 4;
  doc.setFontSize(13);
  doc.text('Symptoms', margin, cursorY);
  cursorY += 6;
  doc.setFontSize(11);
  prediction.symptoms.forEach((item) => {
    wrapLines(doc, `• ${item}`, 180).forEach((line) => {
      doc.text(line, margin, cursorY);
      cursorY += 6;
    });
  });

  cursorY += 4;
  doc.setFontSize(13);
  doc.text('Treatment Tips', margin, cursorY);
  cursorY += 6;
  doc.setFontSize(11);
  prediction.treatmentTips.forEach((item) => {
    wrapLines(doc, `• ${item}`, 180).forEach((line) => {
      doc.text(line, margin, cursorY);
      cursorY += 6;
    });
  });

  cursorY += 4;
  doc.setFontSize(13);
  doc.text('Organic Alternatives', margin, cursorY);
  cursorY += 6;
  doc.setFontSize(11);
  prediction.organicAlternatives.forEach((item) => {
    wrapLines(doc, `• ${item}`, 180).forEach((line) => {
      doc.text(line, margin, cursorY);
      cursorY += 6;
    });
  });

  doc.save(fileName);
};
