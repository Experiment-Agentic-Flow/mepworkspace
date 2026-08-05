import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  CreateLayerTemplateRequest,
  PatchLayerTemplateRequest,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { AnnotationLayersTemplatesService } from './annotation-layers-templates.service';

describe('AnnotationLayersTemplatesService', () => {
  const annotationsBaseUri = 'http://annotations.service/annotationservice';
  let service: AnnotationLayersTemplatesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri },
      ],
    });
    service = TestBed.inject(AnnotationLayersTemplatesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  describe('getLayersTemplates', () => {
    it('should GET layers templates', () => {
      service.getLayersTemplates().subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layerstemplates`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getLayersForLayerTemplate', () => {
    it('should GET layers by layer template id', () => {
      service.getLayersForLayerTemplate('template-1').subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layerstemplates/template-1`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('create', () => {
    it('should POST a create layer template request', () => {
      const body: CreateLayerTemplateRequest = {
        name: 'New Layer',
        industries: ['industry-1'],
        description: 'desc',
        layers: [{ name: 'Layer 1' }, { name: 'Layer 2', styleId: 'style-1' }],
      };
      service.create(body).subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layerstemplates`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(body);
    });
  });

  describe('patch', () => {
    it('should PATCH a layer template', () => {
      const body: PatchLayerTemplateRequest = {
        name: 'Updated',
        description: 'Updated description',
        industries: ['industry-1', 'industry-2'],
        layers: [
          { name: 'Layer 1 Created', styleId: 'style-1' },
          { id: 'layer-1', name: 'Layer 1 Updated' },
        ],
      };
      service.patch('layer-template-id', body).subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layerstemplates/layer-template-id`);
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual(body);
    });
  });

  describe('delete', () => {
    it('should DELETE a layer with estimateId query param', () => {
      service.delete('layer-template-1').subscribe();

      const req = httpMock.expectOne(`${annotationsBaseUri}/layerstemplates/layer-template-1`);
      expect(req.request.method).toEqual('DELETE');
    });
  });
});
