import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';

import * as DistributionboardActions from './distributionboard.actions';
import { DistributionboardEffects } from './distributionboard.effects';
import { DistributionboardFacade } from './distributionboard.facade';
import { DistributionboardEntity } from './distributionboard.models';
import {
  DISTRIBUTIONBOARD_FEATURE_KEY,
  DistributionboardState,
  initialDistributionboardState,
  distributionboardReducer,
} from './distributionboard.reducer';
import * as DistributionboardSelectors from './distributionboard.selectors';

interface TestSchema {
  distributionboard: DistributionboardState;
}

describe('DistributionboardFacade', () => {
  let facade: DistributionboardFacade;
  let store: Store<TestSchema>;
  const createDistributionboardEntity = (id: string, name = ''): DistributionboardEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(DISTRIBUTIONBOARD_FEATURE_KEY, distributionboardReducer),
          EffectsModule.forFeature([DistributionboardEffects]),
        ],
        providers: [DistributionboardFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(DistributionboardFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allDistributionboard$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allDistributionboard$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadDistributionboardSuccess` to manually update list
     */
    it('allDistributionboard$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allDistributionboard$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        DistributionboardActions.loadDistributionboardSuccess({
          distributionboard: [createDistributionboardEntity('AAA'), createDistributionboardEntity('BBB')],
        })
      );

      list = await readFirst(facade.allDistributionboard$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
