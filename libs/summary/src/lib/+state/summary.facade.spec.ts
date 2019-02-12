import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { SummaryEffects } from './summary.effects';
import { SummaryFacade } from './summary.facade';

import { summaryQuery } from './summary.selectors';
import { LoadSummary, SummaryLoaded } from './summary.actions';
import { SummaryState, Entity, initialState, summaryReducer } from './summary.reducer';

interface TestSchema {
  summary: SummaryState;
}

describe('SummaryFacade', () => {
  let facade: SummaryFacade;
  let store: Store<TestSchema>;
  let createSummary;

  beforeEach(() => {
    createSummary = (id: string, name = ''): Entity => ({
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
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SummaryFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allSummary$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allSummary$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `SummaryLoaded` to manually submit list for state management
     */
    it('allSummary$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allSummary$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new SummaryLoaded([createSummary('AAA'), createSummary('BBB')]));

        list = await readFirst(facade.allSummary$);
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
