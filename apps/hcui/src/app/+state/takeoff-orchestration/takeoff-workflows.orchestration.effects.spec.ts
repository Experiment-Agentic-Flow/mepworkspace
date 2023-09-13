import { TakeoffWorkflowsOrchestrationEffects } from './takeoff-workflows.orchestration.effects';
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

describe('TakeoffWorkflowsOrchestrationEffects', () => {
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

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffWorkflowsOrchestrationEffects,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject(
    [TakeoffWorkflowsOrchestrationEffects],
    (service: TakeoffWorkflowsOrchestrationEffects) => {
      expect(service).toBeTruthy();
    }
  ));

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);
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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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
      const subject = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);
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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

        const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);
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

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

    expect(effect.linkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationCompleted(),
      })
    );
  });
});
