import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as LayerActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as StyleActions from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup, WorkspaceDetailScale } from '@hcworkspace/shared/estimating/annotations/model';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  DrawingsFacade,
  getDrawingsWithAnnotations,
  setDrawingHasAnnotations,
  setDrawingHasNoAnnotations,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  SharedGraphicalTakeoffCommands,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, from, NEVER, Observable, of } from 'rxjs';
import { CanvasManager } from '../framework/canvas-manager';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEffects } from './shared-graphical-takeoff.effects';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';

describe('SharedGraphicalTakeoffEffects', () => {
  let actions: Observable<Action>;
  let effects: SharedGraphicalTakeoffEffects;

  const translocoService = { translate() {} };
  let annotationsFacade: AnnotationsFacade;
  let autoCountFacade: AutocountFacade;
  let drawingsFacade: DrawingsFacade;
  let canvasManager: CanvasManager;
  let estimatesFacade: EstimatesFacade;
  let toastService: MepToastService;
  let autoRenameApi: AutoRenameApi;
  let layersFacade: LayersFacade;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationsSaved$: NEVER,
      annotationsDeleted$: NEVER,
      annotationGroups$: NEVER,
      selectedAnnotationGroups: signal([]),
    });
    spyOnAllFunctions(annotationsFacade);

    autoCountFacade = MockService(AutocountFacade, {
      resultsToReviewOnDrawing$: NEVER,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings$: NEVER,
    });
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    autoRenameApi = MockService(AutoRenameApi);
    spyOnAllFunctions(autoRenameApi);

    layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get isInitializedCanvasManager() {
        return signal(false);
      },
      takeoffQtyOrLinkChanged$: EMPTY,
      get takeoffInProgress() {
        return signal(null);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        SharedGraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutocountFacade, useValue: autoCountFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: MepToastService, useValue: toastService },
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });
  });

  describe('migrateCompanyStyles$', () => {
    it('should dispatch an action to migrate company styles when no job styles are present', () => {
      const JOB_ID = 'job-id';
      actions = hot('-a-|', {
        a: StyleActions.loadJobStylesSuccess({
          payload: [],
          jobId: JOB_ID,
          industry: Industry.Electrical,
        }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.migrateCompanyStyles$).toBeObservable(
        hot('-a-|', {
          a: SharedGraphicalTakeoffActions.migrateCompanyStyles({
            jobId: JOB_ID,
            industry: Industry.Electrical,
          }),
        })
      );
    });
  });

  describe('copyCompanyStylesToJob$', () => {
    it('should dispatch an action to copy company styles to job when styles migration started', () => {
      const JOB_ID = 'job-id';
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{ id: JOB_ID, industry: Industry.Electrical });

      actions = hot('-a-|', {
        a: SharedGraphicalTakeoffActions.migrateCompanyStyles({
          jobId: JOB_ID,
          industry: Industry.Electrical,
        }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.copyCompanyStylesToJob$).toBeObservable(
        hot('-a-|', {
          a: StyleActions.copyCompanyStylesToJob({ jobId: 'job-id', industry: Industry.Electrical }),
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
        expect(effects.migrateCompanyStylesFailure$).toSatisfyOnFlush(() => {
          expect(toastService.error).toHaveBeenCalled();
        });
      })
    );
  });

  describe('ngrxOnInitEffects', () => {
    let store: Store<any>;

    beforeEach(() => {
      store = TestBed.inject(Store);
      jest.spyOn(store, 'dispatch');
    });

    describe('clearTakeoffInProgressOnTakeoffQtyChanged', () => {
      it('should clear takeoff in progress when takeoff is the takeoff is the in-progress one', () => {
        sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$ = of({ takeoffIds: ['takeoff-id'] });
        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          takeoffId: 'takeoff-id',
        } as TakeoffInProgress);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(true);
      });

      it('should not clear takeoff in progress if the modified takeoff is not the in-progress one', () => {
        sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$ = of({ takeoffIds: ['next-takeoff-id'] });
        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          takeoffId: 'takeoff-id',
        } as TakeoffInProgress);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(sharedGraphicalTakeoffFacade.cancelRun).not.toHaveBeenCalled();
      });
    });

    describe('drawResultsToReviewOnDrawing', () => {
      it('should do nothing if canvas manager is not initialized', () => {
        autoCountFacade.resultsToReviewOnDrawing$ = of({
          searchId: 'search-id',
          matches: [],
          addingMissedSymbols: false,
        });
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager').mockReturnValue(false);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(canvasManager.removeReviewAnnotations).not.toHaveBeenCalled();
        expect(canvasManager.drawReviewResults).not.toHaveBeenCalled();
      });

      it('should draw review results and remove review annotations', () => {
        autoCountFacade.resultsToReviewOnDrawing$ = of({
          searchId: 'search-id',
          matches: [],
          addingMissedSymbols: false,
        });
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager').mockReturnValue(true);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(canvasManager.removeReviewAnnotations).toHaveBeenCalled();
        expect(canvasManager.drawReviewResults).toHaveBeenCalledWith({
          searchId: 'search-id',
          matches: [],
          addingMissedSymbols: false,
        });
      });

      it('should remove review annotations', () => {
        autoCountFacade.resultsToReviewOnDrawing$ = of(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager').mockReturnValue(true);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(canvasManager.removeReviewAnnotations).toHaveBeenCalled();
        expect(canvasManager.drawReviewResults).not.toHaveBeenCalled();
      });
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsSaved', () => {
      it('should dispatch setDrawingHasAnnotations when annotations are saved on a specific drawing', () => {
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

        expect(store.dispatch).toHaveBeenCalledWith(setDrawingHasAnnotations({ drawingId: 'test-drawingId' }));
      });

      it('should not dispatch setDrawingHasAnnotations when annotations saved are not visible', () => {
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

      it('should dispatch getDrawingsWithAnnotations when annotations are saved, but drawing is not known', () => {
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
        drawingsFacade.allActiveDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(getDrawingsWithAnnotations({ estimateId: 'test-estimateId' }));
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
        drawingsFacade.allActiveDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsDeleted', () => {
      it('should dispatch setDrawingHasNoAnnotations when annotations are deleted on a specific drawing and it is emptied', () => {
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

        expect(store.dispatch).toHaveBeenCalledWith(setDrawingHasNoAnnotations({ drawingId: 'test-drawingId' }));
      });

      it('should dispatch setDrawingHasNoAnnotations when remaining annotations are not visible', () => {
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

        expect(store.dispatch).toHaveBeenCalledWith(setDrawingHasNoAnnotations({ drawingId: 'test-drawingId' }));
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

      it('should dispatch getDrawingsWithAnnotations when annotations are deleted, but drawing is not known', () => {
        annotationsFacade.annotationGroups$ = of([{} as AnnotationGroup]);
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: undefined,
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allActiveDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(getDrawingsWithAnnotations({ estimateId: 'test-estimateId' }));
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
        drawingsFacade.allActiveDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });
  });

  [
    SharedGraphicalTakeoffActions.restoreAnnotationGroupInCanvas,
    SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas,
  ].forEach((annotationAction) => {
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
        a: annotationAction({ groupId: annotationGroupId }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.restoreAnnotationGroupInCanvas$).toSatisfyOnFlush(() => {
        expect(canvasManager.restoreAnnotationGroup).toHaveBeenCalledWith(annotationGroup1);
      });
    });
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
    it('should dispatch annotationJobStyleChanged action', (done) => {
      const selectedStyleId = 'style-id';

      const selectedAnnotationGroups = signal([
        { id: 'group-id-1', annotations: [{ styleId: 'old-style-id' }] } as AnnotationGroup,
      ]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);

      jest.spyOn(annotationsFacade, 'scheduleAnnotationGroupsUpdate').mockImplementationOnce((groups, update) => {
        expect(groups).toEqual(selectedAnnotationGroups());

        update(groups[0]);
        expect(groups[0].annotations[0].styleId).toBe(selectedStyleId);

        done();
      });

      actions = of(StyleActions.createJobStyleSuccess({ style: { id: selectedStyleId } as Style }));
      effects = TestBed.inject(SharedGraphicalTakeoffEffects);
      effects.selectedAnnotationJobStyleChanged$.subscribe();
    });
  });

  describe('annotationWorkspaceDetailScaleChanged$', () => {
    it('should update detail scale on selected annotations groups', () => {
      const selectedAnnotationGroups: AnnotationGroup[] = [
        { id: 'group-id-1' } as AnnotationGroup,
        { id: 'group-id-2' } as AnnotationGroup,
      ];
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.selectedAnnotationGroups$ = of(selectedAnnotationGroups);

      const detailScale = { id: '1', name: '1: 100' } as WorkspaceDetailScale;
      actions = hot('a', { a: AnnotationActions.annotationWorkspaceDetailScaleChanged(detailScale) });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);
      expect(effects.annotationWorkspaceDetailScaleChanged$).toSatisfyOnFlush(() => {
        expect(canvasManager.updateObjectDetailScale).toHaveBeenCalledWith({
          groupId: 'group-id-1',
          detailScale,
        });
      });
    });
  });
});
