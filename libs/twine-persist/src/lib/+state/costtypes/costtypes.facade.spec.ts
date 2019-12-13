import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { CosttypesEffects } from './costtypes.effects';
import { CosttypesFacade } from './costtypes.facade';

import { costtypesQuery } from './costtypes.selectors';
import { LoadCosttypes, CosttypesLoaded } from './costtypes.actions';
import { CosttypesState, initialCostTypeState, costtypesReducer } from './costtypes.reducer';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';

interface TestSchema {
  costtypes: CosttypesState;
}

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('CosttypesFacade', () => {
  let facade: CosttypesFacade;
  let store: Store<TestSchema>;
  let createCosttypes;

  beforeEach(() => {
    createCosttypes = (
      id: string,
      name = '',
      datemodified: Date,
      iconName: string,
      code: string,
      order: number,
      quantityAdjustmentMethod: number,
      costAdjustmentMethod: number,
      displayNameCode: string,
      displayNameConversion: string,
      displayNameConversionAdjusted: string,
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
      code,
      order,
      quantityAdjustmentMethod,
      costAdjustmentMethod,
      displayNameCode,
      displayNameConversion,
      displayNameConversionAdjusted,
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
  xdescribe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('costtypes', costtypesReducer, { initialState: initialCostTypeState }),
          EffectsModule.forFeature([CosttypesEffects])
        ],
        providers: [CosttypesFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CosttypesFacade);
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

        facade.loadAllCostTypes();

        list = await readFirst(facade.allCosttypes$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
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
  });
});
