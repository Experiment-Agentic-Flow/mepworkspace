import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { MeasurementService } from './measurement.service';

describe('MeasurementService', () => {
  const annotationsBaseUri = 'http://annotations.service/annotationservice';

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri }],
    })
  );

  describe('getMeasurementsByEstimateId', () => {
    it('should fetch measurements by estimate id', () => {
      const http = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(MeasurementService);

      subject.getMeasurementsByEstimateId('test-estimate-id').subscribe();

      const req = http.expectOne(`${annotationsBaseUri}/measurements/estimate/test-estimate-id`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('patchMeasurementById', () => {
    it('should patch measurement', () => {
      const http = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(MeasurementService);

      subject
        .patchMeasurementById('test-measurement-id', {
          layerId: 'test-layer-id',
        })
        .subscribe();

      const req = http.expectOne(`${annotationsBaseUri}/measurements/test-measurement-id`);
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual({ layerId: 'test-layer-id' });
    });
  });
});
