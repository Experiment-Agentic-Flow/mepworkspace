import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { UnitsystemsEffects } from './unitsystems.effects';
import { LoadUnitsystems, UnitsystemsLoaded } from './unitsystems.actions';

describe('UnitsystemsEffects', () => {
  let actions: Observable<any>;
  let effects: UnitsystemsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [UnitsystemsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(UnitsystemsEffects);
  });

  xdescribe('loadUnitsystems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadUnitsystems() });
      expect(effects.loadUnitsystems$).toBeObservable(hot('-a-|', { a: new UnitsystemsLoaded([]) }));
    });
  });
});
