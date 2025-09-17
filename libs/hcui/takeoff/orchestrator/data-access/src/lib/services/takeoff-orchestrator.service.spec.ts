import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EditTypicalRequest, UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TAKEOFF_ORCHESTRATOR_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { TakeoffOrchestratorService } from './takeoff-orchestrator.service';

describe('TakeoffOrchestratorService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TakeoffOrchestratorService,
        { provide: TAKEOFF_ORCHESTRATOR_URI_BASE, useFactory: () => 'http://takeoffOrchestrator.service' },
      ],
    });
  });

  it('should be created', () => {
    const service: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
    expect(service).toBeTruthy();
  });

  describe('createComponentLineItemsAnnotations', () => {
    it('should createComponentLineItemsAnnotations to save the EstimateLineItems with annotations', () => {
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
      const annotationGroups: AnnotationGroup[] = [
        {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup,
      ];

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.createComponentLineItemsAnnotations(lineItems, annotationGroups, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/component-line-items');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.componentViews).toEqual(lineItems);
      expect(requestResult.request.body.annotationGroups).toEqual(annotationGroups);
    });
  });

  describe('createAssemblyLineItemsAnnotation', () => {
    it('should createAssemblyLineItemsAnnotation to save the EstimateLineItem with annotation', () => {
      const lineItem = {
        id: '100',
        estimateId: '1888',
      } as EstimateLineItem;

      const annotations: AnnotationGroup[] = [
        {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup,
      ];

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.createAssemblyLineItemAnnotations(lineItem, annotations, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/assembly-line-item');
      expect(requestResult.request.method).toEqual('POST');

      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.assemblyLineItemView).toEqual(lineItem);
      expect(requestResult.request.body.annotationGroups).toEqual(annotations);
    });
  });

  describe('unlinkAnnotation', () => {
    it('should unlink the annotation', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        estimateId: 'estId1',
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.unlinkLineItemAnnotation(item, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/unlink');
      expect(requestResult.request.method).toEqual('POST');

      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateLineItemId).toEqual(item.estimateLineItemId);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
    });
  });

  describe('deleteTakeoff', () => {
    it('should delete the takeoff', () => {
      const item = {
        estimateLineItemIdList: ['estimateLineItemId1'],
        annotationGroupIdList: ['annotationGroupId1'],
        estimateId: 'estId1',
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.deleteTakeoff(item, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/delete');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateLineItemIdList).toEqual(item.estimateLineItemIdList);
      expect(requestResult.request.body.annotationGroupIdList).toEqual(item.annotationGroupIdList);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
    });
  });

  describe('linkLineItemAnnotation', () => {
    it('should link the line item and annotation', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
        count: 3,
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'drawing-1',
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.linkLineItemAnnotation(item, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/link');
      expect(requestResult.request.method).toEqual('POST');

      expect(requestResult.request.body.estimateLineItemId).toEqual(item.estimateLineItemId);
      expect(requestResult.request.body.annotationGroupId).toEqual(item.annotationGroupId);
      expect(requestResult.request.body.estimateId).toEqual(item.estimateId);
      expect(requestResult.request.body.count).toEqual(item.count);
      expect(requestResult.request.body.length).toEqual(item.length);
      expect(requestResult.request.body.drawingId).toEqual(item.drawingId);
    });
  });

  describe('addToRun', () => {
    it('should update the takeoff with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.addToRun(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/add-to-run');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('addPoint', () => {
    it('should update the takeoff with the provided point information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.addPoint(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/add-point');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('deleteAnnotations', () => {
    it('should update the takeoff with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.deleteAnnotations(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/delete-annotations');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('excludeAnnotation', () => {
    it('should update the takeoff with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.excludeAnnotation(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/exclude-annotation');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('includeAnnotation', () => {
    it('should update the takeoff with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.includeAnnotation(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/include-annotation');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('updateWorkspaceScale', () => {
    it('should update the takeoff with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.updateWorkspaceScale(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/update-workspace-scale');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
    });
  });

  describe('updateTakeoffByScaleChange', () => {
    it('should update takeoff when scale is changed', () => {
      const updateByScaleChange = {
        estimateId: 'estimateId',
        newScale: <Scale>{
          id: 'scaleId',
        },
        drawingId: 'drawingId',
        scaleMultiplierRatio: 1,
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.updateTakeoffByScaleChange(updateByScaleChange, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/change-scale');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.drawingId).toEqual(updateByScaleChange.drawingId);
      expect(requestResult.request.body.scaleMultiplierRatio).toEqual(updateByScaleChange.scaleMultiplierRatio);
    });
  });

  describe('editTypical', () => {
    it('should send edit typical request to the orchestrator service', () => {
      const typicalData: TypicalDefinition = <any>{
        typicalHeaderId: 'typical123',
        typicalHeaderName: 'Test Typical',
      };
      const annotationGroupIdsToDelete = ['annotationGroup1', 'annotationGroup2', 'annotationGroup3'];

      const editTypicalRequest: EditTypicalRequest = {
        editTypicalData: typicalData,
        annotationGroupIdsToDelete: annotationGroupIdsToDelete,
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.editTypical(editTypicalRequest, 'transaction-123').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/edit-typical');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.transactionId).toEqual('transaction-123');
      expect(requestResult.request.body.editTypicalData).toEqual(typicalData);
      expect(requestResult.request.body.annotationGroupIdsToDelete).toEqual(annotationGroupIdsToDelete);
    });
  });

  describe('modifyAnnotations', () => {
    it('should update the takeoff annotations with the provided information', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const config = TestBed.inject(TAKEOFF_ORCHESTRATOR_URI_BASE);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TakeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      subject.modifyAnnotations(updateTakeoffInformation, 'transactionId').subscribe();

      const requestResult = httpTestingController.expectOne(config + '/modify-annotations');
      expect(requestResult.request.method).toEqual('POST');
      expect(requestResult.request.body.correlationId).toBeDefined();
      expect(requestResult.request.body.estimateId).toEqual(updateTakeoffInformation.estimateId);
      expect(requestResult.request.body.estimateLineItemQuantityUpdates).toEqual(
        updateTakeoffInformation.estimateLineItemQuantityUpdates
      );
      expect(requestResult.request.body.annotationGroups).toEqual(updateTakeoffInformation.annotationGroups);
      expect(requestResult.request.body.transactionId).toEqual('transactionId');
    });
  });
});
