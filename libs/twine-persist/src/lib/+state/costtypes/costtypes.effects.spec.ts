import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CosttypesEffects } from './costtypes.effects';
import { LoadCosttypes, CosttypesLoaded } from './costtypes.actions';


//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('CosttypesEffects', () => {
  let actions: Observable<any>;
  let effects: CosttypesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CosttypesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(CosttypesEffects);
  });

  xdescribe('loadCosttypes$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCosttypes() });
      expect(effects.loadCosttypes$).toBeObservable(hot('-a-|', { a: new CosttypesLoaded([]) }));
    });
  });
});
