import { TestBed } from '@angular/core/testing';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { ActiveCanvasService } from './active.canvas.service';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let annotationSelectionManager: AnnotationSelectionManager;
  let canvasManager: CanvasManager;
  let activeCanvasService: ActiveCanvasService;

  beforeEach(() => {
    annotationSelectionManager = MockService(AnnotationSelectionManager);
    spyOnAllFunctions(annotationSelectionManager);
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);
    activeCanvasService = MockService(ActiveCanvasService);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
    expect(effects).toBeTruthy();
  });

  describe('selectAnnotationsByTakeoffIds$', () => {
    it('should select annotations by takeoff ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByTakeoffIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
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

  describe('activateAutoRenameDrawingTool$', () => {
    it('should activate auto rename drawing tool', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoRenameDrawingTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoRenameDrawingTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        id: 'canvasToolAutoRenameDrawing',
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'Pattern Search',
          source: 'canvasToolAutoRenameDrawing',
          secondarySearchArea: undefined,
        },
      } as CanvasCommand);
    });
  });

  describe('activateAutoCountTool$', () => {
    it('should activate auto count tool', () => {
      let secondarySearchArea: SecondarySearchArea = {
        searchId: 'testId',
        centerX: 0,
        centerY: 0,
        height: 0,
        width: 0,
        orientation: 0,
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoCountTool({ secondarySearchArea }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoCountTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        id: 'canvasToolAutoCountSearch',
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'Pattern Search',
          source: 'canvasToolAutoCountSearch',
          secondarySearchArea: secondarySearchArea,
        },
      } as CanvasCommand);
    });
  });

  describe('activateAutoCountMissedSymbolsTool$', () => {
    it('should activate auto count missed symbol tool', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoCountMissedSymbolsTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoCountMissedSymbolsTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'missingSymbol',
        },
      } as CanvasCommand);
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

    it('should not reset active tool if the active canvas service is not initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('resetActiveTool$', () => {
    it('should reset active tool if the active canvas service is initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });

    it('should not reset active tool if the active canvas service is not initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });
  });
});
