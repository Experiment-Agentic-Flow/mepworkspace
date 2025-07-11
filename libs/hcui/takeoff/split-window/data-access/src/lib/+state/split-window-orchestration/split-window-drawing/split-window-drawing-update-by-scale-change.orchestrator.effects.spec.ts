import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';

import { SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects } from './split-window-drawing-update-by-scale-change.orchestrator.effects';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects', () => {
  let effects: SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects;
  let actions$: Observable<Action>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateTakeoffByScaleChangeSuccess$', () => {
    it('should dispatch reloadAnnotationGroups and updateTakeoffByScaleChangeSuccess', () => {
      const drawingId = 'drawing-123';
      const newScale: Scale = {
        id: 'scale-123',
        drawingId,
        name: 'Test Scale',
        multiplier: 1.0,
        height: 100,
        width: 100,
        originalHeight: 100,
        originalWidth: 100
      };

      const action = SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({
        drawingId,
        newScale
      });

      actions$ = hot('-a-', { a: action });

      const expectedAnnotationReload = cold('-b-', {
        b: AnnotationCommands.reloadAnnotationGroups()
      });

      const expectedDrawingCommand = cold('-c-', {
        c: DrawingCommands.updateTakeoffByScaleChangeSuccess({ drawingId, newScale })
      });

      expect(effects.broadcastUpdateTakeoffByScaleChangeSuccess$).toBeObservable(hot('-d-', {
        d: jasmine.arrayContaining([
          AnnotationCommands.reloadAnnotationGroups(),
          DrawingCommands.updateTakeoffByScaleChangeSuccess({ drawingId, newScale })
        ])
      }));
    });
  });

  describe('broadcastUpdateTakeoffByScaleChangeFailed$', () => {
    it('should dispatch updateTakeoffByScaleChangeFailed', () => {
      const drawingId = 'drawing-123';
      const action = SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeFailed({
        drawingId
      });

      actions$ = hot('-a-', { a: action });

      const expected = cold('-b-', {
        b: DrawingCommands.updateTakeoffByScaleChangeFailed({ drawingId })
      });

      expect(effects.broadcastUpdateTakeoffByScaleChangeFailed$).toBeObservable(expected);
    });
  });
});
