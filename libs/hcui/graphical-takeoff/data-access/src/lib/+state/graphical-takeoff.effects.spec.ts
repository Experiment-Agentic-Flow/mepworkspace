import { TestBed, async, flush, fakeAsync } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationsFacade,
  AnnotationsService,
} from '@hcworkspace/shared/annotations/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { ToolsService } from '@hcworkspace/canvas';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { MockService } from 'ng-mocks';

describe('GraphicalTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    const estimateTakeoffFacadeStub = {
      createEstimateLineItem(item) {},
      deleteEstimateLineItem(itemId: string) {},
      selectedEstimateLineItem$: of(),
      isEstimateItemCreated$: of(false),
      isEstimateItemError$: of(false),
      updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
      isEstimateItemQuantityUpdated$: of(false),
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

    const estimateLineItemServiceStub = {
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier) {},
      reloadItems() {},
    };

    const takeoffFacadeStub = {
      addCanvasCommand(command) {},
    };

    const toolsServiceStub = {
      buildDeleteTakeoffCommand(command) {},
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        GraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: ToastService, useFacotry: () => MockService(ToastService) },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(GraphicalTakeoffEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(GraphicalTakeoffEffects);
    expect(effects).toBeTruthy();
  });

  describe('saveAnnotations$', () => {
    it('should call annotations service when committing a line item', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotationsService = TestBed.inject(AnnotationsService);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemCreated$ = of(true);

      spyOn(annotationsFacade, 'persistAnnotation').and.returnValue();
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(
        of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] })
      );

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.saveAnnotations$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: [true],
          }),
        })
      );

      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalled();
    });

    it('should not call the annotation service when annotations is empty', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      estimateTakeoffFacade.isEstimateItemCreated$ = of(false);
      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{ id: '1', annotations: [] });

      spyOn(annotationsFacade, 'persistAnnotation');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.saveAnnotations$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: [[true, false]],
          }),
        })
      );

      expect(mockAnnotationsService.saveAnnotationGroup).not.toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).not.toHaveBeenCalled();
    });

    it('should return a failure if annotationsFacade throws an error', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      estimateTakeoffFacade.isEstimateItemCreated$ = of(true);
      estimateTakeoffFacade.isEstimateItemError$ = of(false);

      spyOn(annotationsFacade, 'persistAnnotation').and.throwError('Fake error');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.saveAnnotations$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.saveAnnotationsFailure({
            error: null,
          }),
        })
      );

      expect(mockAnnotationsService.saveAnnotationGroup).toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalled();
    });
  });
  //end describe saveAnnotations$

  describe('updateAnnotationsAndEstimateItemsForScaleChange$', () => {
    it('should return updateScaleSuccess action when everything works', () => {
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(<any>{}));

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(of(<any>{}));

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScale({ drawingId: 'drawing-id', scaleMultiplierRatio: 0.75 }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationsAndItemsForScaleChange$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateScaleSuccess({
            drawingId: 'drawing-id',
          }),
        })
      );

      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1);
      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalled();
    });

    it('should retry 3 times when Annotations service fails', () => {
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValues(
        throwError('error'),
        throwError('error'),
        throwError('error'),
        throwError('error')
      );

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(of(<any>{}));

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScale({ drawingId: 'drawing-id', scaleMultiplierRatio: 0.75 }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationsAndItemsForScaleChange$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateScaleFailure({
            message: null,
          }),
        })
      );

      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).not.toHaveBeenCalled();
    });

    it('should retry 3 times when estimate line item service fails', () => {
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(<any>{}));

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValues(
        throwError('error'),
        throwError('error'),
        throwError('error'),
        throwError('error'),
        of(<any>{})
      );

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScale({ drawingId: 'drawing-id', scaleMultiplierRatio: 0.75 }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateAnnotationsAndItemsForScaleChange$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateScaleFailure({
            message: null,
          }),
        })
      );

      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1);
    });
  });
  //end describe updateAnnotationsAndEstimateItemsForScaleChange

  describe('updateScaleSuccess$', () => {
    it('should update annotations and audit trail', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'reloadItems');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScaleSuccess({ drawingId: 'drawing-id' }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateScaleSuccess$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.auditTrailAndAnnotationsRefreshed(),
        })
      );

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalled();
      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
    });
  });
  //end describe updateScaleSuccess$

  describe('updateAnnotationGroup', () => {
    it('should call updateEstimateLineItemQuantity on the estimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(estimateTakeoffFacade, 'updateEstimateLineItemQuantity');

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

      expect(estimateTakeoffFacade.updateEstimateLineItemQuantity).toHaveBeenCalledWith('est12346', 89461.52);
    });

    it('should call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantity is updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);

      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'updateAnnotationGroup');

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
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(false);

      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'updateAnnotationGroup');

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
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'success');
      spyOn(toastService, 'error');
      spyOn(estimateLineItemService, 'reloadItems');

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

      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not reload the audit trail and should show a toast error if both the annotations and the estimate line item are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');
      spyOn(estimateLineItemService, 'reloadItems');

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

      expect(estimateLineItemService.reloadItems).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });

    it('should error if the annotations are not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupUpdated$ = of(false);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');
      spyOn(estimateLineItemService, 'reloadItems');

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

      expect(estimateLineItemService.reloadItems).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });
  });
  //end describe updateAnnotationGroup

  describe('deleteTakeoff', () => {
    it('should call estimate-line-item service and annotations facade and call reloadItems on the estimate-line-item service when finished', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{ id: '1', annotations: [] });

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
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

      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
    });

    it('should toast a success message when the line item has been deleted and the Item description is not null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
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
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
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
        translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should toast a failure message when the line item has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(false);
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
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete')
      );
    });

    it('should toast a failure message when the line item deletes successfully but the annotation has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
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
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete')
      );
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId if deleteEstimateLineItem succeeds', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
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

      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
    });

    it('should not call deleteAnnotationGroupByEstimateLineItemId if deleteEstimateLineItem fails', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(false);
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

      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).not.toHaveBeenCalled();
    });
  });
  //end describe deleteTakeoff

  describe('deleteTakeoffSuccess$', () => {
    it('should build a command and add it using the takeoff facade', () => {
      const toolsService = TestBed.inject(ToolsService);
      const takeoffFacade = TestBed.inject(TakeoffFacade);

      spyOn(toolsService, 'buildDeleteTakeoffCommand');
      spyOn(takeoffFacade, 'addCanvasCommand');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.deleteTakeoffSuccess({
          estimateLineItemId: '123',
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.deleteTakeoffSuccess$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.deleteTakeoffCommandSent(),
        })
      );

      expect(toolsService.buildDeleteTakeoffCommand).toHaveBeenCalled();
      expect(takeoffFacade.addCanvasCommand).toHaveBeenCalled();
    });
  });
});
