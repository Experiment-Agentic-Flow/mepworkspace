import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { AppconfigEffects } from './appconfig.effects';
import { AppconfigFacade } from './appconfig.facade';

import { appconfigQuery } from './appconfig.selectors';
import { LoadAppconfig, AppconfigLoaded } from './appconfig.actions';
import { AppconfigState, Entity, appConfigInitialState, reducer } from './appconfig.reducer';

interface TestSchema {
  appconfig: AppconfigState;
}

describe('AppconfigFacade', () => {
  let facade: AppconfigFacade;
  let store: Store<TestSchema>;
  let createAppconfig;

  beforeEach(() => {
    createAppconfig = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('appconfig', reducer, { initialState: appConfigInitialState }),
          EffectsModule.forFeature([AppconfigEffects])
        ],
        providers: [AppconfigFacade]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(AppconfigFacade);
    });
  });
});
