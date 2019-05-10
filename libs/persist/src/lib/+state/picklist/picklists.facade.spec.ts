import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { PicklistsEffects } from './picklists.effects';
import { PicklistsFacade } from './picklists.facade';

import { picklistsQuery } from './picklists.selectors';
import { LoadPicklists, PicklistsLoaded } from './picklists.actions';
import { PicklistsState, initialPicklistState, picklistsReducer, SystemSetupViewModel } from './picklists.reducer';
import { MeasurementSystem } from '../estimates/estimates/estimates.reducer';

interface TestSchema {
  picklists: PicklistsState;
}

xdescribe('PicklistsFacade', () => {
  let facade: PicklistsFacade;
  let store: Store<TestSchema>;
  let createPicklists;

  beforeEach(() => {
    createPicklists = (id: string, name = ''): SystemSetupViewModel => ({
      id: id,
      context: null,
      estimateId: null,
      name: name,
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: [],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('picklists', picklistsReducer, { initialState: initialPicklistState }),
          EffectsModule.forFeature([PicklistsEffects])
        ],
        providers: [PicklistsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(PicklistsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allPicklists$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allPicklists$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `PicklistsLoaded` to manually submit list for state management
     */
    it('allPicklists$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allPicklists$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new PicklistsLoaded([createPicklists('AAA'), createPicklists('BBB')]));

        list = await readFirst(facade.allPicklists$);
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
