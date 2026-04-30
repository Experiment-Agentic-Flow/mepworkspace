import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ComparisonProductStatus,
  ComparisonResultsParams,
  GetComparisonResultsResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { ComparisonResultsService } from './comparison-results.service';

describe('ComparisonResultsService', () => {
  let service: ComparisonResultsService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  const mockResponse: GetComparisonResultsResponse = {
    fileId: 'file-123',
    summary: { totalProducts: 3, newProducts: 1, updatedProducts: 1, unchangedProducts: 1 },
    columns: ['Name', 'Price'],
    products: {
      items: [
        {
          status: ComparisonProductStatus.New,
          changesCount: 2,
          attributes: [{ name: 'Price', afterValue: '10', beforeValue: '8', changed: true }],
        },
      ],
      pageNumber: 1,
      pageSize: 20,
      itemCount: 1,
      totalItems: 1,
      totalPages: 1,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(ComparisonResultsService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getComparisonResults', () => {
    it('should GET /ComparisonResults with fileId, pageNumber, and pageSize when status is not provided', () => {
      const params: ComparisonResultsParams = { fileId: 'file-123', pageNumber: 1, pageSize: 20 };
      let result: GetComparisonResultsResponse | undefined;

      service.getComparisonResults(params).subscribe((res) => (result = res));

      const req = httpController.expectOne((r) => r.url === `${baseUri}/ComparisonResults`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('fileId')).toBe('file-123');
      expect(req.request.params.get('pageNumber')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('20');
      expect(req.request.params.has('status')).toBe(false);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });

    it('should include status param in GET /ComparisonResults when status is provided', () => {
      const params: ComparisonResultsParams = {
        fileId: 'file-123',
        pageNumber: 1,
        pageSize: 20,
        status: ComparisonProductStatus.Updated,
      };
      let result: GetComparisonResultsResponse | undefined;

      service.getComparisonResults(params).subscribe((res) => (result = res));

      const req = httpController.expectOne((r) => r.url === `${baseUri}/ComparisonResults`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('fileId')).toBe('file-123');
      expect(req.request.params.get('pageNumber')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('20');
      expect(req.request.params.get('status')).toBe(ComparisonProductStatus.Updated);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });

    it('should not include status param when status is null', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params = {
        fileId: 'file-456',
        pageNumber: 2,
        pageSize: 10,
        status: null as any,
      } as ComparisonResultsParams;

      service.getComparisonResults(params).subscribe();

      const req = httpController.expectOne((r) => r.url === `${baseUri}/ComparisonResults`);
      expect(req.request.params.has('status')).toBe(false);
      req.flush(mockResponse);
    });

    it('should propagate HTTP errors', () => {
      const params: ComparisonResultsParams = { fileId: 'file-err', pageNumber: 1, pageSize: 10 };
      let errorStatus: number | undefined;

      service.getComparisonResults(params).subscribe({
        next: () => fail('expected an error'),
        error: (err) => (errorStatus = err.status),
      });

      const req = httpController.expectOne((r) => r.url === `${baseUri}/ComparisonResults`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(errorStatus).toBe(500);
    });
  });

  describe('confirmComparison', () => {
    it('should POST fileId to /ComparisonResults/Confirm', () => {
      const fileId = 'file-123';
      let completed = false;

      service.confirmComparison(fileId).subscribe(() => (completed = true));

      const req = httpController.expectOne(`${baseUri}/ComparisonResults/Confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ fileId });
      req.flush(null);

      expect(completed).toBe(true);
    });

    it('should propagate HTTP errors when confirm fails', () => {
      const fileId = 'file-err';
      let errorStatus: number | undefined;

      service.confirmComparison(fileId).subscribe({
        next: () => fail('expected an error'),
        error: (err) => (errorStatus = err.status),
      });

      const req = httpController.expectOne(`${baseUri}/ComparisonResults/Confirm`);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });

      expect(errorStatus).toBe(400);
    });
  });
});
