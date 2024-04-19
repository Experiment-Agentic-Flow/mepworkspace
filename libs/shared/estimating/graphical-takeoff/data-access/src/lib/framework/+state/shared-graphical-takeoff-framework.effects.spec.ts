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
        },
      } as CanvasCommand);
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
