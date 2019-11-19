import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { UnittypesEffects } from './unittypes.effects';
import { UnittypesFacade } from './unittypes.facade';

import { unittypesQuery } from './unittypes.selectors';
import { LoadUnittypes, UnittypesLoaded } from './unittypes.actions';
import { UnittypesState, initialStateUnitType, unitTypeReducer } from './unittypes.reducer';
import { UnitTypeDto } from 'apps/twineui/src/app/dto/unittype';

interface TestSchema {
  unittypes: UnittypesState;
}

describe('UnittypesFacade', () => {
  let facade: UnittypesFacade;
  let store: Store<TestSchema>;
  let createUnittypes;

  beforeEach(() => {
    createUnittypes = (id: string, name = '', iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      iconName
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('unittypes', unitTypeReducer, { initialState: initialStateUnitType }),
          EffectsModule.forFeature([UnittypesEffects])
        ],
        providers: [UnittypesFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnittypesFacade);
    });
  });
});
