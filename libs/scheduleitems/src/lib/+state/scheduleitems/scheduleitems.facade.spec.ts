import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ScheduleitemsEffects } from './scheduleitems.effects';
import { ScheduleitemsFacade } from './scheduleitems.facade';

import { scheduleitemsQuery } from './scheduleitems.selectors';
import { LoadScheduleitems, ScheduleitemsLoaded } from './scheduleitems.actions';
import { ScheduleitemsState, Entity, initialState, reducer } from './scheduleitems.reducer';

interface TestSchema {
  scheduleitems: ScheduleitemsState;
}

describe('ScheduleitemsFacade', () => {
  let facade: ScheduleitemsFacade;
  let store: Store<TestSchema>;
  let createScheduleitems;

  beforeEach(() => {
    createScheduleitems = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('scheduleitems', reducer, { initialState }),
          EffectsModule.forFeature([ScheduleitemsEffects])
        ],
        providers: [ScheduleitemsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(ScheduleitemsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allScheduleitems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allScheduleitems$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `ScheduleitemsLoaded` to manually submit list for state management
     */
    it('allScheduleitems$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allScheduleitems$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new ScheduleitemsLoaded([createScheduleitems('AAA'), createScheduleitems('BBB')]));

        list = await readFirst(facade.allScheduleitems$);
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
