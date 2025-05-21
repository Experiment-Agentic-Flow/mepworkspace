import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FittingIssuesService } from './fitting-issues.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { REPORT_ISSUES_EMPTY_STATE } from '@hcworkspace/vendorweb3d/shared/model';

describe('FittingIssuesService', () => {
  let service: FittingIssuesService;
  let httpTestingController: HttpTestingController;

  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FittingIssuesService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });

    service = TestBed.inject(FittingIssuesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('reportFittingIssue', () => {
    it('should POST formData', () => {
      const mockFormData = new FormData();
      const mockResponse = new FormData();

      service.reportFittingIssue(mockFormData).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${baseUri}/issueReports`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body instanceof FormData).toBe(true);

      req.flush(mockResponse);
    });

    it('should handle errors', () => {
      const mockFormData = new FormData();

      service.reportFittingIssue(mockFormData).subscribe({
        next: () => fail('Expected an error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/issueReports`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getIssueReports', () => {
    it('should GET report issues', () => {
      const mockResponse = REPORT_ISSUES_EMPTY_STATE.items;
      service.getIssueReports().subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${baseUri}/issueReports`);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);
    });

    it('should handle errors', () => {
      const mockFormData = new FormData();

      service.getIssueReports().subscribe({
        next: () => fail('Expected an error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/issueReports`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
