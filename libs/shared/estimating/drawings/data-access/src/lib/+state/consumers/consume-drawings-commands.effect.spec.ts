import { TestBed } from '@angular/core/testing';
import { DrawingsCommands } from '@hcworkspace/shared/estimating/drawings/api';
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
    it('should map DrawingsCommands.updateTakeoffByScaleChangeFailed to scaleChangeFailed action', () => {

      actions$ = hot('-a-', { a: DrawingsCommands.updateTakeoffByScaleChangeFailed() });

      const expected = hot('-b-', { b: scaleChangeFailed() });

      expect(effects.scaleChangeFailed$).toBeObservable(expected);
    });
  });
});
