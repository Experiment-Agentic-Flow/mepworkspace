import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionboardEffects } from './distributionboard.effects';

describe('DistributionboardEffects', () => {
  let actions: Observable<Action>;
  let effects: DistributionboardEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributionboardEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(DistributionboardEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: DistributionboardActions.initDistributionboard() });

      const expected = hot('-a-|', {
        a: DistributionboardActions.loadDistributionboardSuccess({ distributionboard: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
