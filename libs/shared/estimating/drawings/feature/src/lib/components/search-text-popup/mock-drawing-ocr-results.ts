import { DrawingOcrResult } from "../../models/drawing-ocr-result";

/**
 * Controls how many drawings (from the top of the sorted list) receive simulated OCR results
 * when "Search all drawings" is triggered. The current drawing always shows its real results
 * regardless of this limit.
 * TODO: remove once real per-drawing OCR API is integrated.
 */
export const MOCK_DRAWINGS_WITH_RESULTS_COUNT = 24;

export const MOCK_DRAWING_OCR_RESULTS: DrawingOcrResult[] = [
  {
    drawingId: 'DWG-001',
    ocrFullText:
      'HVAC PANEL SCHEDULE UNIT-1 Supply Air Duct 24x12 Return Air Duct 18x10 Panel HP-1A Circuit Breaker 20A THERMOSTAT T-101 DIFFUSER 12x12 CFM 350 Fire Damper FD-1 Volume Damper VD-3 90 Degree Elbow 24x12 45 Degree Elbow 18x10 Reducer 24x12 to 18x10 Eccentric Reducer R-1 Concentric Reducer R-2',
    ocrElements: [
      { text: 'Panel TL-1', type: 'line', pageNumber: 1, confidence: 0.99, boundingBox: [10, 12, 110, 32] },
      { text: 'HVAC', type: 'word', pageNumber: 1, confidence: 0.98, boundingBox: [100, 800, 160, 830] },
      { text: 'PANEL', type: 'word', pageNumber: 1, confidence: 0.97, boundingBox: [170, 800, 240, 830] },
      { text: 'SCHEDULE', type: 'word', pageNumber: 1, confidence: 0.96, boundingBox: [250, 800, 350, 830] },
      { text: 'UNIT-1', type: 'word', pageNumber: 1, confidence: 0.95, boundingBox: [100, 900, 170, 930] },
      { text: 'Supply Air Duct', type: 'line', pageNumber: 1, confidence: 0.94, boundingBox: [100, 1400, 280, 1430] },
      { text: '24x12', type: 'word', pageNumber: 1, confidence: 0.93, boundingBox: [290, 1400, 350, 1430] },
      { text: 'Return Air Duct', type: 'line', pageNumber: 1, confidence: 0.92, boundingBox: [100, 1800, 280, 1830] },
      { text: '18x10', type: 'word', pageNumber: 1, confidence: 0.91, boundingBox: [290, 1800, 350, 1830] },
      { text: 'Panel HP-1A', type: 'line', pageNumber: 1, confidence: 0.97, boundingBox: [400, 800, 530, 830] },
      { text: 'Circuit Breaker 20A', type: 'line', pageNumber: 1, confidence: 0.95, boundingBox: [400, 900, 580, 930] },
      { text: 'THERMOSTAT', type: 'word', pageNumber: 1, confidence: 0.96, boundingBox: [400, 1400, 530, 1430] },
      { text: 'T-101', type: 'word', pageNumber: 1, confidence: 0.94, boundingBox: [540, 1400, 600, 1430] },
      { text: 'DIFFUSER', type: 'word', pageNumber: 1, confidence: 0.93, boundingBox: [400, 1800, 500, 1830] },
      { text: '12x12', type: 'word', pageNumber: 1, confidence: 0.92, boundingBox: [510, 1800, 570, 1830] },
      { text: 'CFM 350', type: 'line', pageNumber: 1, confidence: 0.91, boundingBox: [580, 1800, 660, 1830] },
      { text: 'Fire Damper FD-1', type: 'line', pageNumber: 1, confidence: 0.95, boundingBox: [100, 2400, 260, 2430] },
      { text: 'Volume Damper VD-3', type: 'line', pageNumber: 1, confidence: 0.94, boundingBox: [280, 2400, 450, 2430] },
      { text: '90 Degree Elbow 24x12', type: 'line', pageNumber: 1, confidence: 0.93, boundingBox: [100, 3000, 310, 3030] },
      { text: '45 Degree Elbow 18x10', type: 'line', pageNumber: 1, confidence: 0.92, boundingBox: [320, 3000, 530, 3030] },
      { text: 'Reducer 24x12 to 18x10', type: 'line', pageNumber: 1, confidence: 0.91, boundingBox: [100, 3600, 320, 3630] },
      { text: 'Eccentric Reducer R-1', type: 'line', pageNumber: 1, confidence: 0.90, boundingBox: [330, 3600, 530, 3630] },
      { text: 'Concentric Reducer R-2', type: 'line', pageNumber: 1, confidence: 0.89, boundingBox: [100, 4200, 320, 4230] },
    ],
    createdAt: new Date('2026-03-15T10:00:00Z'),
    updatedAt: new Date('2026-03-15T10:00:00Z'),
  },
  {
    drawingId: 'DWG-002',
    ocrFullText:
      'ELECTRICAL PANEL EP-2B Main Distribution Panel 480V 3PH Transformer T-200 Panel Board PB-3 Conduit 2 inch EMT Ground Bus Bar Neutral Bus Bar Conduit Elbow 2 inch Reducer 4 inch to 2 inch Bell Reducer BR-1',
    ocrElements: [
      { text: 'ELECTRICAL', type: 'word', pageNumber: 1, confidence: 0.98, boundingBox: [50, 100, 180, 120] },
      { text: 'PANEL', type: 'word', pageNumber: 1, confidence: 0.97, boundingBox: [190, 100, 260, 120] },
      { text: 'EP-2B', type: 'word', pageNumber: 1, confidence: 0.96, boundingBox: [270, 100, 330, 120] },
      { text: 'Main Distribution Panel', type: 'line', pageNumber: 1, confidence: 0.95, boundingBox: [50, 140, 300, 160] },
      { text: '480V', type: 'word', pageNumber: 1, confidence: 0.94, boundingBox: [310, 140, 370, 160] },
      { text: '3PH', type: 'word', pageNumber: 1, confidence: 0.93, boundingBox: [380, 140, 420, 160] },
      { text: 'Transformer', type: 'word', pageNumber: 1, confidence: 0.92, boundingBox: [50, 180, 180, 200] },
      { text: 'T-200', type: 'word', pageNumber: 1, confidence: 0.91, boundingBox: [190, 180, 250, 200] },
      { text: 'Panel Board PB-3', type: 'line', pageNumber: 2, confidence: 0.96, boundingBox: [50, 100, 250, 120] },
      { text: 'Conduit 2 inch EMT', type: 'line', pageNumber: 2, confidence: 0.94, boundingBox: [50, 140, 280, 160] },
      { text: 'Ground Bus Bar', type: 'line', pageNumber: 2, confidence: 0.93, boundingBox: [50, 180, 220, 200] },
      { text: 'Neutral Bus Bar', type: 'line', pageNumber: 2, confidence: 0.92, boundingBox: [230, 180, 400, 200] },
      { text: 'Conduit Elbow 2 inch', type: 'line', pageNumber: 2, confidence: 0.91, boundingBox: [50, 220, 250, 240] },
      { text: 'Reducer 4 inch to 2 inch', type: 'line', pageNumber: 2, confidence: 0.90, boundingBox: [50, 260, 290, 280] },
      { text: 'Bell Reducer BR-1', type: 'line', pageNumber: 2, confidence: 0.89, boundingBox: [300, 260, 460, 280] },
    ],
    createdAt: new Date('2026-03-16T08:30:00Z'),
    updatedAt: new Date('2026-03-16T08:30:00Z'),
  },
  {
    drawingId: 'DWG-003',
    ocrFullText:
      'PLUMBING RISER DIAGRAM 4 inch Copper Pipe 2 inch PVC Drain Panel Access Door Water Heater WH-1 Valve V-301 Backflow Preventer BFP-1 PRV 50 PSI Balancing Damper BD-2 Elbow 4 inch Copper Elbow 2 inch PVC Reducer 4 to 3 inch Reducer 2 to 1.5 inch Pipe Reducer PR-5',
    ocrElements: [
      { text: 'PLUMBING', type: 'word', pageNumber: 1, confidence: 0.97, boundingBox: [80, 50, 200, 70] },
      { text: 'RISER DIAGRAM', type: 'line', pageNumber: 1, confidence: 0.96, boundingBox: [210, 50, 380, 70] },
      { text: '4 inch Copper Pipe', type: 'line', pageNumber: 1, confidence: 0.95, boundingBox: [80, 90, 280, 110] },
      { text: '2 inch PVC Drain', type: 'line', pageNumber: 1, confidence: 0.94, boundingBox: [80, 130, 270, 150] },
      { text: 'Panel Access Door', type: 'line', pageNumber: 1, confidence: 0.93, boundingBox: [80, 170, 280, 190] },
      { text: 'Water Heater WH-1', type: 'line', pageNumber: 1, confidence: 0.92, boundingBox: [80, 210, 290, 230] },
      { text: 'Valve V-301', type: 'line', pageNumber: 1, confidence: 0.91, boundingBox: [80, 250, 210, 270] },
      { text: 'Backflow Preventer', type: 'line', pageNumber: 1, confidence: 0.90, boundingBox: [80, 290, 270, 310] },
      { text: 'BFP-1', type: 'word', pageNumber: 1, confidence: 0.89, boundingBox: [280, 290, 340, 310] },
      { text: 'PRV 50 PSI', type: 'line', pageNumber: 1, confidence: 0.88, boundingBox: [80, 330, 220, 350] },
      { text: 'Balancing Damper BD-2', type: 'line', pageNumber: 1, confidence: 0.93, boundingBox: [80, 370, 280, 390] },
      { text: 'Elbow 4 inch Copper', type: 'line', pageNumber: 1, confidence: 0.92, boundingBox: [80, 410, 270, 430] },
      { text: 'Elbow 2 inch PVC', type: 'line', pageNumber: 1, confidence: 0.91, boundingBox: [280, 410, 440, 430] },
      { text: 'Reducer 4 to 3 inch', type: 'line', pageNumber: 1, confidence: 0.90, boundingBox: [80, 450, 260, 470] },
      { text: 'Reducer 2 to 1.5 inch', type: 'line', pageNumber: 1, confidence: 0.89, boundingBox: [270, 450, 460, 470] },
      { text: 'Pipe Reducer PR-5', type: 'line', pageNumber: 1, confidence: 0.88, boundingBox: [80, 490, 260, 510] },
    ],
    createdAt: new Date('2026-03-17T14:15:00Z'),
    updatedAt: new Date('2026-03-17T14:15:00Z'),
  },
  {
    drawingId: 'DWG-004',
    ocrFullText:
      'FIRE PROTECTION PLAN Sprinkler Head SH-12 Panel FP-4 Alarm Valve AV-1 Fire Pump FP-100 Standpipe SP-2 Siamese Connection SC-1 PIV Post Indicator Valve Reducer 6 to 4 inch Grooved Reducer GR-2',
    ocrElements: [
      { text: 'FIRE PROTECTION PLAN', type: 'line', pageNumber: 1, confidence: 0.98, boundingBox: [120, 80, 380, 100] },
      { text: 'Sprinkler Head SH-12', type: 'line', pageNumber: 1, confidence: 0.96, boundingBox: [120, 120, 350, 140] },
      { text: 'Panel FP-4', type: 'line', pageNumber: 1, confidence: 0.95, boundingBox: [120, 160, 260, 180] },
      { text: 'Alarm Valve AV-1', type: 'line', pageNumber: 1, confidence: 0.94, boundingBox: [120, 200, 310, 220] },
      { text: 'Fire Pump FP-100', type: 'line', pageNumber: 1, confidence: 0.93, boundingBox: [120, 240, 310, 260] },
      { text: 'Standpipe SP-2', type: 'line', pageNumber: 1, confidence: 0.92, boundingBox: [120, 280, 290, 300] },
      { text: 'Siamese Connection SC-1', type: 'line', pageNumber: 1, confidence: 0.91, boundingBox: [120, 320, 370, 340] },
      { text: 'PIV Post Indicator Valve', type: 'line', pageNumber: 1, confidence: 0.90, boundingBox: [120, 360, 390, 380] },
      { text: 'Reducer 6 to 4 inch', type: 'line', pageNumber: 1, confidence: 0.89, boundingBox: [120, 400, 310, 420] },
      { text: 'Grooved Reducer GR-2', type: 'line', pageNumber: 1, confidence: 0.88, boundingBox: [320, 400, 510, 420] },
    ],
    createdAt: new Date('2026-03-18T09:45:00Z'),
    updatedAt: new Date('2026-03-18T09:45:00Z'),
  },
];
