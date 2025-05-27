import { Actions } from '@ngrx/effects';
import { SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects } from './split-window-takeoff-update-by-scale-change.orchestrator.effects';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { hot } from 'jest-marbles';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects', () => {
  let effects: SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects;
  let actions$: Actions;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateTakeoffByScaleChange$', () => {
    it('should call TakeoffOrchestratorActions.updateTakeoffByScaleChange', () => {
      const scaleInfo = {
        scale: (<any>{ id: 'ScaleId' }) as Scale,
        drawingId: 'drawingId1',
        scaleMultiplier: 2,
      };
      const estimateId = 'estimateId1';

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChange({
          estimateId,
          scale: scaleInfo.scale,
          drawingId: scaleInfo.drawingId,
          scaleMultiplier: scaleInfo.scaleMultiplier,
        }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId,
            newScale: scaleInfo.scale,
            drawingId: scaleInfo.drawingId,
            scaleMultiplierRatio: scaleInfo.scaleMultiplier,
          },
        }),
      });

      expect(effects.broadcastUpdateTakeoffByScaleChange$).toSatisfyOnFlush(() => {
        expect(effects.broadcastUpdateTakeoffByScaleChange$).toBeObservable(expected);
      });
    });
  });
});
