import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
// import { TEXT_SEARCH_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { DrawingTextSearchService } from './drawing-text-search.service';

describe('DrawingTextSearchService', () => {
  let service: DrawingTextSearchService;
  let httpTestingController: HttpTestingController;

  const patternBaseUri = 'http://pattern.service/patternservice';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DrawingTextSearchService, { provide: PATTERN_BASE_URI, useValue: patternBaseUri }],
    });

    service = TestBed.inject(DrawingTextSearchService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('searchDrawing', () => {
    it('should call bounding-boxes endpoint with fileKey and query params', (done) => {
      const expectedResponse: FileTextSearchResult[] = [
        {
          fileKey: 'drawing-file-key',
          boundingBox: [0, 0, 10, 0, 10, 10, 0, 10],
        },
      ];

      service.searchDrawing('drawing-file-key', 'pipe').subscribe((result) => {
        expect(result).toEqual(expectedResponse);
        done();
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      expect(req.request.method).toBe('GET');
      req.flush(expectedResponse);
    });

    it('should return empty array when 200 response has empty body', (done) => {
      service.searchDrawing('drawing-file-key', 'nonexistent').subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=nonexistent`
      );
      req.flush([]);
    });

    it('should emit a TEXT_SCAN_NOT_SCANNED textScanStatus error when 404 response indicates the drawing has not been scanned', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.textScanStatus).toBe('TEXT_SCAN_NOT_SCANNED');
          expect(error.httpStatus).toBe(404);
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush(
        { title: 'No text lines exist for the specified files.', textScanStatus: 'TEXT_SCAN_NOT_SCANNED' },
        { status: 404, statusText: 'Not Found' }
      );
    });

    it('should emit a TEXT_SCAN_IN_PROGRESS textScanStatus error when 404 response indicates the scan is in progress', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.textScanStatus).toBe('TEXT_SCAN_IN_PROGRESS');
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush({ textScanStatus: 'TEXT_SCAN_IN_PROGRESS' }, { status: 404, statusText: 'Not Found' });
    });

    it('should emit a TEXT_SCAN_FAILED textScanStatus error when 404 response indicates the scan failed', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.textScanStatus).toBe('TEXT_SCAN_FAILED');
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush({ textScanStatus: 'TEXT_SCAN_FAILED' }, { status: 404, statusText: 'Not Found' });
    });

    it('should use the detail/title from the ProblemDetails body as the error message', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.message).toBe('Text scan never completed succesfully. See "textScanStatus".');
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush(
        {
          title: 'No text lines exist for the specified files.',
          detail: 'Text scan never completed succesfully. See "textScanStatus".',
          textScanStatus: 'TEXT_SCAN_NOT_SCANNED',
        },
        { status: 404, statusText: 'Not Found' }
      );
    });

    it('should emit an UNKNOWN textScanStatus error for validation errors (e.g. missing fileKey/query)', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.textScanStatus).toBe('UNKNOWN');
          expect(error.httpStatus).toBe(400);
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush({ title: 'FileKey should not be empty.' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should use a default message when the error body has no detail or title', (done) => {
      service.searchDrawing('drawing-file-key', 'pipe').subscribe({
        error: (error) => {
          expect(error.message).toBe('OCR search failed.');
          expect(error.httpStatus).toBe(401);
          done();
        },
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`
      );
      req.flush(null, { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('countAllDrawings', () => {
    it('should call counts endpoint with estimateId and query params', (done) => {
      const expectedResponse: FileCountResult[] = [{ fileKey: 'drawing-file-key', count: 3 }];

      service.countAllDrawings('estimate-id', 'duct').subscribe((result) => {
        expect(result).toEqual(expectedResponse);
        done();
      });

      const req = httpTestingController.expectOne(
        `${patternBaseUri}/text-lines/counts?estimateId=estimate-id&query=duct`
      );
      expect(req.request.method).toBe('GET');
      req.flush(expectedResponse);
    });
  });

  describe('triggerTextScanning', () => {
    it('should POST to scanning endpoint with correct body', (done) => {
      service.triggerTextScanning('estimate-id', 'path/to/drawing.png', 'path/to/drawing.pdf').subscribe(() => {
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/text-scan-jobs`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        EstimateId: 'estimate-id',
        Drawings: [
          {
            PngPath: 'path/to/drawing.png',
            PdfPath: 'path/to/drawing.pdf',
          },
        ],
      });
      req.flush(null, { status: 200, statusText: 'OK' });
    });

    it('should use empty string for pdfPath when null is provided', (done) => {
      service.triggerTextScanning('estimate-id', 'path/to/drawing.png', null).subscribe(() => {
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/text-scan-jobs`);
      expect(req.request.body.Drawings[0].PdfPath).toBe('');
      req.flush(null, { status: 200, statusText: 'OK' });
    });

    it('should succeed when 202 Accepted response is received', (done) => {
      service.triggerTextScanning('estimate-id', 'path/to/drawing.png').subscribe(() => {
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/text-scan-jobs`);
      req.flush(null, { status: 202, statusText: 'Accepted' });
    });

    it('should succeed when 409 Conflict response is received (already in progress)', (done) => {
      service.triggerTextScanning('estimate-id', 'path/to/drawing.png').subscribe(() => {
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/text-scan-jobs`);
      req.flush(null, { status: 409, statusText: 'Conflict' });
    });

    it('should throw error when other error responses are received', (done) => {
      service.triggerTextScanning('estimate-id', 'path/to/drawing.png').subscribe({
        error: (error) => {
          expect(error.status).toBe(500);
          done();
        },
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/text-scan-jobs`);
      req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
