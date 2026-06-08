import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { DrawingTextSearchService } from './drawing-text-search.service';

describe('DrawingTextSearchService', () => {
  const drawingsBaseUri = 'http://pattern.service/autocount';
  const fileKey = 'drawings/project-1/floor-plan.png';
  let subject: DrawingTextSearchService;
  let httpTesting: HttpTestingController;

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
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('searchDrawing', () => {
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

    it('should send a GET request to /text-lines/count with estimateId and query params', () => {
      // Arrange & Act
      subject.countAllDrawings(estimateId, 'panel').subscribe();

      // Assert
      const req = httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/count`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('estimateId')).toBe(estimateId);
      expect(req.request.params.get('query')).toBe('panel');
      req.flush([]);
    });

    it('should return results from the HTTP response', () => {
      // Arrange
      const mockResponse: FileCountResult[] = [
        { fileKey: 'path/to/drawing-a.png', count: 3 },
        { fileKey: 'path/to/drawing-b.png', count: 1 },
      ];
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/count`).flush(mockResponse);

      // Assert
      expect(results).toEqual(mockResponse);
    });

    it('should return an empty array when the HTTP response is empty', () => {
      // Arrange
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'zzz-no-match').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/count`).flush([]);

      // Assert
      expect(results).toEqual([]);
    });

    it('should return results with a positive count for every entry', () => {
      // Arrange
      const mockResponse: FileCountResult[] = [
        { drawingId: 'drawing-a', count: 2 },
        { drawingId: 'drawing-b', count: 5 },
      ];
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/count`).flush(mockResponse);

      // Assert
      results!.forEach((r) => expect(r.count).toBeGreaterThan(0));
    });

    it('should return results with a fileKey for every entry', () => {
      // Arrange
      const mockResponse: FileCountResult[] = [
        { fileKey: 'path/to/drawing-a.png', count: 2 },
      ];
      let results: FileCountResult[] | undefined;

      // Act
      subject.countAllDrawings(estimateId, 'panel').subscribe((r) => (results = r));
      httpTesting.expectOne((r) => r.url === `${drawingsBaseUri}/text-lines/count`).flush(mockResponse);

      // Assert
      results!.forEach((r) => expect(typeof r.fileKey).toBe('string'));
    });
  });
});
