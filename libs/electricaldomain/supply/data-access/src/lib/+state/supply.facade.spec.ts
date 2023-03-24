import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';

import * as SupplyActions from './supply.actions';
import { SupplyEffects } from './supply.effects';
import { SupplyFacade } from './supply.facade';
import { SupplyEntity } from './supply.models';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { SUPPLY_FEATURE_KEY, SupplyState, initialSupplyState, supplyReducer } from './supply.reducer';
import * as SupplySelectors from './supply.selectors';
import { SupplyDataAccessConfig } from '../config/supply.config';

interface TestSchema {
  supply: SupplyState;
}

describe('SupplyFacade', () => {
  let facade: SupplyFacade;
  let store: Store<TestSchema>;
  const createSupplyEntity = (id: string, name = '', prjid = ''): SupplyEntity => ({
    supplyId: id,
    projectId: prjid,
    name: name || `name-${id}`,
    currentState: {}
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(SUPPLY_FEATURE_KEY, supplyReducer), EffectsModule.forFeature([SupplyEffects]), HttpClientModule],
        providers: [SupplyFacade, SupplyDataAccessConfig],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(SupplyFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allSupply$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);

      facade.init();

      list = await readFirst(facade.allSupply$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadSupplySuccess` to manually update list
     */
    it('allSupply$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allSupply$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);

      store.dispatch(
        SupplyActions.loadSupplySuccess({
          supply: [createSupplyEntity('AAA'), createSupplyEntity('BBB')],
        })
      );

      list = await readFirst(facade.allSupply$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
