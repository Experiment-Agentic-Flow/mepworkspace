import { TakeOffWorkflowsOrchestrationEffects } from './takeoff-workflows.orchestration.effects';
import { inject, TestBed } from '@angular/core/testing';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import * as AutomaticFittingsActions from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade, AnnotationsState } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';

describe('TakeOffWorkflowsOrchestrationEffects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const annotationsFacadeStub: AnnotationsFacade = <any>{
      deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {},
      currentAnnotation$: of(),
    };

    const estimateTakeoffFacadeStub = <any>{
      get estimateItemToCreate$() {
        return EMPTY;
      },
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      selectedDrawing$: of(),
      allDrawings$: of([]),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
      license$: EMPTY,
      loaded$: EMPTY,
      get featureAutomaticFittings$() {
        return EMPTY;
      },
      get featureDevRefactorTakeoff$() {
        return EMPTY;
      },
      get featureLinkUnlinkAnnotation$() {
        return EMPTY;
      },
      get featureDeleteTakeoffSaga$() {
        return EMPTY;
      },
    };

    const priceLaborServiceStub = <any>{
      calculateTotalPriceLabor(payload: PriceLaborPayload) {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeOffWorkflowsOrchestrationEffects,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: PriceLaborService, useFactory: () => priceLaborServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject(
    [TakeOffWorkflowsOrchestrationEffects],
    (service: TakeOffWorkflowsOrchestrationEffects) => {
      expect(service).toBeTruthy();
    }
  ));

  describe('graphicalQuantityChanged$', () => {
    it('should calculate total price and labor for the selected line item when the quantity is changed and estimate has drawings', () => {
      const priceLaborService = TestBed.inject(PriceLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceLaborService.calculateTotalPriceLabor = jasmine
        .createSpy('calculateTotalPriceLabor')
        .and.returnValue(of(response));
      lineItemFacade.selectedLineItem$ = of(<EstimateLineItem>{
        unitPrice: 10,
        labor: 20,
        priceQuantity: 5,
        quantity: 3,
        isAssembly: false,
      });
      drawingsFacade.allDrawings$ = of([
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      licenseFacade.featureServerSideCalculations$ = of(true);

      actions$ = hot('a', { a: EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }) });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.graphicalQuantityChanged$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: response }) })
      );

      expect(priceLaborService.calculateTotalPriceLabor).toHaveBeenCalled();
    });

    it('should not calculate total price and labor if ServerSideCalculationsFeatureFlag is off', () => {
      const priceLaborService = TestBed.inject(PriceLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceLaborService.calculateTotalPriceLabor = jasmine
        .createSpy('calculateTotalPriceLabor')
        .and.returnValue(of(response));
      lineItemFacade.selectedLineItem$ = of(<EstimateLineItem>{
        unitPrice: 10,
        labor: 20,
        quantity: 3,
        priceQuantity: 5,
        isAssembly: false,
      });
      drawingsFacade.allDrawings$ = of([
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      licenseFacade.featureServerSideCalculations$ = of(false);

      actions$ = hot('a', { a: EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }) });

      const subject = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      subject.graphicalQuantityChanged$.subscribe();
      getTestScheduler().flush();

      expect(priceLaborService.calculateTotalPriceLabor).not.toHaveBeenCalled();
    });
  });

  describe('CreateEstimate$', () => {
    it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Item Success', () => {
      const estimateLineItem: EstimateLineItem = <any>{
        estimateId: '123',
        wbsMetadata: {
          workBreakdown1: {
            nodeId: 'nodeId',
            forestId: 'forestId',
            treeId: 'treeId',
          },
        },
      };

      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({
          item: estimateLineItem,
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.createLineItemSuccess$).toBeObservable(
        hot('a', { a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: estimateLineItem }) })
      );
    });

    it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Item Success', () => {
      const assemblyLineItem: EstimateLineItem = <any>{
        estimateId: '123',
        isAssembly: true,
        children: [
          {
            id: '1',
          },
          {
            id: '2',
          },
        ],
        wbsMetadata: {
          workBreakdown1: {
            nodeId: 'nodeId',
            forestId: 'forestId',
            treeId: 'treeId',
          },
        },
      };

      actions$ = hot('a', {
        a: EstimateTakeoffActions.createAssemblySuccess({
          assembly: assemblyLineItem,
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.createAssemblySuccess$).toBeObservable(
        hot('a', { a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: assemblyLineItem }) })
      );
    });
  });

  describe('generateAutoFittingsWithLineItems$', () => {
    it('should dispatch getConnectorPoints action', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      actions$ = hot('a', {
        a: EstimateTakeoffActions.generateAutoFittingsWithLineItems({
          estimateLineItem: estimateLineItem,
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);
      const emits = [];
      effect.generateAutoFittingsWithLineItems$.subscribe((result) => emits.push(result));

      expect(effect.generateAutoFittingsWithLineItems$).toBeObservable(
        cold('b', { b: AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: estimateLineItem }) })
      );
    });
  });

  describe('updateLineItemAnnotationGroup$', () => {
    it('should dispatch updateLineItemAnnotationGroup action with the annotation details', () => {
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;

      const annotationDetails = {
        annotationGroup: annotationGroup,
        countedCount: 5,
        countedLength: 2,
      };

      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails,
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.updateLineItemAnnotationGroup$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
            annotationGroup: annotationDetails.annotationGroup,
            count: annotationDetails.countedCount,
            length: annotationDetails.countedLength,
          }),
        })
      );
    });
  });

  describe('createLineItemsWithAutomaticFittings$', () => {
    it('should dispatch createLineItemsAnnotations action with the automatic fittings lineItems and the annotationGroup', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureDevRefactorTakeoff$').and.returnValue(of(false));

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotationGroup = {
        id: '1',
        annotations: [{ id: '111', type: 'circle' }],
      } as AnnotationsState['currentAnnotation'];
      annotationsFacade.currentAnnotation$ = of(currentAnnotationGroup);

      const estimateLineItem: EstimateLineItem = <any>{ id: '1234' };
      const automaticFittings: EstimateLineItem[] = [
        <any>{ itemDescription: 'Bend 1' },
        <any>{ itemDescription: 'Bend 2' },
      ];
      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.createLineItemsWithAutomaticFittings$).toBeObservable(
        cold('b', {
          b: TakeoffOrchestratorActions.createLineItemsAnnotations({
            lineItems: [estimateLineItem, ...automaticFittings],
            annotationGroup: currentAnnotationGroup,
          }),
        })
      );
    });
  });

  describe('deleteLineItemsByAnnotationGroupSuccess$', () => {
    it('should call annotationsFacade.deleteAnnotationGroupByEstimateLineItemId with the fittingId from the deleteLineItemsByAnnotationGroupSuccess action', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      actions$ = hot('a', { a: EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: 'id' }) });
      const subject = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);
      subject.deleteLineItemsByAnnotationGroupSuccess$.subscribe();
      getTestScheduler().flush();

      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalledWith('id');
    });
  });

  describe('SAGA Takeoff flow', () => {
    it('should return saveLineItemsBySagaSuccess, saveAnnotationGroupBySagaSuccess and setLastUsedWorkBreakdowns on takeoffCreated', () => {
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;
      const estimateLineItem = {
        id: '221',
      } as EstimateLineItem;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffCreated({
          takeoffInformation: { estimateLineItems: [estimateLineItem], annotationGroup: annotationGroup },
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.takeoffCreated$).toBeObservable(
        cold('(abc)', {
          a: EstimateTakeoffActions.saveLineItemsSuccess({
            lineItems: [estimateLineItem],
          }),
          b: AnnotationsActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
          c: WbsActions.setLastUsedWorkBreakdowns({
            estimateLineItem: estimateLineItem,
          }),
        })
      );
    });

    it('should return saveTakeoffCompleted on saveAnnotationGroupBySagaSuccess', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(true);
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;

      actions$ = hot('a', {
        a: AnnotationsActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.saveAnnotationGroupBySagaSuccess$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.saveTakeoffCompleted(),
        })
      );
    });

    it('should return setIsLineItemDescriptionUniqueError and saveAnnotationsFailure on takeoffError when descriptionNotUniqueError is true', () => {
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffError({
          takeoffErrorInformation: { descriptionNotUniqueError: true },
        }),
      });

      const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

      expect(effect.takeoffError$).toBeObservable(
        cold('(ab)', {
          a: EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }),
          b: GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
        })
      );
    });

    [
      { descriptionNotUniqueError: false },
      { descriptionNotUniqueError: null },
      { descriptionNotUniqueError: undefined },
      null,
      undefined,
    ].forEach((takeoffErrorInformation) => {
      it('should return saveTakeoffError and saveAnnotationsFailure on takeoffError when descriptionNotUniqueError is false/undefined', () => {
        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.takeoffError({
            takeoffErrorInformation: takeoffErrorInformation,
          }),
        });

        const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

        expect(effect.takeoffError$).toBeObservable(
          cold('(ab)', {
            a: EstimateTakeoffActions.saveTakeoffError(),
            b: GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
          })
        );
      });
    });
  });

  it('should return unlinkAnnotationSuccess with the unlinkTakeoffIds list on unlinkLineItemAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    const estimateLineItemId = 'estimateLineItemId';
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
        unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
      }),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.unlinkAnnotation$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.unlinkAnnotationSuccess({
          unlinkTakeoffIds: [
            {
              takeoffId: estimateLineItemId,
            },
          ],
        }),
      })
    );
  });

  it('should return unlinkLineItemAnnotationCompleted on unlinkAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: AnnotationsActions.unlinkAnnotationSuccess({ unlinkTakeoffIds: [] }),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.unlinkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted(),
      })
    );
  });

  it('should return AnnotationsActions.deleteTakeoffSuccess when annotationGroupId is set on action payload for TakeoffOrchestratorActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    const deletedAnnotationGroupId = 'testid1';
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
      }),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.deleteTakeoff$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      })
    );
  });

  it('should return TakeoffOrchestratorActions.deleteTakeoffCompleted() when annotationGroupId is not set on action payload for TakeoffOrchestratorActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupId: null },
      }),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.deleteTakeoff$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffCompleted(),
      })
    );
  });

  it('should return TakeoffOrchestratorActions.deleteTakeoffCompleted on AnnotationsActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    const deletedAnnotationGroupId = 'testid1';
    actions$ = hot('a', {
      a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.deleteTakeoffCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffCompleted(),
      })
    );
  });

  it('should return linkAnnotationSuccess with annotationGroup on linkLineItemAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
        linkInformation: {
          success: true,
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annoationGroupId',
        },
      }),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);
    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';

    expect(effect.linkAnnotation$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId),
      })
    );
  });

  it('should return linkLineItemAnnotationCompleted on linkAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';
    actions$ = hot('a', {
      a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId),
    });

    const effect = TestBed.inject(TakeOffWorkflowsOrchestrationEffects);

    expect(effect.linkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationCompleted(),
      })
    );
  });
});
