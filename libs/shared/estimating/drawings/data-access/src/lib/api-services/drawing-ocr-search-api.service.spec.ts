import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OcrDrawingBboxResult, OcrDrawingCountResult, OcrTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { DrawingOcrSearchApiService } from './drawing-ocr-search-api.service';

describe('DrawingOcrSearchApiService', () => {
  const drawingsBaseUri = 'http://drawings.service/drawingsservice';
  const fileKey = 'drawings/project-1/floor-plan.png';
  let subject: DrawingOcrSearchApiService;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingOcrSearchApiService,
        { provide: DRAWINGS_BASE_URI, useValue: drawingsBaseUri },
      ],
    });

    subject = TestBed.inject(DrawingOcrSearchApiService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('searchDrawingOcr', () => {
    it('should return matching results when the query matches mock text lines', () => {
      // Arrange
      const query = 'panel';
      let results: OcrTextSearchResult[] | undefined;

      // Act
      subject.searchDrawingOcr(fileKey, query).subscribe((r) => (results = r));

      // Assert — Panel TL-1, PANEL (DWG-001), Panel HP-1A, PANEL (DWG-002),
      //           Main Distribution Panel, Panel Board PB-3, Panel Access Door, Panel FP-4
      expect(results).toBeDefined();
      expect(results!.length).toBe(8);
    });

    it('should match in a case-insensitive manner', () => {
      // Arrange
      let upperResults: OcrTextSearchResult[] | undefined;
      let lowerResults: OcrTextSearchResult[] | undefined;

      // Act
      subject.searchDrawingOcr(fileKey, 'PANEL').subscribe((r) => (upperResults = r));
      subject.searchDrawingOcr(fileKey, 'panel').subscribe((r) => (lowerResults = r));

      // Assert
      expect(upperResults!.length).toBe(lowerResults!.length);
    });

    it('should include the provided fileKey in every result', () => {
      // Arrange
      let results: OcrTextSearchResult[] | undefined;

      // Act
      subject.searchDrawingOcr(fileKey, 'duct').subscribe((r) => (results = r));

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => expect(r.fileKey).toBe(fileKey));
    });

    it('should return an empty array when no mock text line matches the query', () => {
      // Arrange
      let results: OcrTextSearchResult[] | undefined;

      // Act
      subject.searchDrawingOcr(fileKey, 'zzz-no-match').subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });

    it('should return results with a valid bbox tuple for every match', () => {
      // Arrange
      let results: OcrTextSearchResult[] | undefined;

      // Act
      subject.searchDrawingOcr(fileKey, 'hvac').subscribe((r) => (results = r));

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => {
        expect(r.bbox).toHaveLength(4);
        r.bbox.forEach((v) => expect(typeof v).toBe('number'));
      });
    });
  });

  describe('countAllDrawingsOcr', () => {
    const estimateId = 'estimate-001';
    const drawingIds = ['drawing-a', 'drawing-b', 'drawing-c'];

    it('should return only drawings that have at least one match', () => {
      // Arrange
      let results: OcrDrawingCountResult[] | undefined;

      // Act
      subject.countAllDrawingsOcr(estimateId, 'panel', drawingIds).subscribe((r) => (results = r));

      // Assert — all 3 mock drawings cycle through DWG-001/002/003 which each contain "panel" matches
      expect(results).toBeDefined();
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => expect(r.count).toBeGreaterThan(0));
    });

    it('should return an entry for each drawing ID that has matches', () => {
      // Arrange
      let results: OcrDrawingCountResult[] | undefined;

      // Act
      subject.countAllDrawingsOcr(estimateId, 'hvac', drawingIds).subscribe((r) => (results = r));

      // Assert — only DWG-001 (index 0 → drawing-a) has 'HVAC'
      expect(results!.length).toBe(1);
      expect(results![0].drawingId).toBe('drawing-a');
    });

    it('should return an empty array when no drawing has a match', () => {
      // Arrange
      let results: OcrDrawingCountResult[] | undefined;

      // Act
      subject.countAllDrawingsOcr(estimateId, 'zzz-no-match', drawingIds).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });

    it('should return an empty array when no drawing IDs are provided', () => {
      // Arrange
      let results: OcrDrawingCountResult[] | undefined;

      // Act
      subject.countAllDrawingsOcr(estimateId, 'panel', []).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });
  });

  describe('searchAllDrawingsOcr', () => {
    const estimateId = 'estimate-001';
    const drawingIds = ['drawing-a', 'drawing-b'];

    it('should return bbox results with the correct drawingId for each match', () => {
      // Arrange
      let results: OcrDrawingBboxResult[] | undefined;

      // Act
      subject.searchAllDrawingsOcr(estimateId, 'hvac', drawingIds).subscribe((r) => (results = r));

      // Assert — only drawing-a (DWG-001) has 'HVAC'
      expect(results!.length).toBe(1);
      expect(results![0].drawingId).toBe('drawing-a');
    });

    it('should return results with a valid bbox tuple for every match', () => {
      // Arrange
      let results: OcrDrawingBboxResult[] | undefined;

      // Act
      subject.searchAllDrawingsOcr(estimateId, 'panel', drawingIds).subscribe((r) => (results = r));

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => {
        expect(r.bbox).toHaveLength(4);
        r.bbox.forEach((v) => expect(typeof v).toBe('number'));
      });
    });

    it('should return an empty array when no drawing IDs are provided', () => {
      // Arrange
      let results: OcrDrawingBboxResult[] | undefined;

      // Act
      subject.searchAllDrawingsOcr(estimateId, 'panel', []).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });
  });
});
