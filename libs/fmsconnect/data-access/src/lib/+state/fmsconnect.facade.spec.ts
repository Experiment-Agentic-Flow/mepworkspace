import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';

import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectEffects } from './fmsconnect.effects';
import { FmsconnectFacade } from './fmsconnect.facade';
import { FmsconnectEntity } from './fmsconnect.models';
import {
  FMSCONNECT_FEATURE_KEY,
  FmsconnectState,
  initialFmsconnectState,
  fmsconnectReducer,
} from './fmsconnect.reducer';
import * as FmsconnectSelectors from './fmsconnect.selectors';

interface TestSchema {
  fmsconnect: FmsconnectState;
}

describe('FmsconnectFacade', () => {
  let facade: FmsconnectFacade;
  let store: Store<TestSchema>;
  const createFmsconnectEntity = (id: string, name = ''): FmsconnectEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(FMSCONNECT_FEATURE_KEY, fmsconnectReducer),
          EffectsModule.forFeature([FmsconnectEffects]),
        ],
        providers: [FmsconnectFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(FmsconnectFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allFmsconnect$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allFmsconnect$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadFmsconnectSuccess` to manually update list
     */
    it('allFmsconnect$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allFmsconnect$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        FmsconnectActions.loadFmsconnectSuccess({
          fmsconnect: [createFmsconnectEntity('AAA'), createFmsconnectEntity('BBB')],
        })
      );

      list = await readFirst(facade.allFmsconnect$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
