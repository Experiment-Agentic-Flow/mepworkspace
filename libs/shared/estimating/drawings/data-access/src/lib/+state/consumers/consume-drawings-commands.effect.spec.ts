import { TestBed } from '@angular/core/testing';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable } from 'rxjs';
import { hot } from 'jest-marbles';
import { ConsumeDrawingsCommandsEffect } from './consume-drawings-commands.effect';
import { scaleChangeFailed } from '../drawings.actions';

describe('ConsumeDrawingsCommandsEffect', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeDrawingsCommandsEffect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        ConsumeDrawingsCommandsEffect,
        provideMockActions(() => actions$),
      ],
    }).compileComponents();

    effects = TestBed.inject(ConsumeDrawingsCommandsEffect);
  });

  describe('scaleChangeFailed$', () => {
    it('should map DrawingCommands.updateTakeoffByScaleChangeFailed to scaleChangeFailed action', () => {

      const drawingId = '12345';
      actions$ = hot('-a-', { a: DrawingCommands.updateTakeoffByScaleChangeFailed({ drawingId }) });

      const expected = hot('-b-', { b: scaleChangeFailed({ drawingId }) });

      expect(effects.scaleChangeFailed$).toBeObservable(expected);
    });
  });
});
