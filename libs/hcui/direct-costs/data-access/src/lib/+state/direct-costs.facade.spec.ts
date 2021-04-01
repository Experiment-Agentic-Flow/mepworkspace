import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { DirectCostsEntity } from './direct-costs.models';
import { DirectCostsEffects } from './direct-costs.effects';
import { DirectCostsFacade } from './direct-costs.facade';

import * as DirectCostsSelectors from './direct-costs.selectors';
import * as DirectCostsActions from './direct-costs.actions';
import { DIRECT_COSTS_FEATURE_KEY, State, initialState, reducer } from './direct-costs.reducer';

interface TestSchema {
  directCosts: State;
}

describe('DirectCostsFacade', () => {
  let facade: DirectCostsFacade;
  let store: Store<TestSchema>;
  const createDirectCostsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DirectCostsEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(DIRECT_COSTS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([DirectCostsEffects]),
        ],
        providers: [DirectCostsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(DirectCostsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allDirectCosts$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(DirectCostsActions.loadDirectCosts());

        list = await readFirst(facade.allDirectCosts$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadDirectCostsSuccess` to manually update list
     */
    it('allDirectCosts$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allDirectCosts$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          DirectCostsActions.loadDirectCostsSuccess({
            directCosts: [createDirectCostsEntity('AAA'), createDirectCostsEntity('BBB')],
          })
        );

        list = await readFirst(facade.allDirectCosts$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
