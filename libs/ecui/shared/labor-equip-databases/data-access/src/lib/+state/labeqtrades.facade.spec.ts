import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LabEqTradesEffects } from './labeqtrades.effects';
import { LabEqTradesFacade } from './labeqtrades.facade';

import { LabEqTradesQuery } from './labeqtrades.selectors';
import { LoadLabEqTrades, LabEqTradesLoaded, CreateLabEqTrade, LabEqTradeUpdate, LabEqTradeDelete, RestoreLabEqTrade, DuplicateLabEqTrade, ClearLabEqTrade, ClearLabEqTradeUpdateError, ClearDeletedLabEqTrade, ClearRestoredLabEqTrade, LabEqTradeHardDelete, ClearCreatedLabEqTrade, ClearDuplicatedLabEqTrade } from './labeqtrades.actions';
import { LabEqTradesState, initialLabEqTradesState, LabEqTradesReducer, LABEQTRADES_FEATURE_KEY } from './labeqtrades.reducer';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipTradesConfig } from '../config/labor-equip-trades.config';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqTradesService } from '../services/labeqtrades.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

interface TestSchema {
  labeqtrade: LabEqTradesState;
}

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqTradesFacade', () => {
  let facade: LabEqTradesFacade;
  let store: Store<TestSchema>;
  let createLabEqTrade;

  beforeEach(() => {
    createLabEqTrade = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqTradeDto => ({
      id,
      databaseId,
      code,
      name,
      isDeleted,
      lastModified
    });
  });

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(LABEQTRADES_FEATURE_KEY, LabEqTradesReducer, { initialState: initialLabEqTradesState }),
          EffectsModule.forFeature([LabEqTradesEffects])
        ],
        providers: [LabEqTradesFacade, Store, LabEqTradesService, { provide: LaborEquipTradesConfig, useValue: { laborEquipTradesURI: "http://localhost:49792/laborequiptrades" } }]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule,RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(LabEqTradesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
        let list = await readFirst(facade.allLabEqTrades$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAllLabEqTrades("db");

        store.dispatch(new LabEqTradesLoaded([createLabEqTrade("AAA", "db"), createLabEqTrade("BBB", "db")]));

        list = await readFirst(facade.allLabEqTrades$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    /**
     * Use `LabEqTradesLoaded` to manually submit list for state management
     */
    it('allLabEqTrades$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allLabEqTrades$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new LabEqTradesLoaded([createLabEqTrade('AAA', "db"), createLabEqTrade('BBB', "db")]));

        list = await readFirst(facade.allLabEqTrades$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    it('loadAllLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllLabEqTrades("1");
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadLabEqTrades("1"));
    });

    it('createLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const LabEqTrade = createLabEqTrade('Product-AAA', "db");
        facade.createLabEqTrade(LabEqTrade);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateLabEqTrade(LabEqTrade));
    });

    it('updateLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createLabEqTrade('Product-AAA', "db");
        const patch = new JsonPatch();
        facade.updateLabEqTrade(unit, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new LabEqTradeUpdate(unit, patch));
    });

    it('duplicateLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createLabEqTrade('Product-AAA', "db");
        facade.duplicateLabEqTrade(unit);
        expect(dispatchSpy).toHaveBeenCalledWith(new DuplicateLabEqTrade(unit));
    });

    it('deleteLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteLabEqTrade('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new LabEqTradeDelete('2'));
    });

    it('harddeleteLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.hardDeleteLabEqTrade('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new LabEqTradeHardDelete('2'));
    });

    it('restoreLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.restoreLabEqTrade('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new RestoreLabEqTrade('2'));
    });

    it('clearLabEqTrades should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearLabEqTrade();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqTrade());
    });

    it('clearCreatedLabEqTrades should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCreatedLabEqTrade();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedLabEqTrade());
    });

    it('clearDuplicatedLabEqTrades should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDuplicatedLabEqTrade();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDuplicatedLabEqTrade());
    });

    it('clearLabEqTradesError should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearLabEqTradeUpdateError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearLabEqTradeUpdateError());
    });

    it('clearDeletedLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedLabEqTrade();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedLabEqTrade());
    });

    it('clearRestoredLabEqTrade should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearRestoredLabEqTrade();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredLabEqTrade());
    });

  });
});
