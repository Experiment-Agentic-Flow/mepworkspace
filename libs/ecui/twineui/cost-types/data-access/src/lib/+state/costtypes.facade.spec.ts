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
import { CosttypeService, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '@hcworkspace/ecui/cost-library/data-access';
import { RouterTestingModule } from '@angular/router/testing';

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
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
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

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CosttypesLoaded` to manually submit list for state management
     */
    it('allCosttypes$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCosttypes$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new CosttypesLoaded([createCosttypes('AAA'), createCosttypes('BBB')]));

        list = await readFirst(facade.allCosttypes$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('loadAllCosttype should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllCostTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadCosttypes());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('createCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const costtype = createCosttypes('Product-AAA');
        facade.createCostType(costtype);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateCostType(costtype));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('editCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createCosttypes('Product-AAA');
        const patch = new JsonPatch();
        facade.editCostType(unit, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeEdit(unit, patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('duplicateCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createCosttypes('Product-AAA');
        facade.duplicateCostType(unit);
        expect(dispatchSpy).toHaveBeenCalledWith(new DuplicateCostType(unit));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('deleteCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeDelete('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('harddeleteCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.hardDeleteCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new CostTypeHardDelete('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('restoreCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.restoreCostType('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new RestoreCostType('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearCostTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCostType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearCreatedCostTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCreatedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedCostType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearDuplicatedCostTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDuplicatedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDuplicatedCostType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearCostTypesError should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCostTypeEditError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCostTypeEditError());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearDeletedCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedCostType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearRestoredCostType should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearRestoredCostType();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredCostType());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

  });
});
