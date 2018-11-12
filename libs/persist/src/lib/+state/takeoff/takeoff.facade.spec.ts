import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { TakeoffEffects } from './takeoff.effects';
import { TakeoffFacade } from './takeoff.facade';

import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff, TakeoffLoaded } from './takeoff.actions';
import {
  TakeoffState,
  Entity,
  initialTakeoffState,
  takeoffReducer
} from './takeoff.reducer';

interface TestSchema {
  takeoff: TakeoffState;
}

describe('TakeoffFacade', () => {
  let facade: TakeoffFacade;
  let store: Store<TestSchema>;
  let createTakeoff;

  beforeEach(() => {
    createTakeoff = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('takeoff', takeoffReducer, { initialTakeoffState }),
          EffectsModule.forFeature([TakeoffEffects])
        ],
        providers: [TakeoffFacade]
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
      facade = TestBed.get(TakeoffFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allTakeoff$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allTakeoff$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `TakeoffLoaded` to manually submit list for state management
     */
    it('allTakeoff$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allTakeoff$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new TakeoffLoaded([createTakeoff('AAA'), createTakeoff('BBB')])
        );

        list = await readFirst(facade.allTakeoff$);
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
