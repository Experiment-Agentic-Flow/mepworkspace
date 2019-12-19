import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { UnitsystemsEffects } from './unitsystems.effects';
import { UnitsystemsFacade } from './unitsystems.facade';

import { unitsystemsQuery } from './unitsystems.selectors';
import { LoadUnitsystems, UnitsystemsLoaded } from './unitsystems.actions';
import { UnitsystemsState, initialStateUnitSystems, unitSystemReducer } from './unitsystems.reducer';
import { UnitSystemDto } from 'apps/twineui/src/app/dto/unitsystem';

interface TestSchema {
  unitsystems: UnitsystemsState;
}

describe('UnitsystemsFacade', () => {
  let facade: UnitsystemsFacade;
  let store: Store<TestSchema>;
  let createUnitsystems;

  beforeEach(() => {
    createUnitsystems = (id: string, name = ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('unitsystems', unitSystemReducer, { initialState: initialStateUnitSystems }),
          EffectsModule.forFeature([UnitsystemsEffects])
        ],
        providers: [UnitsystemsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnitsystemsFacade);
    });
  });
});
