import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CostLibraryItemsEffects } from './cost-library-items.effects';
import { LoadCostLibraryItems, CostLibraryItemsLoaded } from './cost-library-items.actions';

xdescribe('CostLibraryItemsEffects', () => {
  let actions: Observable<any>;
  let effects: CostLibraryItemsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CostLibraryItemsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(CostLibraryItemsEffects);
  });

  describe('loadCostLibraryItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCostLibraryItems() });
      expect(effects.loadCostLibraryItems$).toBeObservable(hot('-a-|', { a: new CostLibraryItemsLoaded([]) }));
    });
  });
});
