import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MergePropertiesService } from './merge-properties.service';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('MergePropertiesService', () => {
  let service: MergePropertiesService;
  let httpMock: HttpTestingController;

  const baseUri = 'https://api.test.com/quantity-takeoff';

  const mockMergedProperty: MergePropertiesDetail = {
    id: 'mp-001',
    jobId: 'job-123',
    name: 'Combined Length',
    isActive: true,
    dataType: 'Length',
    activatedDate: '2026-01-15T00:00:00.000Z',
    sources: [
      {
        id: 'src-1',
        modelId: 'model-1',
        propertySetName: 'Dimensions',
        propName: 'Length',
        sourceType: MergePropertiesSourceType.Model3D,
        order: 0,
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MergePropertiesService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: baseUri },
      ],
    });

    service = TestBed.inject(MergePropertiesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('loadMergedProperties', () => {
    it('should send a GET request with jobId query parameter and return merged properties', (done) => {
      // Arrange
      const expectedProperties: MergePropertiesDetail[] = [mockMergedProperty];

      // Act
      service.loadMergedProperties('job-123').subscribe((result) => {
        // Assert
        expect(result).toEqual(expectedProperties);
        done();
      });

      const req = httpMock.expectOne(`${baseUri}/mergedProperties?jobId=job-123`);
      expect(req.request.method).toBe('GET');
      req.flush(expectedProperties);
    });

    it('should propagate HTTP errors', (done) => {
      // Act
      service.loadMergedProperties('job-123').subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err.status).toBe(500);
          done();
        },
      });

      const req = httpMock.expectOne(`${baseUri}/mergedProperties?jobId=job-123`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('saveMergedProperty', () => {
    it('should send a POST request with the merged property as body and return the saved result', (done) => {
      // Arrange
      const savedProperty: MergePropertiesDetail = { ...mockMergedProperty, id: 'mp-saved' };

      // Act
      service.saveMergedProperty(mockMergedProperty).subscribe((result) => {
        // Assert
        expect(result).toEqual(savedProperty);
        done();
      });

      const req = httpMock.expectOne(`${baseUri}/mergedProperties`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockMergedProperty);
      req.flush(savedProperty);
    });

    it('should propagate HTTP errors', (done) => {
      // Act
      service.saveMergedProperty(mockMergedProperty).subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err.status).toBe(400);
          done();
        },
      });

      const req = httpMock.expectOne(`${baseUri}/mergedProperties`);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
    });
  });
});
