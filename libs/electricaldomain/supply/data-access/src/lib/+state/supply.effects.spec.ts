import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as SupplyActions from './supply.actions';
import { SupplyEffects } from './supply.effects';

describe('SupplyEffects', () => {
  let actions: Observable<Action>;
  let effects: SupplyEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [SupplyEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(SupplyEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: SupplyActions.initSupply() });

      const expected = hot('-a-|', { a: SupplyActions.loadSupplySuccess({ supply: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
