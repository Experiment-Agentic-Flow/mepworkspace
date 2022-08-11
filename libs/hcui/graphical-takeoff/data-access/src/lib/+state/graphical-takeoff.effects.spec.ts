import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, Annotation } from '@hcworkspace/shared/annotations/model';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { AutomaticFittingsSolverService } from '@hcworkspace/hcui/automatic-fittings/data-access';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('GraphicalTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    const stateServiceStub = {
      userId$: of(''),
      userName$: of(''),
      enableDetachedWindows$: of(true),
      get featureDevAutomaticFittings$() {
        return of(false);
      },
      notifyActiveAnnotationsUpdated() {},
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
      updateCurrentAnnotationGroup(annotationGroup: any) {},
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

    const toolsServiceStub = MockService(ToolsService);
    const afSolverServiceStub = MockService(AutomaticFittingsSolverService);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        GraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AutomaticFittingsSolverService, useFactory: () => afSolverServiceStub },
        provideMockActions(() => actions$),
      ],
    });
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
      const stateService = TestBed.inject(StateService);
      stateService.enableDetachedWindows$ = of(true);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{ annotations: [{ id: 'annotation-id-1' }] });

      spyOn(annotationsFacade, 'persistAnnotation');
      spyOn(stateService, 'notifyActiveAnnotationsUpdated');
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(
        of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] })
      );

      const expected = <any>{
        annotations: [{ id: 'annotation-id-1' }],
        user: { id: '', name: '' },
      };

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
          }),
        })
      );

      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalledWith(expected);
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should not call notifyActiveAnnotationsUpdated service when enableDetachedWindows$ is false', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotationsService = TestBed.inject(AnnotationsService);
      const stateService = TestBed.inject(StateService);
      stateService.enableDetachedWindows$ = of(false);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{ annotations: [{ id: 'annotation-id-1' }] });

      spyOn(annotationsFacade, 'persistAnnotation');
      spyOn(stateService, 'notifyActiveAnnotationsUpdated');
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(
        of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] })
      );

      const expected = <any>{
        annotations: [{ id: 'annotation-id-1' }],
        user: { id: '', name: '' },
      };

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
          }),
        })
      );

      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalledWith(expected);
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotationsService = TestBed.inject(AnnotationsService);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{ annotations: [{ id: 'annotation-id-1' }] });

      const expected = <any>{
        annotations: [{ id: 'annotation-id-1' }],
        user: { id: 'abc42', name: 'weasley' },
      };

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.userId$ = of('abc42');
      stateServiceStub.userName$ = of('weasley');

      spyOn(annotationsFacade, 'persistAnnotation');
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(
        of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] })
      );

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
          }),
        })
      );

      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalledWith(expected);
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalledWith(expected);
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotationsService = TestBed.inject(AnnotationsService);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{
        annotations: [{ id: 'annotation-id-1' }],
        user: {
          id: 'def43',
          name: 'potter',
        },
      });

      const expected = <any>{
        annotations: [{ id: 'annotation-id-1' }],
        user: { id: 'def43', name: 'potter' },
      };

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.userId$ = of('abc42');
      stateServiceStub.userName$ = of('weasley');

      spyOn(annotationsFacade, 'persistAnnotation');
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(
        of(<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] })
      );

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
          }),
        })
      );

      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalledWith(expected);
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalledWith(expected);
    });

    it('should not call the annotation service when annotations is empty', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{ id: '1', annotations: [] });

      spyOn(annotationsFacade, 'persistAnnotation');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      effects.saveAnnotations$.subscribe(
        () => {},
        () => {}
      );
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(mockAnnotationsService.saveAnnotationGroup).not.toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).not.toHaveBeenCalled();
    });

    it('should not call the annotation service when current annotation is null', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(null);

      spyOn(annotationsFacade, 'persistAnnotation');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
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

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();

      spyOn(annotationsFacade, 'persistAnnotation').and.throwError('Fake error');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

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
      expect(toastService.error).toHaveBeenCalledTimes(2);
    });

    it('should not save annotations if estimate line items creation failed', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(true).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(false).asObservable();

      spyOn(annotationsFacade, 'persistAnnotation').and.throwError('Fake error');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('graphicalTakeoff.takeoff.failedTakeoff')
        .and.returnValue('Failed create takeoff.');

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

      expect(mockAnnotationsService.saveAnnotationGroup).not.toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed create takeoff.');
    });

    it('should return saveAnnotation action even if there are no annotation to be saved when isLineItemCreated returns true', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(false).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(true).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{ annotations: [] });

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true,
          }),
        })
      );
    });

    it('should return saveAnnotationsFailure action  if there are no annotation to be saved and  isLineItemCreated returns false', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const effects = TestBed.inject(GraphicalTakeoffEffects);

      estimateTakeoffFacade.isLineItemError$ = new BehaviorSubject(true).asObservable();
      estimateTakeoffFacade.isLineItemCreated$ = new BehaviorSubject(false).asObservable();
      annotationsFacade.currentAnnotation$ = of(<any>{ annotations: [] });

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      expect(effects.saveAnnotations$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.saveAnnotationsFailure({
            error: null,
          }),
        })
      );
    });
  });
  //end describe saveAnnotations$

  describe('updateLineItemsForScaleChange$', () => {
    it('should return updateScaleSuccess action when everything works', () => {
      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(of(<any>{}));

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScale({ drawingId: 'drawing-id', scaleMultiplierRatio: 0.75 }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateScaleSuccess({
            drawingId: 'drawing-id',
          }),
        })
      );

      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalled();
    });

    it('should retry 3 times when estimate line item service fails', () => {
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

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.updateScaleFailure({
            message: null,
          }),
        })
      );

      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
    });
  });
  //end describe updateAnnotationsAndEstimateItemsForScaleChange

  describe('updateScaleSuccess$', () => {
    it('should update annotations and audit trail', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateScaleSuccess({ drawingId: 'drawing-id' }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.updateScaleSuccess$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.auditTrailRefreshed(),
        })
      );

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalled();
    });
  });
  //end describe updateScaleSuccess$

  describe('deleteLineItemsByAnnotationGroup$', () => {
    it('should call estimateTakeoffFacade.deleteLineItemsByAnnotationGroup method when there are no errors', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const stateService = TestBed.inject(StateService);

      spyOn(estimateTakeoffFacade, 'deleteLineItemsByAnnotationGroup');
      spyOnProperty(stateService, 'featureDevAutomaticFittings$').and.returnValue(of(true));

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

      spyOn(estimateTakeoffFacade, 'updateLineItemQuantity');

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
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(false);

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
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'success');
      spyOn(toastService, 'error');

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
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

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
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupUpdated$ = of(false);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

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
  //end describe updateAnnotationGroup

  describe('updateLineItemAnnotationGroup', () => {
    it('should call updateLineItemQuantities on the estimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(estimateTakeoffFacade, 'updateLineItemQuantities');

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

      spyOn(annotationsFacade, 'updateAnnotationGroup');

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

      spyOn(annotationsFacade, 'updateAnnotationGroup');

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
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'success');
      spyOn(toastService, 'error');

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
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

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
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isLineItemError$ = of(false);
      estimateTakeoffFacade.isLineItemQuantitiesUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupUpdated$ = of(false);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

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
  //end describe updateLineItemAnnotationGroup

  describe('deleteTakeoff', () => {
    it('should call estimate-line-item service and annotations facade and call reloadItems on the estimate-line-item service when finished', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const stateService = TestBed.inject(StateService);
      stateService.enableDetachedWindows$ = of(true);
      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{ id: '1', annotations: [] });

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      spyOn(stateService, 'notifyActiveAnnotationsUpdated');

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

    it('should not call notifyActiveAnnotationsUpdated when enableDetachedWindows$ is false ', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const stateService = TestBed.inject(StateService);
      stateService.enableDetachedWindows$ = of(false);
      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{ id: '1', annotations: [] });

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      spyOn(stateService, 'notifyActiveAnnotationsUpdated');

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
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });

    it('should toast a success message when the line item has been deleted and the Item description is not null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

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
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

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
        translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should toast a failure message when the line item has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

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
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete')
      );
    });

    it('should toast a failure message when the line item deletes successfully but the annotation has failed to delete', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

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
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete')
      );
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId if deleteLineItem succeeds', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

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

      spyOn(estimateTakeoffFacade, 'deleteLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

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
  //end describe deleteTakeoff

  describe('deleteTakeoffSuccess$', () => {
    it('should build a command and add it using the annotations facade', () => {
      const toolsService = TestBed.inject(ToolsService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      spyOn(toolsService, 'buildHideTakeoffsOnCanvasCommand');
      spyOn(annotationsFacade, 'setActiveCanvasCommand');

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

      expect(toolsService.buildHideTakeoffsOnCanvasCommand).toHaveBeenCalledWith(['123']);
      expect(annotationsFacade.setActiveCanvasCommand).toHaveBeenCalled();
    });
  });

  describe('generateAutomaticFittings$', () => {
    it('should build a command and add it using the annotations facade', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotation = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };
      annotationsFacade.currentAnnotation$ = of(currentAnnotation);

      const automaticFittings = [<EstimateLineItem>{ id: 'afIdentifier1', itemDescription: 'Bend 90' }];
      const afSolverService: AutomaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      afSolverService.generateAutomaticFittings = jasmine
        .createSpy('generateAutomaticFittings')
        .and.returnValue(of(automaticFittings));

      const estimateLineItem = <EstimateLineItem>{ id: '112' };
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.generateAutomaticFittings({
          estimateLineItem: estimateLineItem,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.generateAutomaticFittings$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.generateAutomaticFittingsSuccess({
            estimateLineItem: estimateLineItem,
            automaticFittings: automaticFittings,
          }),
        })
      );
      expect(afSolverService.generateAutomaticFittings).toHaveBeenCalledWith(currentAnnotation, estimateLineItem);
    });

    it('should show a toast error if AutomaticFittingsSolverService throwError', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      const currentAnnotation = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };
      annotationsFacade.currentAnnotation$ = of(currentAnnotation);

      const errorMessage = { message: 'Server error', status: 500 };
      const afSolverService: AutomaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      afSolverService.generateAutomaticFittings = jasmine
        .createSpy('generateAutomaticFittings')
        .and.returnValue(throwError(errorMessage));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.insertItem.failedInsert')
        .and.returnValue('Failed insert takeoff.');

      const estimateLineItem = <EstimateLineItem>{};
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.generateAutomaticFittings({
          estimateLineItem: estimateLineItem,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.generateAutomaticFittings$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.generateAutomaticFittingsFailure({
            error: errorMessage,
          }),
        })
      );

      expect(toastService.success).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
    });
  });

  it('should update the current annotation with mapped takeoffId', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const annotation1 = <Annotation>{ id: '123', type: 'circle' };
    const annotation2 = <Annotation>{ id: '124', type: 'circle' };
    const currentAnnotation = <AnnotationGroup>{
      id: '1',
      annotations: [annotation1, annotation2],
    };

    annotationsFacade.currentAnnotation$ = of(currentAnnotation);
    const updateCurrentAnnotationSpy = spyOn(annotationsFacade, 'updateCurrentAnnotationGroup');

    const automaticFittings = [
      <EstimateLineItem>{ id: 'afIdentifier1', itemDescription: 'Bend 90', annotationId: '123' },
      <EstimateLineItem>{ id: 'afIdentifier2', itemDescription: 'Bend 90', annotationId: '124' },
    ];
    const afSolverService: AutomaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    afSolverService.generateAutomaticFittings = jasmine
      .createSpy('generateAutomaticFittings')
      .and.returnValue(of(automaticFittings));

    const effects = TestBed.inject(GraphicalTakeoffEffects);

    const estimateLineItem = <EstimateLineItem>{ id: '112' };
    actions$ = hot('a', {
      a: GraphicalTakeoffActions.generateAutomaticFittings({
        estimateLineItem: estimateLineItem,
      }),
    });

    expect(effects.generateAutomaticFittings$).toBeObservable(
      hot('(a)', {
        a: GraphicalTakeoffActions.generateAutomaticFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      })
    );

    annotation1.takeoffId = automaticFittings[0].id;
    annotation2.takeoffId = automaticFittings[1].id;
    expect(updateCurrentAnnotationSpy).toHaveBeenCalledWith(currentAnnotation);
  });

  describe('deleteLineItemsByAnnotations$', () => {
    it('should call estimateTakeoffFacade.deleteLineItemsByAnnotations method', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const stateService = TestBed.inject(StateService);

      spyOn(estimateTakeoffFacade, 'deleteLineItemsByAnnotations');
      spyOnProperty(stateService, 'featureDevAutomaticFittings$').and.returnValue(of(true));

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
});
