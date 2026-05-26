import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { OcrDrawingBboxResult, OcrDrawingCountResult, OcrTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Observable, of } from 'rxjs';

/**
 * TODO [HON-38327]: Remove once all real endpoints are live in trimble.pattern service.
 * Representative OCR text lines grouped by drawing index (0 = DWG-001, 1 = DWG-002, etc.).
 * Derived from the feature-layer mock dataset (mock-drawing-ocr-results.ts) which will be
 * deleted once the real API is integrated.
 *
 * Usage:
 *  - Per-drawing search  (GET /text-lines/bboxes?fileKey=...):   flat list via MOCK_OCR_DRAWING_DATA.flat()
 *  - Count all drawings  (GET /text-lines/count?estimateId=...): group by drawingIndex, count matches
 *  - Search all drawings (GET /text-lines/bboxes?estimateId=...): group by drawingIndex, collect bboxes
 */
const MOCK_OCR_DRAWING_DATA: { text: string; bbox: [number, number, number, number] }[][] = [
  // DWG-001 — HVAC / mechanical
  [
    { text: 'Panel TL-1', bbox: [10, 12, 110, 32] },
    { text: 'HVAC', bbox: [100, 800, 160, 830] },
    { text: 'PANEL', bbox: [170, 800, 240, 830] },
    { text: 'SCHEDULE', bbox: [250, 800, 350, 830] },
    { text: 'UNIT-1', bbox: [100, 900, 170, 930] },
    { text: 'Supply Air Duct', bbox: [100, 1400, 280, 1430] },
    { text: '24x12', bbox: [290, 1400, 350, 1430] },
    { text: 'Return Air Duct', bbox: [100, 1800, 280, 1830] },
    { text: '18x10', bbox: [290, 1800, 350, 1830] },
    { text: 'Panel HP-1A', bbox: [400, 800, 530, 830] },
    { text: 'Circuit Breaker 20A', bbox: [400, 900, 580, 930] },
    { text: 'THERMOSTAT', bbox: [400, 1400, 530, 1430] },
    { text: 'T-101', bbox: [540, 1400, 600, 1430] },
    { text: 'DIFFUSER', bbox: [400, 1800, 500, 1830] },
    { text: '12x12', bbox: [510, 1800, 570, 1830] },
    { text: 'CFM 350', bbox: [580, 1800, 660, 1830] },
    { text: 'Fire Damper FD-1', bbox: [100, 2400, 260, 2430] },
    { text: 'Volume Damper VD-3', bbox: [280, 2400, 450, 2430] },
    { text: '90 Degree Elbow 24x12', bbox: [100, 3000, 310, 3030] },
    { text: '45 Degree Elbow 18x10', bbox: [320, 3000, 530, 3030] },
    { text: 'Reducer 24x12 to 18x10', bbox: [100, 3600, 320, 3630] },
    { text: 'Eccentric Reducer R-1', bbox: [330, 3600, 530, 3630] },
    { text: 'Concentric Reducer R-2', bbox: [100, 4200, 320, 4230] },
  ],
  // DWG-002 — electrical
  [
    { text: 'ELECTRICAL', bbox: [50, 100, 180, 120] },
    { text: 'PANEL', bbox: [190, 100, 260, 120] },
    { text: 'EP-2B', bbox: [270, 100, 330, 120] },
    { text: 'Main Distribution Panel', bbox: [50, 140, 300, 160] },
    { text: '480V', bbox: [310, 140, 370, 160] },
    { text: '3PH', bbox: [380, 140, 420, 160] },
    { text: 'Transformer', bbox: [50, 180, 180, 200] },
    { text: 'T-200', bbox: [190, 180, 250, 200] },
    { text: 'Panel Board PB-3', bbox: [50, 100, 250, 120] },
    { text: 'Conduit 2 inch EMT', bbox: [50, 140, 280, 160] },
    { text: 'Ground Bus Bar', bbox: [50, 180, 220, 200] },
    { text: 'Neutral Bus Bar', bbox: [230, 180, 400, 200] },
    { text: 'Conduit Elbow 2 inch', bbox: [50, 220, 250, 240] },
    { text: 'Reducer 4 inch to 2 inch', bbox: [50, 260, 290, 280] },
    { text: 'Bell Reducer BR-1', bbox: [300, 260, 460, 280] },
  ],
  // DWG-003 — plumbing
  [
    { text: 'PLUMBING', bbox: [80, 50, 200, 70] },
    { text: 'RISER DIAGRAM', bbox: [210, 50, 380, 70] },
    { text: '4 inch Copper Pipe', bbox: [80, 90, 280, 110] },
    { text: '2 inch PVC Drain', bbox: [80, 130, 270, 150] },
    { text: 'Panel Access Door', bbox: [80, 170, 280, 190] },
    { text: 'Water Heater WH-1', bbox: [80, 210, 290, 230] },
    { text: 'Valve V-301', bbox: [80, 250, 210, 270] },
    { text: 'Backflow Preventer', bbox: [80, 290, 270, 310] },
    { text: 'BFP-1', bbox: [280, 290, 340, 310] },
    { text: 'PRV 50 PSI', bbox: [80, 330, 220, 350] },
    { text: 'Balancing Damper BD-2', bbox: [80, 370, 280, 390] },
    { text: 'Elbow 4 inch Copper', bbox: [80, 410, 270, 430] },
    { text: 'Elbow 2 inch PVC', bbox: [280, 410, 440, 430] },
    { text: 'Reducer 4 to 3 inch', bbox: [80, 450, 260, 470] },
    { text: 'Reducer 2 to 1.5 inch', bbox: [270, 450, 460, 470] },
    { text: 'Pipe Reducer PR-5', bbox: [80, 490, 260, 510] },
  ],
  // DWG-004 — fire protection
  [
    { text: 'FIRE PROTECTION PLAN', bbox: [120, 80, 380, 100] },
    { text: 'Sprinkler Head SH-12', bbox: [120, 120, 350, 140] },
    { text: 'Panel FP-4', bbox: [120, 160, 260, 180] },
    { text: 'Alarm Valve AV-1', bbox: [120, 200, 310, 220] },
    { text: 'Fire Pump FP-100', bbox: [120, 240, 310, 260] },
    { text: 'Standpipe SP-2', bbox: [120, 280, 290, 300] },
    { text: 'Siamese Connection SC-1', bbox: [120, 320, 370, 340] },
    { text: 'PIV Post Indicator Valve', bbox: [120, 360, 390, 380] },
    { text: 'Reducer 6 to 4 inch', bbox: [120, 400, 310, 420] },
    { text: 'Grooved Reducer GR-2', bbox: [320, 400, 510, 420] },
  ],
];

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:    GET /text-lines/bboxes?fileKey={fileKey}&query={query}  → OcrTextSearchResult[]
 *  - All drawings:   GET /text-lines/bboxes?estimateId={id}&query={query}    → OcrDrawingBboxResult[]
 *  - Count:          GET /text-lines/count?estimateId={id}&query={query}     → OcrDrawingCountResult[]
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingOcrSearchApiService {
  constructor(
    @Inject(DRAWINGS_BASE_URI) private readonly drawingsBaseUri: string,
    private readonly httpClient: HttpClient
  ) {}

  // ---------------------------------------------------------------------------
  // Public API (currently routing to mocks — see TODO below)
  // ---------------------------------------------------------------------------

  searchDrawingOcr(fileKey: string, query: string): Observable<OcrTextSearchResult[]> {
    // TODO [HON-38327]: Replace with the real HTTP call once the endpoint is live in trimble.pattern.
    // return this.searchDrawingOcrFromApi(fileKey, query);
    return this.searchDrawingOcrMock(fileKey, query);
  }

  /**
   * @param estimateId     Estimate to search within.
   * @param query          Text to search for.
   * @param mockDrawingIds Real drawing IDs used by the mock to produce realistic results.
   *                       Not required by the real endpoint — will be removed with the TODO below.
   */
  countAllDrawingsOcr(estimateId: string, query: string, mockDrawingIds: string[] = []): Observable<OcrDrawingCountResult[]> {
    // TODO [HON-38327]: Replace with the real HTTP call once the endpoint is live in trimble.pattern.
    // return this.countAllDrawingsOcrFromApi(estimateId, query);
    return this.countAllDrawingsOcrMock(estimateId, query, mockDrawingIds);
  }

  /**
   * @param estimateId     Estimate to search within.
   * @param query          Text to search for.
   * @param mockDrawingIds Real drawing IDs used by the mock to produce realistic results.
   *                       Not required by the real endpoint — will be removed with the TODO below.
   */
  searchAllDrawingsOcr(estimateId: string, query: string, mockDrawingIds: string[] = []): Observable<OcrDrawingBboxResult[]> {
    // TODO [HON-38327]: Replace with the real HTTP call once the endpoint is live in trimble.pattern.
    // return this.searchAllDrawingsOcrFromApi(estimateId, query);
    return this.searchAllDrawingsOcrMock(estimateId, query, mockDrawingIds);
  }

  // ---------------------------------------------------------------------------
  // TODO [HON-38327]: Remove mock methods once all endpoints are live.
  // ---------------------------------------------------------------------------

  private searchDrawingOcrMock(fileKey: string, query: string): Observable<OcrTextSearchResult[]> {
    const lowerQuery = query.toLowerCase();
    const matches: OcrTextSearchResult[] = MOCK_OCR_DRAWING_DATA.flat()
      .filter((line) => line.text.toLowerCase().includes(lowerQuery))
      .map((line) => ({ fileKey, bbox: line.bbox }));
    return of(matches);
  }

  private countAllDrawingsOcrMock(
    _estimateId: string,
    query: string,
    drawingIds: string[]
  ): Observable<OcrDrawingCountResult[]> {
    const lowerQuery = query.toLowerCase();
    const counts: OcrDrawingCountResult[] = drawingIds
      .map((drawingId, i) => {
        const mockDrawingLines = MOCK_OCR_DRAWING_DATA[i % MOCK_OCR_DRAWING_DATA.length];
        const count = mockDrawingLines.filter((line) => line.text.toLowerCase().includes(lowerQuery)).length;
        return { drawingId, count };
      })
      .filter((r) => r.count > 0);
    return of(counts);
  }

  private searchAllDrawingsOcrMock(
    _estimateId: string,
    query: string,
    drawingIds: string[]
  ): Observable<OcrDrawingBboxResult[]> {
    const lowerQuery = query.toLowerCase();
    const results: OcrDrawingBboxResult[] = drawingIds.flatMap((drawingId, i) => {
      const mockDrawingLines = MOCK_OCR_DRAWING_DATA[i % MOCK_OCR_DRAWING_DATA.length];
      return mockDrawingLines
        .filter((line) => line.text.toLowerCase().includes(lowerQuery))
        .map((line) => ({ drawingId, bbox: line.bbox }));
    });
    return of(results);
  }

  // ---------------------------------------------------------------------------
  // Real HTTP methods (kept for reference; swap in when endpoints are live)
  // ---------------------------------------------------------------------------

  private searchDrawingOcrFromApi(fileKey: string, query: string): Observable<OcrTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<OcrTextSearchResult[]>(`${this.drawingsBaseUri}/text-lines/bboxes`, { params });
  }

  private countAllDrawingsOcrFromApi(estimateId: string, query: string): Observable<OcrDrawingCountResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<OcrDrawingCountResult[]>(`${this.drawingsBaseUri}/text-lines/count`, { params });
  }

  private searchAllDrawingsOcrFromApi(estimateId: string, query: string): Observable<OcrDrawingBboxResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<OcrDrawingBboxResult[]>(`${this.drawingsBaseUri}/text-lines/bboxes`, { params });
  }
}

