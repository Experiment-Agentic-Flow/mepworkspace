import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TransformationService } from './transformation.service';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

describe('TransformationService', () => {
  let service: TransformationService;
  let httpMock: HttpTestingController;
  const baseUri = 'http://test-api.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TransformationService,
        { provide: CONTENT_BASE_URI, useValue: baseUri }
      ]
    });

    service = TestBed.inject(TransformationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('confirmTransformation', () => {
    it('should POST fileId to /TransformationErrors/Confirm', () => {
      const fileId = 'test-file-123';
      let completed = false;

      service.confirmTransformation(fileId).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne(`${baseUri}/TransformationErrors/Confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ fileId });

      req.flush(null);
      expect(completed).toBe(true);
    });

    it('should handle HTTP errors on confirm', () => {
      const fileId = 'error-file';
      const errorMessage = 'Confirmation failed';

      service.confirmTransformation(fileId).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${baseUri}/TransformationErrors/Confirm`);
      expect(req.request.method).toBe('POST');
      
      req.flush(errorMessage, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('downloadTransformationErrorReport', () => {
    it('should GET /TransformationErrors with fileId as query param', () => {
      const fileId = 'test-file-123';
      const mockBlob = new Blob(['test data'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

      service.downloadTransformationErrorReport(fileId).subscribe((response) => {
        expect(response.body).toEqual(mockBlob);
        expect(response.status).toBe(200);
      });

      const req = httpMock.expectOne(`${baseUri}/TransformationErrors?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');
      expect(req.request.params.get('fileId')).toBe(fileId);

      req.flush(mockBlob);
    });

    it('should return HttpResponse with headers', () => {
      const fileId = 'test-file-456';
      const mockBlob = new Blob(['test data'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const headers = { 'content-disposition': 'attachment; filename="errors.xlsx"' };

      service.downloadTransformationErrorReport(fileId).subscribe((response) => {
        expect(response.headers.get('content-disposition')).toBe('attachment; filename="errors.xlsx"');
      });

      const req = httpMock.expectOne(`${baseUri}/TransformationErrors?fileId=${fileId}`);
      req.flush(mockBlob, { headers });
    });

    it('should handle HTTP errors on download', () => {
      const fileId = 'error-file';

      service.downloadTransformationErrorReport(fileId).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${baseUri}/TransformationErrors?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');
      
      req.flush(new Blob(), { status: 404, statusText: 'Not Found' });
    });
  });
});
