import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { SummaryEffects } from './summary.effects';
import { SummaryFacade } from './summary.facade';

import { summaryQuery } from './summary.selectors';
import { SummaryState, initialState, summaryReducer } from './summary.reducer';
import { PipingItemsLoaded } from './summary.actions';

interface TestSchema {
  summary: SummaryState;
}

describe('SummaryFacade', () => {
  let facade: SummaryFacade;
  let store: Store<TestSchema>;
  let createPipingItem;

  beforeEach(() => {
    createPipingItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('summary', summaryReducer, { initialState }),
          EffectsModule.forFeature([SummaryEffects])
        ],
        providers: [SummaryFacade]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SummaryFacade);
    });

    describe('Piping items', () => {
      it('loadPipingItems should return empty list with loaded == true', async done => {
        try {
          let list = await readFirst(facade.pipingItems$);
          let isLoaded = await readFirst(facade.pipingItemsLoaded$);

          expect(list.length).toBe(0);
          expect(isLoaded).toBe(false);

          facade.loadPipingItems();

          list = await readFirst(facade.pipingItems$);
          isLoaded = await readFirst(facade.pipingItemsLoaded$);

          expect(list.length).toBe(0);
          expect(isLoaded).toBe(true);

          done();
        } catch (err) {
          done.fail(err);
        }
      });

      it('pipingItems$ should return the piping items; and loaded flag == true', async done => {
        try {
          let list = await readFirst(facade.pipingItems$);
          let isLoaded = await readFirst(facade.pipingItemsLoaded$);

          expect(list.length).toBe(0);
          expect(isLoaded).toBe(false);

          store.dispatch(new PipingItemsLoaded([createPipingItem('item-1'), createPipingItem('item-2')]));

          list = await readFirst(facade.pipingItems$);
          isLoaded = await readFirst(facade.pipingItemsLoaded$);

          expect(list.length).toBe(2);
          expect(isLoaded).toBe(true);

          done();
        } catch (err) {
          done.fail(err);
        }
      });
    });
  });
});
