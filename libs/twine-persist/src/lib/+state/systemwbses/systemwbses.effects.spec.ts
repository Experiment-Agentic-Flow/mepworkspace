import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SystemwbsesEffects } from './systemwbses.effects';
import { LoadSystemwbses, SystemwbsesLoaded } from './systemwbses.actions';

describe('SystemwbsesEffects', () => {
  let actions: Observable<any>;
  let effects: SystemwbsesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [SystemwbsesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(SystemwbsesEffects);
  });

  describe('loadSystemwbses$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSystemwbses() });
      expect(effects.loadSystemwbses$).toBeObservable(hot('-a-|', { a: new SystemwbsesLoaded([]) }));
    });
  });
});
