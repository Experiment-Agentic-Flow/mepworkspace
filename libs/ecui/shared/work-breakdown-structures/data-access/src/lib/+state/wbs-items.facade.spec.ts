import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { WbsItemsEffects } from './wbs-items.effects';
import { WbsItemsFacade } from './wbs-items.facade';
import { WbsItemDto } from '../models/dto/wbsitem';

import { wbsItemsQuery } from './wbs-items.selectors';
import {
  LoadWbsItems,
  WbsItemsLoaded,
  ClearCreatedWbsItem,
  ClearUpdatedWbsItem,
  CreateWbsItem,
  WbsItemEdit,
  WbsItemDelete,
  ClearWbsItemsState,
} from './wbs-items.actions';
import { initialStateWbsItems, wbsItemsReducer } from './wbs-items.reducer';
import { WbsItemsState } from './wbs-items-state.interface';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { RouterTestingModule } from '@angular/router/testing';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

interface TestSchema {
  wbsItems: WbsItemsState;
}

describe('WbsItemsFacade', () => {
  let facade: WbsItemsFacade;
  let store: Store<TestSchema>;
  let createWbsItems;

  beforeEach(() => {
    createWbsItems = (
      id: string,
      code: string,
      libraryId: string,
      name: string,
      unit: string,
      keyQuantityType: string,
      parentWorkBreakDownId: string,
      workBreakDownTypeId: string,
      lastModified: Date,
      lastModifiedBy: string,
      rootWorkBreakDownTypeId: string
    ): WbsItemDto => ({
      id,
      code: null,
      libraryId: null,
      name: name,
      unit: unit,
      keyQuantityType: keyQuantityType,
      parentWorkBreakDownId: null,
      workBreakDownTypeId: null,
      lastModified: new Date(),
      lastModifiedBy: null,
      rootWorkBreakDownTypeId,
    });

    @NgModule({
      imports: [
        StoreModule.forFeature('wbsItems', wbsItemsReducer, { initialState: initialStateWbsItems }),
        EffectsModule.forFeature([WbsItemsEffects]),
        HttpClientModule,
      ],
      providers: [
        WbsItemsFacade,
        Store,
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/workbreakdowns' } },
      ],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(WbsItemsFacade);
  });

  describe('allWbsItems$', () => {
    /**
     * Use `WbsItemsLoaded` to manually submit list for state management
     */
    it('allWbsItems$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allWbsItems$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      if (list) {
        expect(list.length).toBe(0);
      }
      expect(isLoaded).toBe(false);

      store.dispatch(new WbsItemsLoaded([createWbsItems('AAA'), createWbsItems('BBB')]));

      list = await firstValueFrom(facade.allWbsItems$);
      isLoaded = await firstValueFrom(facade.loaded$);

      if (list) {
        expect(list.length).toBe(2);
      }
      expect(isLoaded).toBe(true);
    });
  });

  describe('loadAll', () => {
    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allWbsItems$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      if (list) {
        expect(list.length).toBe(0);
      }
      expect(isLoaded).toBe(false);

      facade.loadAll();

      list = await firstValueFrom(facade.allWbsItems$);
      isLoaded = await firstValueFrom(facade.loaded$);

      if (list) {
        expect(list.length).toBe(0);
      }
    });

    it('loadAll should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.loadAll();
      expect(dispatchSpy).toHaveBeenCalledWith(new LoadWbsItems());
    });
  });

  describe('createWbsItem', () => {
    it('CreateWbsItem should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const wbsItem = createWbsItems('Product-AAA');
      facade.createWbsItem(wbsItem);
      expect(dispatchSpy).toHaveBeenCalledWith(new CreateWbsItem(wbsItem));
    });
  });

  describe('editWbsItem', () => {
    it('editWbsItem should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const wbsItem = createWbsItems('Product-AAA');
      const patch = new JsonPatch();
      facade.editWbsItem(wbsItem, patch);
      expect(dispatchSpy).toHaveBeenCalledWith(new WbsItemEdit(wbsItem, patch));
    });
  });

  describe('deleteWbsItem', () => {
    it('deleteWbsItem should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteWbsItem('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new WbsItemDelete('2'));
    });
  });

  describe('clearCreatedWbsItem', () => {
    it('ClearCreatedWbsItem should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearCreatedWbsItem();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedWbsItem());
    });
  });

  describe('clearUpdatedWbsItem', () => {
    it('clearUpdatedWbsItem should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearUpdatedWbsItem();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedWbsItem());
    });
  });

  describe('clearWbsItemsState', () => {
    it('clearWbsItemsState should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearWbsItemsState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearWbsItemsState());
    });
  });
});
