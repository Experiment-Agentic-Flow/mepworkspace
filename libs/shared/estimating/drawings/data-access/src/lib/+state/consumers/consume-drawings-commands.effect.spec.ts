import { TestBed } from '@angular/core/testing';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { selectDrawing } from '../drawings.actions';
import { ConsumeDrawingsCommandsEffect } from './consume-drawings-commands.effect';

describe('ConsumeDrawingsCommandsEffect', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeDrawingsCommandsEffect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [ConsumeDrawingsCommandsEffect, provideMockActions(() => actions$)],
    }).compileComponents();

    effects = TestBed.inject(ConsumeDrawingsCommandsEffect);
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
