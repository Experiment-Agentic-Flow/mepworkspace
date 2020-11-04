import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { HangersEffects } from './hangers-initialize.effects';
import * as HangersActions from './hangers-start.actions';

describe('HangersEffects', () => {
  let actions: Observable<any>;
  let effects: HangersEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [HangersEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()]
    });

    effects = TestBed.get(HangersEffects);
  });

  describe('loadHangers$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: HangersActions.loadHangers() });

      const expected = hot('-a-|', { a: HangersActions.loadHangersSuccess({ hangers: [] }) });

      expect(effects.loadHangers$).toBeObservable(expected);
    });
  });
});
