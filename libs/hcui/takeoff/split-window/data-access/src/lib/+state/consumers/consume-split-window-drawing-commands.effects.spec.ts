import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { SplitWindowDrawingCommands } from '@hcworkspace/hcui/takeoff/split-window/api';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SplitWindowActions } from '../split-window-drawing.actions';
import { SplitWindowDrawingCommandsEffects } from './consume-split-window-drawing-commands.effects';

describe('SplitWindowDrawingCommandsEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitWindowDrawingCommandsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingCommandsEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowDrawingCommandsEffects);
  });

  describe('updateTakeoffByScaleChange$', () => {
    it('should dispatch updateTakeoffByScaleChange from SplitWindowActions', (done) => {
      const mockPayload = {
        estimateId: 'estimate-id-123',
        scale: { id: 'scale-id-456' } as Scale,
        drawingId: 'drawing-id-789',
        scaleMultiplier: 2.5,
      };

      const sourceAction = SplitWindowDrawingCommands.updateTakeoffByScaleChange(mockPayload);
      const outcomeAction = SplitWindowActions.updateTakeoffByScaleChange(mockPayload);

      actions$ = of(sourceAction);

      effects.updateTakeoffByScaleChange$.subscribe((resultAction) => {
        expect(resultAction).toEqual(outcomeAction);
        done();
      });
    });
  });
});