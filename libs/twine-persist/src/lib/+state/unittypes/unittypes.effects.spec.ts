import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { UnittypesEffects } from './unittypes.effects';
import { LoadUnittypes, UnittypesLoaded } from './unittypes.actions';

describe('UnittypesEffects', () => {
  let actions: Observable<any>;
  let effects: UnittypesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [UnittypesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(UnittypesEffects);
  });

  xdescribe('loadUnittypes$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadUnittypes() });
      expect(effects.loadUnittypes$).toBeObservable(hot('-a-|', { a: new UnittypesLoaded([]) }));
    });
  });
});
