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
});
