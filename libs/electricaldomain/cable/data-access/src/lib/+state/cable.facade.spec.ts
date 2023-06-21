import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';

import * as CableActions from './cable.actions';
import { CableEffects } from './cable.effects';
import { CableFacade } from './cable.facade';
import { CableEntity } from './cable.models';
import { CABLE_FEATURE_KEY, CableState, initialCableState, cableReducer } from './cable.reducer';
import * as CableSelectors from './cable.selectors';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';
import { Observable } from 'rxjs';

interface TestSchema {
  cable: CableState;
}

describe('CableFacade', () => {
  let facade: CableFacade;
  let store: Store<TestSchema>;
  const createCableEntity = (id: string, name = ''): CableEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(CABLE_FEATURE_KEY, cableReducer), EffectsModule.forFeature([CableEffects]), HttpClientModule],
        providers: [CableFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule, HttpClientModule],
        providers:[CableDataAccessConfig]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(CableFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allCable$);
      let isLoaded = await readFirst(facade.loaded$);

      facade.init();

      list = await readFirst(facade.allCable$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadCableSuccess` to manually update list
     */
    it('allCable$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allCable$);
      let isLoaded = await readFirst(facade.loaded$);

      store.dispatch(
        CableActions.loadCableSuccess({
          cable: [createCableEntity('AAA'), createCableEntity('BBB')],
        })
      );

      list = await readFirst(facade.allCable$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});