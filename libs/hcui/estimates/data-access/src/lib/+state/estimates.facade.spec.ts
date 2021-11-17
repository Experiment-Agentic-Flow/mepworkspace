import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { EstimatesEntity } from './estimates.models';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import * as EstimatesSelectors from './estimates.selectors';
import * as EstimatesActions from './estimates.actions';
import { ESTIMATES_FEATURE_KEY, State, initialState, reducer } from './estimates.reducer';

interface TestSchema {
  estimates: State;
}

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: Store<TestSchema>;
  const createEstimatesEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as EstimatesEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(ESTIMATES_FEATURE_KEY, reducer), EffectsModule.forFeature([EstimatesEffects])],
        providers: [EstimatesFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(EstimatesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allEstimates$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(EstimatesActions.loadEstimates());

        list = await readFirst(facade.allEstimates$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadEstimatesSuccess` to manually update list
     */
    it('allEstimates$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allEstimates$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          EstimatesActions.loadEstimatesSuccess({
            estimates: [createEstimatesEntity('AAA'), createEstimatesEntity('BBB')],
          })
        );

        list = await readFirst(facade.allEstimates$);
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
