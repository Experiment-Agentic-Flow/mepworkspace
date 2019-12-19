import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { UnitsEffects } from './units.effects';
import { LoadUnits, UnitsLoaded } from './units.actions';

xdescribe('UnitsEffects', () => {
  let actions: Observable<any>;
  let effects: UnitsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [UnitsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(UnitsEffects);
  });

  describe('loadUnits$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadUnits() });
      expect(effects.loadUnits$).toBeObservable(hot('-a-|', { a: new UnitsLoaded([]) }));
    });
  });
});
