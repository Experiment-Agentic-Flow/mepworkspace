import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { LineItemsEffects } from './line-items.effects';
import { LineItemsFacade } from './line-items.facade';

import { lineItemsQuery } from './line-items.selectors';
import { LoadLineItems, LineItemsLoaded } from './line-items.actions';
import {
  LineItemsState,
  LineItems,
  tickSheetInitialState as lineItemsInitialState,
  lineItemsReducer
} from './line-items.reducer';

interface TestSchema {
  lineItems: LineItemsState;
}

describe('LineItemsFacade', () => {
  let facade: LineItemsFacade;
  let store: Store<TestSchema>;
  let createLineItems;

  beforeEach(() => {
    createLineItems = (id: string, name = ''): LineItems => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('lineItems', lineItemsReducer, {
            initialState: lineItemsInitialState
          }),
          EffectsModule.forFeature([LineItemsEffects])
        ],
        providers: [LineItemsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(LineItemsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allLineItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allLineItems$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `LineItemsLoaded` to manually submit list for state management
     */
    it('allLineItems$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allLineItems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new LineItemsLoaded([createLineItems('AAA'), createLineItems('BBB')])
        );

        list = await readFirst(facade.allLineItems$);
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
