import { inject, TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { TakeoffWorkflowsOrchestrationEffects } from './takeoff-workflows.orchestration.effects';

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
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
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

  describe('updateLineItemsAnnotationGroups$', () => {
    it('should dispatch updateLineItemsAnnotationGroups action with the annotation details', () => {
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
          annotationDetails: [annotationDetails],
        }),
      });

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

      expect(effect.updateLineItemsAnnotationGroups$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.updateLineItemsAnnotationGroups({
            updateLineItemsBatch: [
              {
                annotationDetails: {
                  annotationGroup: annotationDetails.annotationGroup,
                  countedCount: annotationDetails.countedCount,
                  countedLength: annotationDetails.countedLength,
                },
              },
            ],
          }),
        })
      );
    });
  });

  describe('deleteLineItemsByAnnotationGroupSuccess$', () => {
    it('should call annotationsFacade.deleteAnnotationGroupByEstimateLineItemId with the fittingId from the deleteLineItemsByAnnotationGroupSuccess action', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      actions$ = hot('a', { a: EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: 'id' }) });
      const subject = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);
      subject.deleteLineItemsByAnnotationGroupSuccess$.subscribe(() => {
        expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalledWith('id');
      });
    });
  });

  describe('SAGA Takeoff flow', () => {
    it('should return syncSavedAnnotationGroups on takeoffCreated', () => {
      const annotationGroups = [
        {
          id: 'test-group-id-1',
          estimateLineItemId: 'test-takeoff-id-1',
          annotations: [],
        } as AnnotationGroup,
        {
          id: 'test-group-id-2',
          estimateLineItemId: 'test-takeoff-id-2',
          annotations: [],
        } as AnnotationGroup,
      ];
      const estimateLineItem = {
        id: '221',
      } as EstimateLineItem;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffCreated({
          takeoffInformation: { estimateLineItems: [estimateLineItem], annotationGroups: annotationGroups },
        }),
      });

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

      expect(effect.takeoffCreated$).toBeObservable(
        cold('(ab)', {
          a: EstimateTakeoffActions.saveLineItemsSuccess({
            lineItems: [estimateLineItem],
          }),
          b: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
        })
      );
    });

    it('should return saveTakeoffCompleted on syncSavedAnnotationGroups', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(true);
      const annotationGroups = [
        {
          id: 'test-group-id-1',
          estimateLineItemId: 'test-takeoff-id-1',
          annotations: [],
        } as AnnotationGroup,
        {
          id: 'test-group-id-2',
          estimateLineItemId: 'test-takeoff-id-2',
          annotations: [],
        } as AnnotationGroup,
      ];

      actions$ = hot('a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
      });

      const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

      expect(effect.syncSavedAnnotationGroups$).toBeObservable(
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

  it('should return unlinkAnnotationSuccess with the unlinkTakeoffIds list on unlinkLineItemAnnotationSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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

  it('should return unlinkLineItemAnnotationCompleted on unlinkAnnotationSuccess', () => {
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
    const deletedAnnotationGroupIds = ['testid1'];
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupIdList: deletedAnnotationGroupIds },
      }),
    });

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

    expect(effect.deleteTakeoff$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupIds),
      })
    );
  });

  it('should return TakeoffOrchestratorActions.deleteTakeoffCompleted() when annotationGroupIdList is not set on action payload for TakeoffOrchestratorActions.deleteTakeoffSuccess', () => {
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupIdList: null },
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
    const deletedAnnotationGroupIdList = ['testid1'];
    actions$ = hot('a', {
      a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupIdList),
    });

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

    expect(effect.deleteTakeoffCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffCompleted(),
      })
    );
  });

  it('should return linkAnnotationSuccess with annotationGroup on linkLineItemAnnotationSuccess', () => {
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
        linkInformation: {
          success: true,
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annoationGroupId',
          itemDescription: 'itemDescription',
        },
      }),
    });

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);
    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';
    const itemDescription = 'itemDescription';

    expect(effect.linkAnnotation$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
      })
    );
  });

  it('should return linkLineItemAnnotationCompleted on linkAnnotationSuccess', () => {
    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';
    const itemDescription = 'itemDescription';

    actions$ = hot('a', {
      a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
    });

    const effect = TestBed.inject(TakeoffWorkflowsOrchestrationEffects);

    expect(effect.linkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationCompleted(),
      })
    );
  });
});
