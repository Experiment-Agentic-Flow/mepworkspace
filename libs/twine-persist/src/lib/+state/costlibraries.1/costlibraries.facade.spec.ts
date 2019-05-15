import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { CostLibrariesEffects } from './costlibraries.effects';
import { CostLibrariesFacade } from './costlibraries.facade';

import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CostLibrariesLoaded } from './costlibraries.actions';
import { CostLibrariesState, CostLibrary, initialState, costLibrariesReducer } from './costlibraries.reducer';
import { HttpClientModule } from "@angular/common/http"

interface TestSchema {
  costlibraries: CostLibrariesState;
}

describe(CostLibrariesFacade.name, () => {
  let facade: CostLibrariesFacade;
  let store: Store<TestSchema>;
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = ''): CostLibrary => ({
      id,
      name: name || `name-${id}`
    });
  });

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  xdescribe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('costlibraries', costLibrariesReducer, { initialState }),
          EffectsModule.forFeature([CostLibrariesEffects])
        ],
        providers: [CostLibrariesFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CostLibrariesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allCostlibraries$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allCostlibraries$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CostlibrariesLoaded` to manually submit list for state management
     */
    it('allCostlibraries$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCostlibraries$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new CostLibrariesLoaded([createCostlibraries('AAA'), createCostlibraries('BBB')]));

        list = await readFirst(facade.allCostlibraries$);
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
