import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { CosttypesEffects } from './costtypes.effects';
import { CosttypesFacade } from './costtypes.facade';

import { costtypesQuery } from './costtypes.selectors';
import { LoadCosttypes, CosttypesLoaded, CreateCostType, CostTypeEdit, CostTypeDelete, RestoreCostType, DuplicateCostType, ClearCostType, ClearCostTypeEditError, ClearDeletedCostType, ClearRestoredCostType, CostTypeHardDelete, ClearCreatedCostType, ClearDuplicatedCostType } from './costtypes.actions';
import { CosttypesState, initialCostTypeState, costtypesReducer } from './costtypes.reducer';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { CostTypeDto } from '../models/dto/costtype';
import { CosttypeService } from '../services/costtypes.service';

interface TestSchema {
  costtypes: CosttypesState;
}

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('CosttypesFacade', () => {
  let facade: CosttypesFacade;
  let store: Store<TestSchema>;
  let createCosttypes;

  beforeEach(() => {
    createCosttypes = (
      id: string,
      name = '',
      datemodified: Date,
      iconName: string,
      costCategory: string,
      code: string,
      order: number,
      quantityAdjustmentMethod: number,
      costAdjustmentMethod: number,
      displayNameCode: string,
      displayNameLabEqDatabaseName: string,
      displayNameLabEqRateTableName: string,
      displayNameLabEqRateTableColumnName: string,
      displayNameConversion: string,
      displayNameConversionAdjusted: string,
      displayNameConversionUnit: string,
      displayNameQuantity: string,
      displayNameQuantityAdjustment: string,
      displayNameQuantityAdjustmentMethod: string,
      displayNameQuantityAdjusted: string,
      displayNameUnit: string,
      displayNameRate: string,
      displayNameCostAdjustment: string,
      displayNameCostAdjustmentMethod: string,
      displayNameRateAdjusted: string,
      displayNameUnitCost: string,
      displayNameUnitCostAdjusted: string,
      displayNameTotal: string,
      displayNameTotalAdjusted: string,
      displayNameGrossUnitCost: string,
      displayNameGrossTotal: string,
      conversionFlags: number
    ): CostTypeDto => ({
      id,
      name: name || `name-${id}`,
      lastModified: datemodified,
      iconName,
      costCategory,
      code,
      order,
      quantityAdjustmentMethod,
      costAdjustmentMethod,
      displayNameCode,
      displayNameLabEqDatabaseName,
      displayNameLabEqRateTableName,
      displayNameLabEqRateTableColumnName,
      displayNameConversion,
      displayNameConversionAdjusted,
      displayNameConversionUnit,
      displayNameQuantity,
      displayNameQuantityAdjustment,
      displayNameCostAdjustmentMethod,
      displayNameCostAdjustment,
      displayNameGrossTotal,
      displayNameGrossUnitCost,
      displayNameQuantityAdjusted,
      displayNameQuantityAdjustmentMethod,
      displayNameRate,
      displayNameRateAdjusted,
      displayNameTotal,
      displayNameTotalAdjusted,
      displayNameUnit,
      displayNameUnitCost,
      displayNameUnitCostAdjusted,
      conversionFlags
    });
  });

  //TODO: Implementation in progress - Remove skip (x)describe when it has ready
  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('costtypes', costtypesReducer, { initialState: initialCostTypeState }),
          EffectsModule.forFeature([CosttypesEffects])
        ],
        providers: [CosttypesFacade, Store, CosttypeService, { provide: CostLibraryConfig, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } }]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule,RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(CosttypesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
        let list = await readFirst(facade.allCosttypes$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        //facade.loadAllCostTypes();

        store.dispatch(new CosttypesLoaded([createCosttypes('AAA'), createCosttypes('BBB')]));

        list = await readFirst(facade.allCosttypes$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    /**
     * Use `CosttypesLoaded` to manually submit list for state management
     */
    it('allCosttypes$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allCosttypes$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new CosttypesLoaded([createCosttypes('AAA'), createCosttypes('BBB')]));

        list = await readFirst(facade.allCosttypes$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    it('loadAllCosttype should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllCostTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadCosttypes());
    });

    it('createCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const costtype = createCosttypes('Product-AAA');
        facade.createCostType(costtype);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateCostType(costtype));
    });

    it('editCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createCosttypes('Product-AAA');
        const patch = new JsonPatch();
        facade.editCostType(unit, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeEdit(unit, patch));
    });

    it('duplicateCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createCosttypes('Product-AAA');
        facade.duplicateCostType(unit);
        expect(dispatchSpy).toHaveBeenCalledWith(new DuplicateCostType(unit));
    });

    it('deleteCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeDelete('2'));
    });

    it('harddeleteCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.hardDeleteCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeHardDelete('2'));
    });

    it('restoreCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.restoreCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new RestoreCostType('2'));
    });

    it('clearCostTypes should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCostType());
    });

    it('clearCreatedCostTypes should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCreatedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedCostType());
    });

    it('clearDuplicatedCostTypes should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDuplicatedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDuplicatedCostType());
    });

    it('clearCostTypesError should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCostTypeEditError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCostTypeEditError());
    });

    it('clearDeletedCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedCostType());
    });

    it('clearRestoredCostType should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearRestoredCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredCostType());
    });

  });
});
