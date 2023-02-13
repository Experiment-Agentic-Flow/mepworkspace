import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEffects } from './shared-graphical-takeoff.effects';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import {
  sharedGraphicalTakeoffReducer,
  SharedGraphicalTakeoffState,
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
} from './shared-graphical-takeoff.reducer';

interface TestSchema {
  sharedGraphicalTakeoff: SharedGraphicalTakeoffState;
}

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;
  let store: Store<TestSchema>;
  const createSharedGraphicalTakeoffEntity = (id: string, name = ''): SharedGraphicalTakeoffEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY, sharedGraphicalTakeoffReducer),
          EffectsModule.forFeature([SharedGraphicalTakeoffEffects]),
        ],
        providers: [SharedGraphicalTakeoffFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allSharedGraphicalTakeoff$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allSharedGraphicalTakeoff$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadSharedGraphicalTakeoffSuccess` to manually update list
     */
    it('allSharedGraphicalTakeoff$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allSharedGraphicalTakeoff$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({
          sharedGraphicalTakeoff: [
            createSharedGraphicalTakeoffEntity('AAA'),
            createSharedGraphicalTakeoffEntity('BBB'),
          ],
        })
      );

      list = await readFirst(facade.allSharedGraphicalTakeoff$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
