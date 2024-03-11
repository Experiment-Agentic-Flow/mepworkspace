import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as SinglelinediagramActions from './singlelinediagram.actions';
import { SinglelinediagramEffects } from './singlelinediagram.effects';

describe('SinglelinediagramEffects', () => {
  let actions: Observable<Action>;
  let effects: SinglelinediagramEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [SinglelinediagramEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(SinglelinediagramEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: SinglelinediagramActions.initSinglelinediagram() });

      const expected = hot('-a-|', {
        a: SinglelinediagramActions.loadSinglelinediagramSuccess({ singlelinediagram: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
