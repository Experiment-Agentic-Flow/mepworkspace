import { TestBed } from '@angular/core/testing';
import {
  AnnotationsFacade,
  AnnotationsService,
  AnnotationsState,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { StateService } from '../../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

export default class JestHelper {
  static spyOnAllFunctions(service: any) {
    const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(service));

    methods.forEach((method) => {
      if (typeof service[method] === 'function') {
        jest.spyOn(service, method);
      }
    });
  }
}

describe('GraphicalTakeoffEffects', () => {
  const featureFlagsApi = MockService(FeatureFlagsApi,{
    getFlagStatus: () => signal(false),
  });
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  let canvasManager: CanvasManager;

  beforeEach(() => {
    const stateServiceStub = {
      userId$: of(''),
      userName$: of(''),
      notifyActiveAnnotationsUpdated() {},
      featureAutomaticFittings$: of(false),
    };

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
      setActiveCanvasCommand(command: CanvasCommand) {},
    };

    const annotationsServiceStub = {
      saveAnnotationGroup(item) {},
      updateAnnotationsOnScaleChange(drawingId, scaleMultiplier) {},
    };

    const estimateLineItemServiceStub = {
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier) {},
    };

    canvasManager = MockService(CanvasManager);
    JestHelper.spyOnAllFunctions(canvasManager);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        GraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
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

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroup({
          annotationGroup: <any>{ id: '123456', estimateLineItemId: 'est12346' },
          quantity: 89461.52,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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
          a: GraphicalTakeoffActions.updateAnnotationGroupSuccess(),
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

  describe('deleteTakeoff', () => {
    it('should call estimate-line-item service and annotations facade and call reloadItems on the estimate-line-item service when finished', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const stateService = TestBed.inject(StateService);
      annotationsFacade.currentAnnotation$ = of({ id: '1', annotations: [] } as AnnotationsState['currentAnnotation']);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      jest.spyOn(stateService, 'notifyActiveAnnotationsUpdated');

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: '123' }),
        })
      );

      expect(estimateTakeoffFacade.deleteLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should toast a success message when the line item has been deleted and the Item description is not null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(MepToastService);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = jest.spyOn(toastService, 'success');

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: '123' }),
        })
      );

      expect(toastSuccessSpy).toHaveBeenCalled();
    });

    it('should toast a generic success message when the line item has been deleted and the Item description is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(MepToastService);
      const translocoService = TestBed.inject(TranslocoService);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = jest.spyOn(toastService, 'success');

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: '123' }),
        })
      );

      expect(toastSuccessSpy).toHaveBeenCalledWith(
        translocoService.translate('graphicalTakeoffFeature.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should toast a failure message when the line item has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(MepToastService);
      const translocoService = TestBed.inject(TranslocoService);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = jest.spyOn(toastService, 'error');

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemDeleted$ = of(false);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }),
        })
      );

      expect(toastErrorSpy).toHaveBeenCalledWith(
        translocoService.translate('graphicalTakeoffFeature.deleteItem.failureDelete')
      );
    });

    it('should toast a failure message when the line item deletes successfully but the annotation has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(MepToastService);
      const translocoService = TestBed.inject(TranslocoService);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = jest.spyOn(toastService, 'error');

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }),
        })
      );

      expect(toastErrorSpy).toHaveBeenCalledWith(
        translocoService.translate('graphicalTakeoffFeature.deleteItem.failureDelete')
      );
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId if deleteLineItem succeeds', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: 'test',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: '123' }),
        })
      );

      expect(estimateTakeoffFacade.deleteLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
    });

    it('should not call deleteAnnotationGroupByEstimateLineItemId if deleteLineItem fails', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      jest.spyOn(estimateTakeoffFacade, 'deleteLineItem');
      jest.spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemDeleted$ = of(false);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoff({
          estimateLineItemId: '123',
          itemDescription: '',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoff$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }),
        })
      );

      expect(estimateTakeoffFacade.deleteLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).not.toHaveBeenCalled();
    });
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should build a command and add it using the annotations facade', () => {
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoffSuccess({
          estimateLineItemId: 'test-eli-id',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoffSuccess$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffCommandSent(),
        })
      );

      expect(canvasManager.hideAnnotationsByTakeoffIdsOnCanvas).toHaveBeenCalledWith(['test-eli-id']);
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
});
