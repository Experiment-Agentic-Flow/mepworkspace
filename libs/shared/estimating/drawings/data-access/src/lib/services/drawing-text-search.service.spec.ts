import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileBoundingBoxResult, FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { DrawingTextSearchService } from './drawing-text-search.service';

describe('DrawingTextSearchService', () => {
  const drawingsBaseUri = 'http://pattern.service/autocount';
  const fileKey = 'drawings/project-1/floor-plan.png';
  let subject: DrawingTextSearchService;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingTextSearchService,
        { provide: PATTERN_BASE_URI, useValue: drawingsBaseUri },
      ],
    });

    subject = TestBed.inject(DrawingTextSearchService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('searchDrawing', () => {
    let httpTesting: HttpTestingController;

    beforeEach(() => {
      httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpTesting.verify();
    });

    it('should send a GET request to /text-lines/bounding-boxes with fileKey and query params', () => {
      // Arrange & Act
      subject.searchDrawing(fileKey, 'panel').subscribe();

      // Assert
      const req = httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/bounding-boxes`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('fileKey')).toBe(fileKey);
      expect(req.request.params.get('query')).toBe('panel');
      req.flush([]);
    });

    it('should return results from the HTTP response', () => {
      // Arrange
      const mockResponse: FileTextSearchResult[] = [
        { fileKey, boundingBox: [10, 12, 110, 32, 10, 12, 110, 32] },
        { fileKey, boundingBox: [100, 800, 160, 830, 100, 800, 160, 830] },
      ];
      let results: FileTextSearchResult[] | undefined;

      // Act
      subject.searchDrawing(fileKey, 'hvac').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/bounding-boxes`).flush(mockResponse);

      // Assert
      expect(results).toEqual(mockResponse);
    });

    it('should include the provided fileKey in every result', () => {
      // Arrange
      const mockResponse: FileTextSearchResult[] = [
        { fileKey, boundingBox: [100, 1400, 280, 1430, 100, 1400, 280, 1430] },
        { fileKey, boundingBox: [100, 1800, 280, 1830, 100, 1800, 280, 1830] },
      ];
      let results: FileTextSearchResult[] | undefined;

      // Act
      subject.searchDrawing(fileKey, 'duct').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/bounding-boxes`).flush(mockResponse);

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => expect(r.fileKey).toBe(fileKey));
    });

    it('should return an empty array when the HTTP response is empty', () => {
      // Arrange
      let results: FileTextSearchResult[] | undefined;

      // Act
      subject.searchDrawing(fileKey, 'zzz-no-match').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/bounding-boxes`).flush([]);

      // Assert
      expect(results).toEqual([]);
    });

    it('should return results with a valid boundingBox tuple for every match', () => {
      // Arrange
      const mockResponse: FileTextSearchResult[] = [
        { fileKey, boundingBox: [100, 800, 160, 830, 100, 800, 160, 830] },
        { fileKey, boundingBox: [400, 800, 530, 830, 400, 800, 530, 830] },
      ];
      let results: FileTextSearchResult[] | undefined;

      // Act
      subject.searchDrawing(fileKey, 'hvac').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/bounding-boxes`).flush(mockResponse);

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => {
        expect(r.boundingBox).toHaveLength(8);
        r.boundingBox.forEach((v) => expect(typeof v).toBe('number'));
      });
    });
  });

  describe('countAllDrawings', () => {
    const estimateId = 'estimate-001';
    const drawingIds = ['drawing-a', 'drawing-b', 'drawing-c'];

    it('should return only drawings that have at least one match', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel', drawingIds).subscribe((r) => (results = r));

      // Assert — all 3 mock drawings cycle through DWG-001/002/003 which each contain "panel" matches
      expect(results).toBeDefined();
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => expect(r.count).toBeGreaterThan(0));
    });

    it('should return an entry for each drawing ID that has matches', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'hvac', drawingIds).subscribe((r) => (results = r));

      // Assert — only DWG-001 (index 0 → drawing-a) has 'HVAC'
      expect(results!.length).toBe(1);
      expect(results![0].drawingId).toBe('drawing-a');
    });

    it('should return an empty array when no drawing has a match', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'zzz-no-match', drawingIds).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });

    it('should return an empty array when no drawing IDs are provided', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel', []).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });

    it('should default to empty drawing IDs when third argument is omitted', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel').subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });
  });

  describe('searchAllDrawings', () => {
    const estimateId = 'estimate-001';
    const drawingIds = ['drawing-a', 'drawing-b'];

    it('should return boundingBox results with the correct drawingId for each match', () => {
      // Arrange
      let results: FileBoundingBoxResult[] | undefined;

      // Act
      subject.searchAllDrawings(estimateId, 'hvac', drawingIds).subscribe((r) => (results = r));

      // Assert — only drawing-a (DWG-001) has 'HVAC'
      expect(results!.length).toBe(1);
      expect(results![0].drawingId).toBe('drawing-a');
    });

    it('should return results with a valid boundingBox tuple for every match', () => {
      // Arrange
      let results: FileBoundingBoxResult[] | undefined;

      // Act
      subject.searchAllDrawings(estimateId, 'panel', drawingIds).subscribe((r) => (results = r));

      // Assert
      expect(results!.length).toBeGreaterThan(0);
      results!.forEach((r) => {
        expect(r.boundingBox).toHaveLength(8);
        r.boundingBox.forEach((v) => expect(typeof v).toBe('number'));
      });
    });

    it('should return an empty array when no drawing IDs are provided', () => {
      // Arrange
      let results: FileBoundingBoxResult[] | undefined;

      // Act
      subject.searchAllDrawings(estimateId, 'panel', []).subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });

    it('should default to empty drawing IDs when third argument is omitted', () => {
      // Arrange
      let results: FileBoundingBoxResult[] | undefined;

      // Act
      subject.searchAllDrawings(estimateId, 'panel').subscribe((r) => (results = r));

      // Assert
      expect(results).toEqual([]);
    });
  });
});
