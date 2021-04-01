import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { DirectCostsEffects } from './direct-costs.effects';
import * as DirectCostsActions from './direct-costs.actions';

describe('DirectCostsEffects', () => {
  let actions: Observable<any>;
  let effects: DirectCostsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [DirectCostsEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(DirectCostsEffects);
  });

  describe('loadDirectCosts$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: DirectCostsActions.loadDirectCosts() });

      const expected = hot('-a-|', { a: DirectCostsActions.loadDirectCostsSuccess({ directCosts: [] }) });

      expect(effects.loadDirectCosts$).toBeObservable(expected);
    });
  });
});
