import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/angular/testing';

import { EstimatesEffects } from './estimates.effects';
import { LoadEstimates, EstimatesLoaded } from './estimates.actions';

xdescribe('EstimatesEffects', () => {
  let actions: Observable<any>;
  let effects: EstimatesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [EstimatesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoaded([]) }));
    });
  });
});
