import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorService } from './takeoff-orchestrator.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('TakeoffOrchestratorService', () => {
  beforeEach(() => {
    const configStub = {};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TakeoffOrchestratorService, { provide: TakeoffOrchestratorConfig, useFactory: () => configStub }],
    });
  });

  it('should be created', () => {
    const service: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
    expect(service).toBeTruthy();
  });

  it('should createLineItemsAnotations to save the EstimateLineItem with annotations', () => {
    const lineItems: EstimateLineItem[] = [
      <EstimateLineItem>{
        id: '100',
        estimateId: '1888',
      },
      <EstimateLineItem>{
        id: '200',
        estimateId: '1888',
      },
    ];

    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    const config = TestBed.inject(TakeoffOrchestratorConfig);
    config.takeoffOrchestratorURI = 'http://takeoffOrchestrator.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

    subject.createLineItemsAnotations(lineItems, annotation).subscribe();

    const requestResult = httpTestingController.expectOne(config.takeoffOrchestratorURI);
    expect(requestResult.request.method).toEqual('POST');

    expect(requestResult.request.body.correlationId).toBeDefined();
    expect(requestResult.request.body.estimateLineItemViews).toEqual(lineItems);
    expect(requestResult.request.body.annotationDomain).toEqual(annotation);
  });

  describe('unlinkAnnotation', () => {
    it('should unlink the annotation', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
      };

      const config = TestBed.inject(TakeoffOrchestratorConfig);
      config.takeoffOrchestratorURI = 'http://takeoffOrchestrator.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.unlinkLineItemsAnnotation(item).subscribe();

      const requestResult = httpTestingController.expectOne(config.takeoffOrchestratorURI + '/unlink');
      expect(requestResult.request.method).toEqual('POST');

      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateLineItemId).toEqual(item.estimateLineItemId);
      expect(requestResult.request.body.annotationGroupId).toEqual(item.annotationGroupId);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
    });
  });

  describe('deleteTakeoff', () => {
    it('should delete the takeoff', () => {
      const item = {
        estimateLineItemIdList: ['estimateLineItemId1'],
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
      };

      const config = TestBed.inject(TakeoffOrchestratorConfig);
      config.takeoffOrchestratorURI = 'http://takeoffOrchestrator.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.deleteTakeoff(item).subscribe();

      const requestResult = httpTestingController.expectOne(config.takeoffOrchestratorURI + '/delete');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateLineItemIdList).toEqual(item.estimateLineItemIdList);
      expect(requestResult.request.body.annotationGroupId).toEqual(item.annotationGroupId);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
    });
  });

  describe('linkAnnotation', () => {
    it('should link the annotation', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
        count: 3,
        length: 0
      };

      const config = TestBed.inject(TakeoffOrchestratorConfig);
      config.takeoffOrchestratorURI = 'http://takeoffOrchestrator.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.linkLineItemsAnnotation(item).subscribe();

      const requestResult = httpTestingController.expectOne(config.takeoffOrchestratorURI + '/link');
      expect(requestResult.request.method).toEqual('POST');

      expect(requestResult.request.body.estimateLineItemId).toEqual(item.estimateLineItemId);
      expect(requestResult.request.body.annotationGroupId).toEqual(item.annotationGroupId);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
      expect(requestResult.request.body.count).toEqual(item.count);
      expect(requestResult.request.body.length).toEqual(item.length);
    });
  });
});
