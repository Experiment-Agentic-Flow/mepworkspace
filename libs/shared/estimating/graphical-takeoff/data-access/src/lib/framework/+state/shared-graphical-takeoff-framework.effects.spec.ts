import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let annotationsApi: AnnotationsApi;
  let annotationSelectionManager: AnnotationSelectionManager;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get selectedAnnotationGroups$() {
        return EMPTY;
      },
      get currentAnnotation$() {
        return EMPTY;
      },
      get annotationGroups$() {
        return EMPTY;
      },
      getDrawingIdsByTakeoffIds: jasmine.createSpy('annotationsApi.getDrawingIdsByTakeoffIds'),
    });

    annotationSelectionManager = MockService(AnnotationSelectionManager);
    spyOnAllFunctions(annotationSelectionManager);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingsApi = MockService(DrawingsApi, {
      get activeDrawingScale$() {
        return EMPTY;
      },
      get allActiveDrawings$() {
        return EMPTY;
      },
      selectDrawing: jasmine.createSpy('drawingsApi.selectDrawing'),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
      get annotationsLoaded$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
  });

  beforeEach(() => {
    DisconnectUtils.isDisconnectIsActive = false;
    PolarUtils.override = false;
    UncountUtils.isUncountedIsActive = false;
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
    expect(effects).toBeTruthy();
  });

  describe('selectAnnotationsByTakeoffIds$', () => {
    describe('when annotations exist on the current drawing', () => {
      it('should select annotations by takeoff ids on canvas', fakeAsync(() => {
        const takeoffIds = ['1', '2'];
        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds, isExternal: false }),
        });

        spyOnProperty(annotationsApi, 'annotationGroups$', 'get').and.returnValue(
          of([{ estimateLineItemId: '1' } as AnnotationGroup, { estimateLineItemId: '2' } as AnnotationGroup])
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        effects.selectAnnotationsByTakeoffIds$.subscribe();

        getTestScheduler().flush();

        tick();

        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledOnceWith(takeoffIds, false);
      }));
    });

    describe("when annotations doesn't exist on the current drawing", () => {
      beforeEach(() => {
        spyOnProperty(annotationsApi, 'annotationGroups$', 'get').and.returnValue(of([]));
      });

      it('should NOT select annotations by takeoff ids on canvas if returned drawingIds are not from current job', fakeAsync(() => {
        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
        });

        (annotationsApi.getDrawingIdsByTakeoffIds as jasmine.Spy).and.resolveTo(['drawingId-from different-job']);
        spyOnProperty(drawingsApi, 'allActiveDrawings$', 'get').and.returnValue(of([{ id: 'drawingId' } as Drawing]));
        spyOnProperty(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').and.returnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'>)
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        effects.selectAnnotationsByTakeoffIds$.subscribe();

        getTestScheduler().flush();

        tick();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      }));

      it('should not select annotations by takeoff ids on canvas if annotations are not loaded on canvas', fakeAsync(() => {
        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
        });

        (annotationsApi.getDrawingIdsByTakeoffIds as jasmine.Spy).and.resolveTo(['drawingId']);
        spyOnProperty(drawingsApi, 'allActiveDrawings$', 'get').and.returnValue(of([{ id: 'drawingId' } as Drawing]));
        spyOnProperty(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').and.returnValue(EMPTY);

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        effects.selectAnnotationsByTakeoffIds$.subscribe();

        getTestScheduler().flush();

        tick();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      }));

      it('should select annotations by takeoff ids on canvas', fakeAsync(() => {
        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
        });

        (annotationsApi.getDrawingIdsByTakeoffIds as jasmine.Spy).and.resolveTo(['drawingId']);
        spyOnProperty(drawingsApi, 'allActiveDrawings$', 'get').and.returnValue(of([{ id: 'drawingId' } as Drawing]));
        spyOnProperty(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').and.returnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'>)
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        effects.selectAnnotationsByTakeoffIds$.subscribe();

        getTestScheduler().flush();

        tick();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
      }));
    });
  });

  describe('selectAnnotationsByGroupIds$', () => {
    it('should select annotations by group ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByGroupIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['1', '2'], false);
    });
  });

  describe('drawSearchResults$', () => {
    it('should draw search results', () => {
      const resultsToDraw: ResultsToDraw = {
        searchId: 'testId',
        matches: [],
        addingMissedSymbols: false,
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.drawSearchResults$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  describe('getExistingCounts$', () => {
    it('should get existing counts', () => {
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      const counts = [{ centerX: 5 }] as Count[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations }),
      });
      canvasManager.getExistingCounts = jasmine.createSpy().and.returnValue(counts);
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.getExistingCounts$).toBeObservable(
        hot('-a', { a: SharedGraphicalTakeoffActions.getExistingCountsResults({ counts }) })
      );
    });
  });

  describe('copy$', () => {
    it('should copy', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.copy(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.copy$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.copy).toHaveBeenCalled();
    });
  });

  describe('paste$', () => {
    it('should paste', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.paste(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.paste$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.paste).toHaveBeenCalled();
    });
  });

  describe('undoInRun$', () => {
    it('should undo in run', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.undoInRun(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.undoInRun$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.undoInRun).toHaveBeenCalled();
    });
  });

  describe('cancelRun$', () => {
    it('should cancel the run', () => {
      const isExternal = true;
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.cancelRun({ isExternal }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.cancelRun$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(isExternal);
    });
  });

  describe('uncountAnnotation$', () => {
    it('should set is uncounted active to true', () => {
      UncountUtils.isUncountedIsActive = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.uncountAnnotation(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.uncountAnnotation$.subscribe();

      getTestScheduler().flush();

      expect(UncountUtils.isUncountedIsActive).toBeTrue();
    });
  });

  describe('disconnect$', () => {
    it('should set DisconnectUtils.isDisconnectIsActive to true', () => {
      expect(DisconnectUtils.isDisconnectIsActive).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.disconnect(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.disconnect$.subscribe();

      getTestScheduler().flush();

      expect(DisconnectUtils.isDisconnectIsActive).toBeTrue();
    });
  });

  describe('togglePolarOverride$', () => {
    it('should set polar override to true', () => {
      expect(PolarUtils.override).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.togglePolarOverride(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.togglePolarOverride$.subscribe();

      getTestScheduler().flush();

      expect(PolarUtils.override).toBeTrue();
    });
  });

  describe('toggleAddersAndElevations$', () => {
    it('should not call canvasManager.toggleAddersAndElevations if the active drawing scale is Isometric', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.NoScale,
        } as Scale)
      );

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
    });

    it('should not call canvasManager.toggleAddersAndElevations if the active tool is not length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );

      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.arrow })
      );

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
    });

    it('should call canvasManager.toggleAddersAndElevations if the active drawing scale is not Isometric and the active tool is length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );

      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.lengthTakeoff })
      );

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
    });
  });
});
