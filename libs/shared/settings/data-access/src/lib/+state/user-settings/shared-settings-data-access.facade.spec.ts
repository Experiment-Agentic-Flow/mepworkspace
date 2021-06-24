import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { SharedSettingsDataAccessEntity } from './shared-settings-data-access.models';
import { SharedSettingsDataAccessEffects } from './shared-settings-data-access.effects';
import { SharedSettingsDataAccessFacade } from './shared-settings-data-access.facade';

import * as SharedSettingsDataAccessSelectors from './shared-settings-data-access.selectors';
import * as SharedSettingsDataAccessActions from './shared-settings-data-access.actions';
import {
  SHARED_SETTINGS_DATA_ACCESS_FEATURE_KEY,
  State,
  initialState,
  reducer,
} from './shared-settings-data-access.reducer';

interface TestSchema {
  sharedSettingsDataAccess: State;
}

describe('SharedSettingsDataAccessFacade', () => {
  let facade: SharedSettingsDataAccessFacade;
  let store: Store<TestSchema>;
  const createSharedSettingsDataAccessEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SharedSettingsDataAccessEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SHARED_SETTINGS_DATA_ACCESS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([SharedSettingsDataAccessEffects]),
        ],
        providers: [SharedSettingsDataAccessFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SharedSettingsDataAccessFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allSharedSettingsDataAccess$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(SharedSettingsDataAccessActions.loadSharedSettingsDataAccess());

        list = await readFirst(facade.allSharedSettingsDataAccess$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadSharedSettingsDataAccessSuccess` to manually update list
     */
    it('allSharedSettingsDataAccess$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allSharedSettingsDataAccess$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          SharedSettingsDataAccessActions.loadSharedSettingsDataAccessSuccess({
            sharedSettingsDataAccess: [
              createSharedSettingsDataAccessEntity('AAA'),
              createSharedSettingsDataAccessEntity('BBB'),
            ],
          })
        );

        list = await readFirst(facade.allSharedSettingsDataAccess$);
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
