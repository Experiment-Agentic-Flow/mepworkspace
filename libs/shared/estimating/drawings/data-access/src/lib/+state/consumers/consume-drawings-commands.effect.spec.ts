import { TestBed } from '@angular/core/testing';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable } from 'rxjs';
import { hot } from 'jest-marbles';
import { ConsumeDrawingsCommandsEffect } from './consume-drawings-commands.effect';
import { scaleChangeFailed, scaleChangeSuccess, selectDrawing } from '../drawings.actions';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('ConsumeDrawingsCommandsEffect', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeDrawingsCommandsEffect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [ConsumeDrawingsCommandsEffect, provideMockActions(() => actions$)],
    }).compileComponents();

    effects = TestBed.inject(ConsumeDrawingsCommandsEffect);
  });

  describe('scaleChangeSuccess$', () => {
    it('should map DrawingCommands.updateTakeoffByScaleChangeSuccess to scaleChangeSuccess action', () => {
      const drawingId = '12345';
      const newScale = { id: 'scale-1', name: 'Scale 1' } as Scale;

      actions$ = hot('-a-', {
        a: DrawingCommands.updateTakeoffByScaleChangeSuccess({ drawingId, newScale }),
      });

      const expected = hot('-b-', {
        b: scaleChangeSuccess({ drawingId, newScale }),
      });

      expect(effects.scaleChangeSuccess$).toBeObservable(expected);
    });
  });

  describe('scaleChangeFailed$', () => {
    it('should map DrawingCommands.updateTakeoffByScaleChangeFailed to scaleChangeFailed action', () => {
      const drawingId = '12345';
      actions$ = hot('-a-', { a: DrawingCommands.updateTakeoffByScaleChangeFailed({ drawingId }) });

      const expected = hot('-b-', { b: scaleChangeFailed({ drawingId }) });

      expect(effects.scaleChangeFailed$).toBeObservable(expected);
    });
  });

  describe('selectDrawing$', () => {
    it('should map DrawingCommands.selectDrawing to selectDrawing action', () => {
      const drawingId = '12345';

      actions$ = hot('-a-', {
        a: DrawingCommands.selectDrawing({ drawingId }),
      });

      const expected = hot('-b-', {
        b: selectDrawing({ drawingId }),
      });

      expect(effects.selectDrawing$).toBeObservable(expected);
    });
  });
});
