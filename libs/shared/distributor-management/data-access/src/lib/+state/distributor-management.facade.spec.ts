import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { DistributorManagementEntity } from './distributor-management.models';
import { DistributorManagementEffects } from './distributor-management.effects';
import { DistributorManagementFacade } from './distributor-management.facade';

import * as DistributorManagementSelectors from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';
import { DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, State, initialState, reducer } from './distributor-management.reducer';

interface TestSchema {
  distributorManagement: State;
}

describe('DistributorManagementFacade', () => {
  let facade: DistributorManagementFacade;
  let store: Store<TestSchema>;
  const createDistributorManagementEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as DistributorManagementEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY, reducer),
          EffectsModule.forFeature([DistributorManagementEffects]),
        ],
        providers: [DistributorManagementFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(DistributorManagementFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allDistributorManagement$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(DistributorManagementActions.loadDistributorManagement());

        list = await readFirst(facade.allDistributorManagement$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadDistributorManagementSuccess` to manually update list
     */
    it('allDistributorManagement$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allDistributorManagement$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          DistributorManagementActions.loadDistributorManagementSuccess({
            distributorManagement: [createDistributorManagementEntity('AAA'), createDistributorManagementEntity('BBB')],
          })
        );

        list = await readFirst(facade.allDistributorManagement$);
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
