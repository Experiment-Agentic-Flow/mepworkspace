import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';
import { HttpClientModule } from '@angular/common/http';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { WbsItemsEffects } from './wbs-items.effects';
import { WbsItemsFacade } from './wbs-items.facade';

import { wbsItemsQuery } from './wbs-items.selectors';
import {
  LoadWbsItems,
  WbsItemsLoaded,
  ClearCreatedWbsItem,
  ClearUpdatedWbsItem,
  CreateWbsItem,
  WbsItemEdit,
  WbsItemDelete
} from './wbs-items.actions';
import { WbsItemsState, WbsItem, initialStateWbsItems, wbsItemsReducer } from './wbs-items.reducer';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { RouterTestingModule } from '@angular/router/testing';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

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
      parentWorkBreakDownId: string,
      quantity: string,
      unit: string,
      workBreakDownTypeId: string,
      lastModified: Date,
      lastModifiedBy: string,
      rootWorkBreakDownTypeId: string
    ): WbsItem => ({
      id,
      code: null,
      libraryId: null,
      name: name,
      parentWorkBreakDownId: null,
      quantity: null,
      unit: null,
      workBreakDownTypeId: null,
      lastModified: new Date(),
      lastModifiedBy: null,
      rootWorkBreakDownTypeId
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('wbsItems', wbsItemsReducer, { initialState: initialStateWbsItems }),
          EffectsModule.forFeature([WbsItemsEffects]),
          HttpClientModule
        ],
        providers: [
          WbsItemsFacade,
          Store,
          { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/workbreakdowns' } }
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(WbsItemsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    xit('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allWbsItems$);
        let isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(0);
        }
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allWbsItems$);
        isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(0);
        }

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `WbsItemsLoaded` to manually submit list for state management
     */
    xit('allWbsItems$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allWbsItems$);
        let isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(0);
        }
        expect(isLoaded).toBe(false);

        store.dispatch(new WbsItemsLoaded([createWbsItems('AAA'), createWbsItems('BBB')]));

        list = await readFirst(facade.allWbsItems$);
        isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(2);
        }
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('ClearCreatedWbsItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCreatedWbsItem();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedWbsItem());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearUpdatedWbsItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUpdatedWbsItem();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedWbsItem());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('CreateWbsItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const wbsItem = createWbsItems('Product-AAA');
        facade.createWbsItem(wbsItem);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateWbsItem(wbsItem));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('editWbsItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const wbsItem = createWbsItems('Product-AAA');
        const patch = new JsonPatch();
        facade.editWbsItem(wbsItem, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new WbsItemEdit(wbsItem, patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('deleteWbsItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteWbsItem('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new WbsItemDelete('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
