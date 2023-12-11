import { TestBed } from '@angular/core/testing';
import * as LayerActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as StyleActions from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { IndustryType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import {
  DrawingsFacade,
  GetDrawingsWithAnnotations,
  SetDrawingHasAnnotations,
  SetDrawingHasNoAnnotations,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { from, NEVER, Observable, of } from 'rxjs';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { CanvasManager } from '../framework/canvas-manager';
import { SharedGraphicalTakeoffEffects } from './shared-graphical-takeoff.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EffectsModule } from '@ngrx/effects';

describe('SharedGraphicalTakeoffEffects', () => {
  let actions: Observable<Action>;
  let effects: SharedGraphicalTakeoffEffects;

  const translocoService = { translate() {} };
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let canvasManager: CanvasManager;
  let estimatesFacade: EstimatesFacade;
  let toastService: MepToastService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationsSaved$: NEVER,
      annotationsDeleted$: NEVER,
      annotationGroups$: NEVER,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      allDrawings$: NEVER,
    });
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        SharedGraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: MepToastService, useValue: toastService },
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });
  });

  describe('init$', () => {
    it('success', () => {
      actions = hot('-a-|', { a: SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff() });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.init$).toBeObservable(
        hot('-a-|', {
          a: SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff: [] }),
        })
      );
    });
  });

  describe('migrateCompanyStyles$', () => {
    it('should dispatch an action to migrate company styles when no job styles are present', () => {
      const JOB_ID = 'job-id';
      actions = hot('-a-|', {
        a: StyleActions.loadJobStylesSuccess({
          payload: [],
          jobId: JOB_ID,
          industry: DiscriminatorIndustry.Electrical,
        }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.migrateCompanyStyles$).toBeObservable(
        hot('-a-|', {
          a: SharedGraphicalTakeoffActions.migrateCompanyStyles({
            jobId: JOB_ID,
            industry: DiscriminatorIndustry.Electrical,
          }),
        })
      );
    });
  });

  describe('copyCompanyStylesToJob$', () => {
    it('should dispatch an action to copy company styles to job when styles migration started', () => {
      const JOB_ID = 'job-id';
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{ id: JOB_ID, industry: IndustryType.Electrical });

      actions = hot('-a-|', {
        a: SharedGraphicalTakeoffActions.migrateCompanyStyles({
          jobId: JOB_ID,
          industry: DiscriminatorIndustry.Electrical,
        }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.copyCompanyStylesToJob$).toBeObservable(
        hot('-a-|', {
          a: StyleActions.copyCompanyStylesToJob({ jobId: 'job-id', industry: IndustryType.Electrical }),
        })
      );
    });
  });

  describe('updateLayerStyles$', () => {
    it('should dispatch an action to update layer styles when company styles have been successfully copied to job', () => {
      const stylesMap = { 'old-style-id': 'new-style-id' };
      const styles = <any>[{ id: '1', jobId: 'job-id' }];

      actions = hot('-a-|', { a: StyleActions.copyCompanyStylesToJobSuccess({ styles, stylesMap }) });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.updateLayerStyles$).toBeObservable(
        hot('-a-|', {
          a: LayerActions.bulkUpdateLayerNodesStyles({ stylesMap }),
        })
      );
    });
  });

  describe('updateAnnotationStyles$', () => {
    it('should dispatch an action to update annotation styles when company styles have been successfully copied to job', () => {
      const jobId = 'job-id';
      const stylesMap = { 'old-style-id': 'new-style-id' };
      const styles = <any>[{ id: '1', jobId: jobId }];

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimateId$ = of(jobId);

      actions = hot('-a-|', { a: StyleActions.copyCompanyStylesToJobSuccess({ styles, stylesMap }) });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.updateAnnotationStyles$).toBeObservable(
        hot('-a-|', {
          a: AnnotationActions.updateAnnotationStyles({ jobId, stylesMap }),
        })
      );
    });
  });

  describe('migrateCompanyStylesSuccess$', () => {
    it('should dispatch an action to indicate migrate styles success when annotations and layers were successfully updated', () => {
      actions = hot('-ab-|', {
        a: AnnotationActions.updateAnnotationStylesSuccess({ updatedAnnotationGroupIds: [], stylesMap: {} }),
        b: LayerActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: [] }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.migrateCompanyStylesSuccess$).toBeObservable(
        hot('--a-|', {
          a: SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess(),
        })
      );
    });
  });

  describe('migrateCompanyStylesFailure$', () => {
    [
      StyleActions.copyCompanyStylesToJobFailure,
      LayerActions.bulkUpdateLayerNodesStylesFailure,
      AnnotationActions.updateAnnotationStylesFailure,
    ].forEach((action) =>
      it(`should dispatch migrate company styles failure and display error toast when ${action.type}`, () => {
        actions = hot('-a-|', { a: action });

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);

        expect(effects.migrateCompanyStylesFailure$).toBeObservable(
          hot('-a-|', {
            a: SharedGraphicalTakeoffActions.migrateCompanyStylesFailure(),
          })
        );
        expect(toastService.error).toHaveBeenCalled();
      })
    );
  });

  describe('ngrxOnInitEffects', () => {
    let store: Store<any>;

    beforeEach(() => {
      store = TestBed.inject(Store);
      spyOn(store, 'dispatch');
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsSaved', () => {
      it('should dispatch SetDrawingHasAnnotations when annotations are saved on a specific drawing', () => {
        annotationsFacade.annotationGroups$ = of([
          { annotations: [{ visible: true } as Annotation] } as AnnotationGroup,
        ]);
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: 'test-drawingId',
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new SetDrawingHasAnnotations('test-drawingId'));
      });

      it('should not dispatch SetDrawingHasAnnotations when annotations saved are not visible', () => {
        annotationsFacade.annotationGroups$ = of([
          { annotations: [{ visible: false } as Annotation] } as AnnotationGroup,
        ]);
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: 'test-drawingId',
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });

      it('should dispatch GetDrawingsWithAnnotations when annotations are saved, but drawing is not known', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: undefined,
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new GetDrawingsWithAnnotations('test-estimateId'));
      });

      it('should not dispatch anything when annotations are saved, but drawing is not known and there are no drawings', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: undefined,
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsDeleted', () => {
      it('should dispatch SetDrawingHasNoAnnotations when annotations are deleted on a specific drawing and it is emptied', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: 'test-drawingId',
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new SetDrawingHasNoAnnotations('test-drawingId'));
      });

      it('should dispatch SetDrawingHasNoAnnotations when remaining annotations are not visible', () => {
        annotationsFacade.annotationGroups$ = of([
          { annotations: [{ visible: false } as Annotation] } as AnnotationGroup,
        ]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: 'test-drawingId',
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new SetDrawingHasNoAnnotations('test-drawingId'));
      });

      it('should not dispatch anything if annotations are deleted on a specific drawing, but drawing is not emptied', () => {
        annotationsFacade.annotationGroups$ = of([
          { annotations: [{ visible: true } as Annotation] } as AnnotationGroup,
        ]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: 'test-drawingId',
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });

      it('should dispatch GetDrawingsWithAnnotations when annotations are deleted, but drawing is not known', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: undefined,
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new GetDrawingsWithAnnotations('test-estimateId'));
      });

      it('should not dispatch anything when annotations are deleted, but drawing is not known and there are no drawings', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: undefined,
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });
  });

  it('restoreAnnotationGroupInCanvas$ should call restoreAnnotationGroup method', () => {
    const annotationGroupId = 'test-group-id';

    const annotationGroup1 = {
      id: annotationGroupId,
      estimateLineItemId: 'test-takeoff-id',
      annotations: [],
    } as AnnotationGroup;

    const annotationGroup2 = {
      id: 'groupId2',
      estimateLineItemId: 'takeoffId2',
      annotations: [],
    } as AnnotationGroup;

    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationGroups$ = of([annotationGroup1, annotationGroup2]);

    actions = hot('a', {
      a: SharedGraphicalTakeoffActions.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
    });

    effects = TestBed.inject(SharedGraphicalTakeoffEffects);

    effects.restoreAnnotationGroupInCanvas$.subscribe();
    getTestScheduler().flush();

    expect(canvasManager.restoreAnnotationGroup).toHaveBeenCalledWith(annotationGroup1);
  });

  it('deleteAnnotationGroupByIdError$ should dispatch restoreAnnotationGroupInCanvas', () => {
    const annotationGroupId = 'test-group-id';

    actions = hot('a', {
      a: AnnotationActions.deleteAnnotationGroupByIdError(annotationGroupId),
    });

    effects = TestBed.inject(SharedGraphicalTakeoffEffects);

    expect(effects.deleteAnnotationGroupByIdError$).toBeObservable(
      hot('a', {
        a: SharedGraphicalTakeoffActions.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
      })
    );
  });

  describe('selectedAnnotationJobStyleChanged$', () => {
    it('should dispatch annotationJobStyleChanged action', () => {
      const selectedStyleId = 'style-id';

      actions = hot('a', {
        a: StyleActions.createJobStyleSuccess({ style: { id: selectedStyleId } as Style }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.selectedAnnotationJobStyleChanged$).toBeObservable(
        hot('a', {
          a: AnnotationActions.annotationJobStyleChanged(selectedStyleId),
        })
      );
    });
  });
});
