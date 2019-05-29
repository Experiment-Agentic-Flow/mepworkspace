import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { CostLibraryItemsEffects } from './cost-library-items.effects';
import { CostLibraryItemsFacade } from './cost-library-items.facade';

import { costLibraryItemsQuery } from './cost-library-items.selectors';
import { LoadCostLibraryItems, CostLibraryItemsLoaded } from './cost-library-items.actions';
import { CostLibraryItemsState, costLibraryItemsReducer } from './cost-library-items.reducer';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { initialState } from '../costlibraries/costlibraries.reducer';

interface TestSchema {
  costLibraryItems: CostLibraryItemsState;
}

xdescribe('CostLibraryItemsFacade', () => {
  let facade: CostLibraryItemsFacade;
  let store: Store<TestSchema>;
  let createCostLibraryItems;

  beforeEach(() => {
    createCostLibraryItems = (id: string, name = ''): ItemDto => ({
      id: "fake_itemid",
      libraryId: "fake-libraryid",
      description: "fake-description",
      code: "fake-code",
      takeoffUnit: "fake-unit",
      partNumber: "fake-part",
      priceCode: "fake-price-code",
      note: "fake-note",
      isAssemblyHeader: false,
      formulaId: "fake-formulaid",
      costs: {},
      workBreakdownIds: {}
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('costLibraryItems', costLibraryItemsReducer, { initialState }),
          EffectsModule.forFeature([CostLibraryItemsEffects])
        ],
        providers: [CostLibraryItemsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CostLibraryItemsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allCostLibraryItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allCostLibraryItems$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CostLibraryItemsLoaded` to manually submit list for state management
     */
    it('allCostLibraryItems$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCostLibraryItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new CostLibraryItemsLoaded([createCostLibraryItems('AAA'), createCostLibraryItems('BBB')]));

        list = await readFirst(facade.allCostLibraryItems$);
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
