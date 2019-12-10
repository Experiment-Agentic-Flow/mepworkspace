import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ScheduleitemsEffects } from './scheduleitems.effects';
import { ScheduleitemsFacade } from './scheduleitems.facade';

import { ScheduleitemsState, initialState, reducer } from './scheduleitems.reducer';

interface TestSchema {
  scheduleitems: ScheduleitemsState;
}

describe('ScheduleitemsFacade', () => {
  let facade: ScheduleitemsFacade;
  let store: Store<TestSchema>;
  let createScheduleitems;

  beforeEach(() => {
    createScheduleitems = (id: string, name = '') => ({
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
  });
});