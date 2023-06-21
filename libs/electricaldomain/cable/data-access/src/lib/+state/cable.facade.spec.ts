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
    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await readFirst(facade.isLoaded$);

      facade.init();

      isLoaded = await readFirst(facade.isLoaded$);

      expect(isLoaded).toBe(false);
    });

  });
});