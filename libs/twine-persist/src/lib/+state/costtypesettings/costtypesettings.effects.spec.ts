import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CosttypesettingsEffects } from './costtypesettings.effects';
import { LoadCosttypesettings, CosttypesettingsLoaded } from './costtypesettings.actions';

xdescribe('CosttypesettingsEffects', () => {
  let actions: Observable<any>;
  let effects: CosttypesettingsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CosttypesettingsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(CosttypesettingsEffects);
  });

  describe('loadCosttypesettings$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCosttypesettings() });
      //todo: need to pass costtypesettings instead of undefined
      expect(effects.loadCosttypesettings$).toBeObservable(hot('-a-|', { a: new CosttypesettingsLoaded(undefined) }));
    });
  });
});
