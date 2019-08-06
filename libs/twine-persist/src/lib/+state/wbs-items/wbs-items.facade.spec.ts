import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { WbsItemsEffects } from './wbs-items.effects';
import { WbsItemsFacade } from './wbs-items.facade';

import { wbsItemsQuery } from './wbs-items.selectors';
import { LoadWbsItems, WbsItemsLoaded } from './wbs-items.actions';
import { WbsItemsState, Entity, initialStateWbsItems, wbsItemsReducer } from './wbs-items.reducer';

interface TestSchema {
  wbsItems: WbsItemsState;
}

describe('WbsItemsFacade', () => {
  let facade: WbsItemsFacade;
  let store: Store<TestSchema>;
  let createWbsItems;

  beforeEach(() => {
    createWbsItems = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('wbsItems', wbsItemsReducer, { initialState: initialStateWbsItems }),
          EffectsModule.forFeature([WbsItemsEffects])
        ],
        providers: [WbsItemsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(WbsItemsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    xit('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allWbsItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allWbsItems$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `WbsItemsLoaded` to manually submit list for state management
     */
    xit('allWbsItems$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allWbsItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new WbsItemsLoaded([createWbsItems('AAA'), createWbsItems('BBB')]));

        list = await readFirst(facade.allWbsItems$);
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
