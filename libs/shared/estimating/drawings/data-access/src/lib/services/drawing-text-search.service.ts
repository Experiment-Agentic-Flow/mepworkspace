import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { FileBoundingBoxResult, FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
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
const MOCK_OCR_DRAWING_DATA: { text: string; boundingBox: [number, number, number, number, number, number, number, number] }[][] = [
  // DWG-001 — HVAC / mechanical
  [
    { text: 'Panel TL-1', boundingBox: [10, 12, 110, 32, 10, 12, 110, 32] },
    { text: 'HVAC', boundingBox: [100, 800, 160, 830, 100, 800, 160, 830] },
    { text: 'PANEL', boundingBox: [170, 800, 240, 830, 170, 800, 240, 830] },
    { text: 'SCHEDULE', boundingBox: [250, 800, 350, 830, 250, 800, 350, 830] },
    { text: 'UNIT-1', boundingBox: [100, 900, 170, 930, 100, 900, 170, 930] },
    { text: 'Supply Air Duct', boundingBox: [100, 1400, 280, 1430, 100, 1400, 280, 1430] },
    { text: '24x12', boundingBox: [290, 1400, 350, 1430, 290, 1400, 350, 1430] },
    { text: 'Return Air Duct', boundingBox: [100, 1800, 280, 1830, 100, 1800, 280, 1830] },
    { text: '18x10', boundingBox: [290, 1800, 350, 1830, 290, 1800, 350, 1830] },
    { text: 'Panel HP-1A', boundingBox: [400, 800, 530, 830, 400, 800, 530, 830] },
    { text: 'Circuit Breaker 20A', boundingBox: [400, 900, 580, 930, 400, 900, 580, 930] },
    { text: 'THERMOSTAT', boundingBox: [400, 1400, 530, 1430, 400, 1400, 530, 1430] },
    { text: 'T-101', boundingBox: [540, 1400, 600, 1430, 540, 1400, 600, 1430] },
    { text: 'DIFFUSER', boundingBox: [400, 1800, 500, 1830, 400, 1800, 500, 1830] },
    { text: '12x12', boundingBox: [510, 1800, 570, 1830, 510, 1800, 570, 1830] },
    { text: 'CFM 350', boundingBox: [580, 1800, 660, 1830, 580, 1800, 660, 1830] },
    { text: 'Fire Damper FD-1', boundingBox: [100, 2400, 260, 2430, 100, 2400, 260, 2430] },
    { text: 'Volume Damper VD-3', boundingBox: [280, 2400, 450, 2430, 280, 2400, 450, 2430] },
    { text: '90 Degree Elbow 24x12', boundingBox: [100, 3000, 310, 3030, 100, 3000, 310, 3030] },
    { text: '45 Degree Elbow 18x10', boundingBox: [320, 3000, 530, 3030, 320, 3000, 530, 3030] },
    { text: 'Reducer 24x12 to 18x10', boundingBox: [100, 3600, 320, 3630, 100, 3600, 320, 3630] },
    { text: 'Eccentric Reducer R-1', boundingBox: [330, 3600, 530, 3630, 330, 3600, 530, 3630] },
    { text: 'Concentric Reducer R-2', boundingBox: [100, 4200, 320, 4230, 100, 4200, 320, 4230] },
  ],
  // DWG-002 — electrical
  [
    { text: 'ELECTRICAL', boundingBox: [50, 100, 180, 120, 50, 100, 180, 120] },
    { text: 'PANEL', boundingBox: [190, 100, 260, 120, 190, 100, 260, 120] },
    { text: 'EP-2B', boundingBox: [270, 100, 330, 120, 270, 100, 330, 120] },
    { text: 'Main Distribution Panel', boundingBox: [50, 140, 300, 160, 50, 140, 300, 160] },
    { text: '480V', boundingBox: [310, 140, 370, 160, 310, 140, 370, 160] },
    { text: '3PH', boundingBox: [380, 140, 420, 160, 380, 140, 420, 160] },
    { text: 'Transformer', boundingBox: [50, 180, 180, 200, 50, 180, 180, 200] },
    { text: 'T-200', boundingBox: [190, 180, 250, 200, 190, 180, 250, 200] },
    { text: 'Panel Board PB-3', boundingBox: [50, 100, 250, 120, 50, 100, 250, 120] },
    { text: 'Conduit 2 inch EMT', boundingBox: [50, 140, 280, 160, 50, 140, 280, 160] },
    { text: 'Ground Bus Bar', boundingBox: [50, 180, 220, 200, 50, 180, 220, 200] },
    { text: 'Neutral Bus Bar', boundingBox: [230, 180, 400, 200, 230, 180, 400, 200] },
    { text: 'Conduit Elbow 2 inch', boundingBox: [50, 220, 250, 240, 50, 220, 250, 240] },
    { text: 'Reducer 4 inch to 2 inch', boundingBox: [50, 260, 290, 280, 50, 260, 290, 280] },
    { text: 'Bell Reducer BR-1', boundingBox: [300, 260, 460, 280, 300, 260, 460, 280] },
  ],
  // DWG-003 — plumbing
  [
    { text: 'PLUMBING', boundingBox: [80, 50, 200, 70, 80, 50, 200, 70] },
    { text: 'RISER DIAGRAM', boundingBox: [210, 50, 380, 70, 210, 50, 380, 70] },
    { text: '4 inch Copper Pipe', boundingBox: [80, 90, 280, 110, 80, 90, 280, 110] },
    { text: '2 inch PVC Drain', boundingBox: [80, 130, 270, 150, 80, 130, 270, 150] },
    { text: 'Panel Access Door', boundingBox: [80, 170, 280, 190, 80, 170, 280, 190] },
    { text: 'Water Heater WH-1', boundingBox: [80, 210, 290, 230, 80, 210, 290, 230] },
    { text: 'Valve V-301', boundingBox: [80, 250, 210, 270, 80, 250, 210, 270] },
    { text: 'Backflow Preventer', boundingBox: [80, 290, 270, 310, 80, 290, 270, 310] },
    { text: 'BFP-1', boundingBox: [280, 290, 340, 310, 280, 290, 340, 310] },
    { text: 'PRV 50 PSI', boundingBox: [80, 330, 220, 350, 80, 330, 220, 350] },
    { text: 'Balancing Damper BD-2', boundingBox: [80, 370, 280, 390, 80, 370, 280, 390] },
    { text: 'Elbow 4 inch Copper', boundingBox: [80, 410, 270, 430, 80, 410, 270, 430] },
    { text: 'Elbow 2 inch PVC', boundingBox: [280, 410, 440, 430, 280, 410, 440, 430] },
    { text: 'Reducer 4 to 3 inch', boundingBox: [80, 450, 260, 470, 80, 450, 260, 470] },
    { text: 'Reducer 2 to 1.5 inch', boundingBox: [270, 450, 460, 470, 270, 450, 460, 470] },
    { text: 'Pipe Reducer PR-5', boundingBox: [80, 490, 260, 510, 80, 490, 260, 510] },
  ],
  // DWG-004 — fire protection
  [
    { text: 'FIRE PROTECTION PLAN', boundingBox: [120, 80, 380, 100, 120, 80, 380, 100] },
    { text: 'Sprinkler Head SH-12', boundingBox: [120, 120, 350, 140, 120, 120, 350, 140] },
    { text: 'Panel FP-4', boundingBox: [120, 160, 260, 180, 120, 160, 260, 180] },
    { text: 'Alarm Valve AV-1', boundingBox: [120, 200, 310, 220, 120, 200, 310, 220] },
    { text: 'Fire Pump FP-100', boundingBox: [120, 240, 310, 260, 120, 240, 310, 260] },
    { text: 'Standpipe SP-2', boundingBox: [120, 280, 290, 300, 120, 280, 290, 300] },
    { text: 'Siamese Connection SC-1', boundingBox: [120, 320, 370, 340, 120, 320, 370, 340] },
    { text: 'PIV Post Indicator Valve', boundingBox: [120, 360, 390, 380, 120, 360, 390, 380] },
    { text: 'Reducer 6 to 4 inch', boundingBox: [120, 400, 310, 420, 120, 400, 310, 420] },
    { text: 'Grooved Reducer GR-2', boundingBox: [320, 400, 510, 420, 320, 400, 510, 420] },
  ],
];

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:    GET /text-lines/bounding-boxes?fileKey={fileKey}&query={query}  → FileTextSearchResult[]
 *  - All drawings:   GET /text-lines/bounding-boxes?estimateId={id}&query={query}      → FileBoundingBoxResult[]
 *  - Count:          GET /text-lines/count?estimateId={id}&query={query}       → FileCountResult[]
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingTextSearchService {
  constructor(
    @Inject(PATTERN_BASE_URI) private readonly patternBaseUri: string,
    private readonly httpClient: HttpClient
  ) {}

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  searchDrawing(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    return this.searchDrawingFromApi(fileKey, query);
  }

  /**
   * @param estimateId     Estimate to search within.
   * @param query          Text to search for.
   * @param mockDrawingIds Real drawing IDs used by the mock to produce realistic results.
   *                       Not required by the real endpoint — will be removed with the TODO below.
   */
  countAllDrawings(estimateId: string, query: string, mockDrawingIds: string[] = []): Observable<FileCountResult[]> {
    // TODO [HON-38327]: Replace with the real HTTP call once the endpoint is live in trimble.pattern.
    // return this.countAllDrawingsFromApi(estimateId, query);
    return this.countAllDrawingsMock(estimateId, query, mockDrawingIds);
  }

  /**
   * @param estimateId     Estimate to search within.
   * @param query          Text to search for.
   * @param mockDrawingIds Real drawing IDs used by the mock to produce realistic results.
   *                       Not required by the real endpoint — will be removed with the TODO below.
   */
  searchAllDrawings(estimateId: string, query: string, mockDrawingIds: string[] = []): Observable<FileBoundingBoxResult[]> {
    // TODO [HON-38327]: Replace with the real HTTP call once the endpoint is live in trimble.pattern.
    // return this.searchAllDrawingsFromApi(estimateId, query);
    return this.searchAllDrawingsMock(estimateId, query, mockDrawingIds);
  }

  // ---------------------------------------------------------------------------
  // TODO [HON-38327]: Remove mock methods once all endpoints are live.
  // ---------------------------------------------------------------------------

  private countAllDrawingsMock(
    _estimateId: string,
    query: string,
    drawingIds: string[]
  ): Observable<FileCountResult[]> {
    const lowerQuery = query.toLowerCase();
    const counts: FileCountResult[] = drawingIds
      .map((drawingId, i) => {
        const mockDrawingLines = MOCK_OCR_DRAWING_DATA[i % MOCK_OCR_DRAWING_DATA.length];
        const count = mockDrawingLines.filter((line) => line.text.toLowerCase().includes(lowerQuery)).length;
        return { drawingId, count };
      })
      .filter((r) => r.count > 0);
    return of(counts);
  }

  private searchAllDrawingsMock(
    _estimateId: string,
    query: string,
    drawingIds: string[]
  ): Observable<FileBoundingBoxResult[]> {
    const lowerQuery = query.toLowerCase();
    const results: FileBoundingBoxResult[] = drawingIds.flatMap((drawingId, i) => {
      const mockDrawingLines = MOCK_OCR_DRAWING_DATA[i % MOCK_OCR_DRAWING_DATA.length];
      return mockDrawingLines
        .filter((line) => line.text.toLowerCase().includes(lowerQuery))
        .map((line) => ({ drawingId, boundingBox: line.boundingBox }));
    });
    return of(results);
  }

  // ---------------------------------------------------------------------------
  // Real HTTP methods (kept for reference; swap in when endpoints are live)
  // ---------------------------------------------------------------------------

  private searchDrawingFromApi(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<FileTextSearchResult[]>(`${this.patternBaseUri}/text-lines/bounding-boxes`, { params });
  }

  /* istanbul ignore next */
  private countAllDrawingsFromApi(estimateId: string, query: string): Observable<FileCountResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<FileCountResult[]>(`${this.patternBaseUri}/text-lines/count`, { params });
  }

  /* istanbul ignore next */
  private searchAllDrawingsFromApi(estimateId: string, query: string): Observable<FileBoundingBoxResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<FileBoundingBoxResult[]>(`${this.patternBaseUri}/text-lines/bboxes`, { params });
  }
}

