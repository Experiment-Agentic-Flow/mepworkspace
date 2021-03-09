import { saveAnnotationGroup } from './../+state/annotations.actions';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {AnnotationGroup} from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationsService } from './annotations.service';
import { LogsFacade } from '@hcworkspace/logger';

describe('AnnotationsService', () => {
  const config: AnnotationsConfig = <any>{};
  const logsFacadeStub = {};

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AnnotationsService,
        { provide: AnnotationsConfig, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacadeStub }
      ],
    })
  );

  it('should be created', () => {
    const service: AnnotationsService = TestBed.inject(AnnotationsService);
    expect(service).toBeTruthy();
  });

  describe('getAnnotationsTemplate', () => {
    it('should return the annotations template when successfully fetched from API endpoint', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      config.annotationsURI = 'http://annotations.service/annotationservice';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const results = [];
      subject.getAnnotationsTemplate().subscribe(result => results.push(result));
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should save an annotationGroup', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      const uri = 'http://annotations.service/annotationservice';
      config.annotationsURI = uri;

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.saveAnnotationGroup(null).subscribe();

      const request = httpTestingController.expectOne(uri + '/annotations');
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should return the annotations for a drawing when successfully fetched from API endpoint', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      const uri = 'http://annotations.service/annotationservice';
      config.annotationsURI = uri;

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.loadAnnotationsForDrawing(null).subscribe();

      const req = httpTestingController.expectOne(uri + '/annotations/drawing/null');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should call the save annotation service endpoint', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      config.annotationsURI = 'http://annotations.service/annotationservice';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const results = [];
      subject.saveAnnotationGroup(<AnnotationGroup>{ }).subscribe(result => results.push(result));
      const testRequest = httpTestingController.expectOne(`${config.annotationsURI}/annotations`);
      testRequest.flush({});

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.annotationsURI}/annotations`);
    });
  });

  describe('updateAnnotationsOnScaleChange', () => {
    it('should call the updateAnnotationsOnScaleChange service endpoint', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      config.annotationsURI = 'http://annotations.service/annotations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const results = [];
      const selectedScale = { id: 'test-scale'};

      subject.updateAnnotationsOnScaleChange(selectedScale, 'drawing-id').subscribe(result => results.push(result));
      const testRequest = httpTestingController.expectOne(`${config.annotationsURI}/annotations/change-scale/drawing-id`);
      testRequest.flush({});

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.annotationsURI}/annotations/change-scale/drawing-id`);
      expect(testRequest.request.body).toEqual({selectedScale: selectedScale});
    });
  });


});
