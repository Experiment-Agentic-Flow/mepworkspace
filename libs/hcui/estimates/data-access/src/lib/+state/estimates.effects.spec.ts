import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { EstimatesEffects } from './estimates.effects';
import * as EstimatesActions from './estimates.actions';

describe('EstimatesEffects', () => {
  let actions: Observable<any>;
  let effects: EstimatesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [EstimatesEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: EstimatesActions.loadEstimates() });

      const expected = hot('-a-|', { a: EstimatesActions.loadEstimatesSuccess({ estimates: [] }) });

      expect(effects.loadEstimates$).toBeObservable(expected);
    });
  });
});
