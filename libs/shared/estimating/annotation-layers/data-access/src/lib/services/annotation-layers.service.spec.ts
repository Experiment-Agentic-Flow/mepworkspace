import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { AnnotationLayersService } from './annotation-layers.service';

describe('AnnotationLayersService', () => {
  const annotationsBaseUri = 'http://annotations.service/annotationservice';
  let service: AnnotationLayersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri }],
    });
    service = TestBed.inject(AnnotationLayersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  describe('getByEstimate', () => {
    it('should GET layers by estimateId', () => {
      service.getByEstimateId('est-123').subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layers?estimateId=est-123`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('create', () => {
    it('should POST a create layer request', () => {
      const body = { name: 'New Layer', estimateId: 'est-123', styleId: 'style-1' };
      service.create(body).subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layers`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(body);
    });
  });

  describe('patch', () => {
    it('should PATCH a layer with estimateId query param', () => {
      const body = { name: 'Updated', styleId: 'new-style' };
      service.patch('layer-1', 'est-123', body).subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layers/layer-1?estimateId=est-123`);
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual(body);
    });
  });

  describe('delete', () => {
    it('should DELETE a layer with estimateId query param', () => {
      service.delete('layer-1', 'est-123').subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layers/layer-1?estimateId=est-123`);
      expect(req.request.method).toEqual('DELETE');
    });
  });
});
