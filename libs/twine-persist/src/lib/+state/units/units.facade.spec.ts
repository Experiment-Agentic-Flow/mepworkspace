import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { UnitsEffects } from './units.effects';
import { UnitsFacade } from './units.facade';

import { UnitsLoaded, LoadUnits, CreateUnit, UnitEdit, DeleteUnit, ClearCreatedUnit, RestoreUnit, ClearUnits, ClearUnitsError, ClearDeletedUnit, ClearRestoredUnit } from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { JsonPatch } from '../../CrudService';


interface TestSchema {
  units: UnitsState;
}

describe('UnitsFacade', () => {
  let facade: UnitsFacade;
  let store: Store<TestSchema>;
  let createUnits;

  beforeEach(() => {
    createUnits = (id: string, unit = '', name: string, definition: string, unitSystemId: string, unitTypeId: string, isDefault: boolean, abbreviations: string, defaultConversionUnitID: string, isDeleted: boolean, isBaseUnit: boolean): UnitDto => ({
      id,
      unit,
      name,
      definition,
      unitSystemId,
      unitTypeId,
      isDefault,
      abbreviations,
      defaultConversionUnitID,
      isDeleted,
      isBaseUnit
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature('units', unitsReducer, { initialState: initialStateUnits }), EffectsModule.forFeature([UnitsEffects])],
        providers: [UnitsFacade, { provide: TwinePersistConfigService, useValue: { unitURI: "http://localhost:49791/units" } }]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnitsFacade);
    });

    /**
     * Use `UnitsLoaded` to manually submit list for state management
     */
    it('allUnits$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allUnits$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new UnitsLoaded([createUnits('AAA'), createUnits('BBB')]));

        list = await readFirst(facade.allUnits$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('loadAllUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllUnits();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadUnits());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('createUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        let unit = createUnits('Product-AAA');
        facade.createUnit(unit);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateUnit(unit));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('editUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        let unit = createUnits('Product-AAA');
        let patch = new JsonPatch();
        facade.editUnit(unit, patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new UnitEdit(unit, patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('deleteUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteUnit('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new DeleteUnit('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearCreatedUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearCreatedUnit();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedUnit());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('restoreUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.restoreUnit('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new RestoreUnit('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearUnits should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUnits();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnits());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearUnitsError should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUnitsError();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnitsError());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearDeletedUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedUnit();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedUnit());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearRestoredUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearRestoredUnit();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredUnit());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
