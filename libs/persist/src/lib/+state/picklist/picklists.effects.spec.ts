import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { PicklistsEffects } from './picklists.effects';
import { LoadPicklists, PicklistsLoaded } from './picklists.actions';

describe('PicklistsEffects', () => {
  let actions: Observable<any>;
  let effects: PicklistsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [PicklistsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(PicklistsEffects);
  });

  describe('loadPicklists$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadPicklists() });
      expect(effects.loadPicklists$).toBeObservable(hot('-a-|', { a: new PicklistsLoaded([]) }));
    });
  });
});
