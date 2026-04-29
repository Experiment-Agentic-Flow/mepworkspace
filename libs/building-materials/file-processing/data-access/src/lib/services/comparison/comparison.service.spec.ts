import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComparisonService } from './comparison.service';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

describe('ComparisonService', () => {
  let service: ComparisonService;
  let httpMock: HttpTestingController;
  const mockBaseUri = 'http://test-api.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ComparisonService,
        { provide: CONTENT_BASE_URI, useValue: mockBaseUri },
      ],
    });

    service = TestBed.inject(ComparisonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('confirmComparison', () => {
    it('should send POST request to confirm comparison with fileId', () => {
      const fileId = 'test-file-123';

      service.confirmComparison(fileId).subscribe();

      const req = httpMock.expectOne(`${mockBaseUri}/ComparisonResults/Confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ fileId });
      req.flush(null);
    });

    it('should complete without emitting a value on success', (done) => {
      const fileId = 'test-file-456';

      service.confirmComparison(fileId).subscribe({
        next: () => {
          // POST<void> emits no meaningful value — just assert completion
        },
        complete: done,
      });

      const req = httpMock.expectOne(`${mockBaseUri}/ComparisonResults/Confirm`);
      req.flush(null);
    });

    it('should error on non-504 HTTP errors', (done) => {
      const fileId = 'test-file-789';

      service.confirmComparison(fileId).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
          expect(error.statusText).toBe('Internal Server Error');
          done();
        },
      });

      const req = httpMock.expectOne(`${mockBaseUri}/ComparisonResults/Confirm`);
      req.flush('Comparison confirmation failed', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should error with 504 status when gateway times out', (done) => {
      const fileId = 'test-file-504';

      service.confirmComparison(fileId).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(504);
          expect(error.statusText).toBe('Gateway Timeout');
          done();
        },
      });

      const req = httpMock.expectOne(`${mockBaseUri}/ComparisonResults/Confirm`);
      req.flush('Gateway Timeout', { status: 504, statusText: 'Gateway Timeout' });
    });
  });
});
