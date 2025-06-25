import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorCommands, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
describe('GraphicalTakeoffEffects', () => {
  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    const estimateTakeoffFacadeStub = {
      createLineItem(item) {},
      deleteLineItem(itemId: string) {},
      deleteLineItemsByAnnotations(itemIds: string[], annotationDetails: any) {},
      selectedLineItem$: of(),
      isLineItemCreated$: of(false),
      isLineItemError$: of(false),
      updateLineItemQuantity(itemId: string, quantity: number) {},
      updateLineItemQuantities(itemId: string, count: number, length: number) {},
      isLineItemQuantityUpdated$: of(false),
      isLineItemQuantitiesUpdated$: of(false),
      resetIsAuditTrailLoaded() {},
      deleteLineItemsByAnnotationGroup(itemIds: string[], fittingId: string) {},
    };

    const annotationsFacadeStub = {
      currentAnnotation$: of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] }),
      deleteAnnotationGroupByEstimateLineItemId(item) {},
      get flattenedAnnotations$() {
        return of({ objects: [{ id: '1234' }] });
      },
      get annotationGroups$() {
        return of({ objects: [{ id: '1234' }] });
      },
      persistAnnotation(item) {},
      updateAnnotationGroup(annotationGroup: any) {},
      isAnnotationGroupUpdated$: of(false),
      isAnnotationGroupError$: of(false),
      deleteAnnotationGroupById() {},
      loadAnnotationsForDrawing(drawingId) {},
    };

    const annotationsServiceStub = {
      saveAnnotationGroup(item) {},
      updateAnnotationsOnScaleChange(drawingId, scaleMultiplier) {},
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
        GraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(GraphicalTakeoffEffects);
    expect(effects).toBeTruthy();
  });

  describe('deleteLineItemsByAnnotationGroup$', () => {
    it('should call estimateTakeoffFacade.deleteLineItemsByAnnotationGroup method when there are no errors', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItemsByAnnotationGroup');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({
          itemIds: ['id1', 'id2'],
          fittingId: 'id1',
        }),
      });
      const effects = TestBed.inject(GraphicalTakeoffEffects);
      effects.deleteLineItemsByAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(estimateTakeoffFacade.deleteLineItemsByAnnotationGroup).toHaveBeenCalledWith(['id1', 'id2'], 'id1');
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call updateLineItemQuantity on the estimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(estimateTakeoffFacade, 'updateLineItemQuantity');
      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup,
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(estimateTakeoffFacade.updateLineItemQuantity).toHaveBeenCalledWith('est12346', 89461.52);
    });

    it('should call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantity is updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);

      jest.spyOn(annotationsFacade, 'updateAnnotationGroup');

      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup,
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(<any>{
        id: '123456',
        estimateLineItemId: 'est12346',
      });
    });

    it('should not call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantity update fails', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(false);

      jest.spyOn(annotationsFacade, 'updateAnnotationGroup');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({
            message: Error('Estimate line item update failed'),
          }),
        })
      );

      expect(annotationsFacade.updateAnnotationGroup).not.toHaveBeenCalled();
    });

    it('should reload the audit trail and produce a success toast message if both the annotations and the estimate line item are updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(toastService, 'success');
      jest.spyOn(toastService, 'error');

      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup,
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(toastService.success).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not reload the audit trail and should show a toast error if both the annotations and the estimate line item are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(toastService, 'error');
      jest.spyOn(toastService, 'success');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({
            message: Error('Estimate line item update failed'),
          }),
        })
      );

      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });

    it('should error if the annotations are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupUpdated$ = of(false);

      jest.spyOn(toastService, 'error');
      jest.spyOn(toastService, 'success');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: Error('Annotation update failed') }),
        })
      );

      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });
  });

  describe('updateLineItemAnnotationGroup', () => {
    it('should call updateLineItemQuantities on the estimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(estimateTakeoffFacade, 'updateLineItemQuantities');

      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup,
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(estimateTakeoffFacade.updateLineItemQuantities).toHaveBeenCalledWith('est12346', 12.3, 45.6);
    });

    it('should call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantities are updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);

      jest.spyOn(annotationsFacade, 'updateAnnotationGroup');

      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup,
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(<any>{
        id: '123456',
        estimateLineItemId: 'est12346',
      });
    });

    it('should not call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantities update fails', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(false);

      jest.spyOn(annotationsFacade, 'updateAnnotationGroup');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({
            message: Error('Estimate line item update failed'),
          }),
        })
      );

      expect(annotationsFacade.updateAnnotationGroup).not.toHaveBeenCalled();
    });

    it('should reload the audit trail and produce a success toast message if both the annotations and the estimate line item are updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(toastService, 'success');
      jest.spyOn(toastService, 'error');

      const annotationGroup = { id: '123456', estimateLineItemId: 'est12346' } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup,
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup }),
        })
      );

      expect(toastService.success).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not reload the audit trail and should show a toast error if both the annotations and the estimate line item are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      jest.spyOn(toastService, 'error');
      jest.spyOn(toastService, 'success');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({
            message: Error('Estimate line item update failed'),
          }),
        })
      );

      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });

    it('should error if the annotations are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(MepToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupUpdated$ = of(false);

      jest.spyOn(toastService, 'error');
      jest.spyOn(toastService, 'success');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          count: 12.3,
          length: 45.6,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: Error('Annotation update failed') }),
        })
      );

      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });
  });

  describe('deleteLineItemsByAnnotations$', () => {
    it('should call estimateTakeoffFacade.deleteLineItemsByAnnotations method', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItemsByAnnotations');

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
        a: GraphicalTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: ['id1', 'id2'],
          annotationDetails,
        }),
      });
      const effects = TestBed.inject(GraphicalTakeoffEffects);
      effects.deleteLineItemsByAnnotations$.subscribe();
      getTestScheduler().flush();

      expect(estimateTakeoffFacade.deleteLineItemsByAnnotations).toHaveBeenCalledWith(
        ['id1', 'id2'],
        annotationDetails
      );
    });
  });

  describe('updateLineItemByChangingAnnotationGroup$', () => {
    [
      { featureAutomaticFittings: true, itemIds: undefined },
      { featureAutomaticFittings: false, itemIds: [] },
      { featureAutomaticFittings: true, itemIds: [] },
      { featureAutomaticFittings: false, itemIds: ['id1'] },
      { featureAutomaticFittings: false, itemIds: undefined },
    ].forEach((testCase) => {
      it('should dispatch action GraphicalTakeoffActions.updateLineItemAnnotationGroup when there is no item to delete or when featureAutomaticFittings is not active or both', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.featureAutomaticFittings));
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
          a: GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
            annotationDetails: annotationDetails,
            itemIds: testCase.itemIds,
          }),
        });
        const effects = TestBed.inject(GraphicalTakeoffEffects);
        expect(effects.updateLineItemByChangingAnnotationGroup$).toBeObservable(
          hot('(a)', {
            a: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
              annotationGroup: annotationDetails.annotationGroup,
              count: annotationDetails.countedCount,
              length: annotationDetails.countedLength,
            }),
          })
        );
      });
    });

    it('should dispatch action GraphicalTakeoffActions.deleteLineItemsByAnnotations when there are items to delete and featureAutomaticFittings is active ', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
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
      const itemIds = ['id1'];

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: itemIds,
          annotationDetails: annotationDetails,
        }),
      });
      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.updateLineItemByChangingAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteLineItemsByAnnotations({
            itemIds: itemIds,
            annotationDetails: annotationDetails,
          }),
        })
      );
    });
  });

  describe('updateTakeoff effects', () => {
    it('should map updateTakeoff action to TakeoffOrchestratorCommands.updateTakeoff command', () => {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'test-estimate-id',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'test-line-item-id',
            length: 100,
            count: 100,
          },
        ],
        annotationGroups: [
          {
            id: 'test-group-id',
            annotations: [],
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            estimateLineItemId: 'test-line-item-id',
            order: 1,
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.addToRun;

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation,
          actionType,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.updateTakeoff$).toBeObservable(
        hot('(a)', {
          a: TakeoffOrchestratorCommands.updateTakeoff({
            updateTakeoffInformation,
            actionType,
          }),
        })
      );
    });

    it('should dispatch GraphicalTakeoffActions.updateTakeoffSuccess when TakeoffOrchestratorEvents.updateTakeoffSuccess is catch in the effect', () => {
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn(() => 'success');

      const annotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;
      const annotationGroups = [annotationGroup];

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [];
      annotationGroups.forEach((annotationGroup) => {
        annotationGroupSaveObjects.push({
          annotationGroup: annotationGroup,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject);
      });

      actions$ = hot('a', {
        a: TakeoffOrchestratorEvents.updateTakeoffSuccess({ annotationGroupSaveObjects }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.updateTakeoffSuccess$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateTakeoffSuccess({ annotationGroupSaveObjects }),
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
    });

    it('should dispatch GraphicalTakeoffActions.updateTakeoffFailed when TakeoffOrchestratorEvents.updateTakeoffFailed is catch in the effect', () => {
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const error = { errorMessage: 'test-error-message' };

      actions$ = hot('a', {
        a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.updateTakeoffFailed$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateTakeoffFailed(),
        })
      );
      expect(toastService.error).toHaveBeenCalledTimes(1);
    });

    describe('updateTakeoffByScaleChangeSuccess$', () => {
      it('should map TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess to GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess', () => {
        const drawingId = 'test-drawing-id';
        const newScale = <Scale>{ id: 'scale-1', name: 'Test Scale' };

        actions$ = hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
            drawingId: drawingId,
            newScale: newScale,
          }),
        });

        const effects = TestBed.inject(GraphicalTakeoffEffects);
        expect(effects.updateTakeoffByScaleChangeSuccess$).toBeObservable(
          hot('(a)', {
            a: GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({
              drawingId,
              newScale,
            }),
          })
        );
      });
    });

    describe('reloadAnnotationsOnScaleChangeSuccess$', () => {
      it('should dispatch multiple actions when scale change is successful', () => {
        const drawingId = 'test-drawing-id';
        const newScale = <Scale>{ id: 'scale-1', name: 'Test Scale' };

        actions$ = hot('a', {
          a: GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({
            drawingId,
            newScale,
          }),
        });

        const effects = TestBed.inject(GraphicalTakeoffEffects);
        expect(effects.reloadAnnotationsOnScaleChangeSuccess$).toBeObservable(
          hot('(ab)', {
            a: DrawingCommands.scaleChangeSuccess({ drawingId, newScale }),
            b: AnnotationCommands.reloadAnnotationGroups(),
          })
        );
      });
    });
  });
});
