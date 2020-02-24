import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ItemManagerEffects } from './item-manager.effects';
import { ItemManagerFacade } from './item-manager.facade';

import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { itemManagerQuery } from './item-manager.selectors';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerState, ItemManagerPartialState, Entity, initialState, itemManagerReducer } from './item-manager.reducer';

interface TestSchema {
  itemManager: ItemManagerState;
}

describe('ItemManagerFacade', () => {
  let storeStub: MockStore<ItemManagerPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore()
      ]
    });

    storeStub = TestBed.get(Store);
  });


  it('loadAll() should dispatch an action to load managed items', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = new ItemManagerFacade(storeStub);

    subject.loadAll();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.loadManagedItems());
  });

  // describe('used in NgModule', () => {
  //   beforeEach(() => {
  //     @NgModule({
  //       imports: [
  //         StoreModule.forFeature('itemManager', itemManagerReducer, { initialState }),
  //         EffectsModule.forFeature([ItemManagerEffects])
  //       ],
  //       providers: [ItemManagerFacade]
  //     })
  //     class CustomFeatureModule {}

  //     @NgModule({
  //       imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
  //     })
  //     class RootModule {}
  //     TestBed.configureTestingModule({ imports: [RootModule] });

  //     store = TestBed.get(Store);
  //     facade = TestBed.get(ItemManagerFacade);
  //   });



  // });
});
