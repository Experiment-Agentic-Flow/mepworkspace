import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { SharedSettingsDataAccessEntity } from './shared-settings.models';
import { SharedSettingsEffects } from './shared-settings.effects';
import { SharedSettingsFacade } from './shared-settings.facade';

import * as SharedSettingsDataAccessSelectors from './shared-settings.selectors';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  UserSettingsState,
  initialState,
  reducer,
} from './shared-settings.reducer';

interface TestSchema {
  sharedSettings: UserSettingsState;
}

describe('SharedSettingsDataAccessFacade', () => {
  let facade: SharedSettingsFacade;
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
          StoreModule.forFeature(SHARED_SETTINGS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([SharedSettingsEffects]),
        ],
        providers: [SharedSettingsFacade],
      })
      class CustomFeatureModule {
      }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {
      }

      TestBed.configureTestingModule({imports: [RootModule]});

      store = TestBed.get(Store);
      facade = TestBed.get(SharedSettingsFacade);
    });
  });
});
