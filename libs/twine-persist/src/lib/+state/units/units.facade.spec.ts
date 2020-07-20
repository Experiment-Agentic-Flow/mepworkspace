import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { UnitsEffects } from './units.effects';
import { UnitsFacade } from './units.facade';

import {
  LoadUnitOfMeasureAndMetadata,
  CreateUnit,
  UnitEdit,
  DeleteUnit,
  ClearCreatedUnit,
  RestoreUnit,
  ClearUnits,
  ClearUnitsError,
  ClearDeletedUnit,
  ClearRestoredUnit,
  ClearUpdatedUnit
} from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { JsonPatch } from '../../CrudService';
import { UnitDto, UnitSystemDto, UnitTypeDto } from '@hcworkspace/twine-persist';
import { UnitOfMeasureAndMetadata } from '../../units/models/dto/unitOfMeasureAndMetadata';

interface TestSchema {
  units: UnitsState;
}

describe('UnitsFacade', () => {
  let facade: UnitsFacade;
  let store: Store<TestSchema>;
  let createUnits;
  let createUnitSystems;
  let createUnitTypes;
  let createUnitOfMeasureAndMetadata;

  beforeEach(() => {
    createUnits = (
      id: string,
      unit = '',
      name: string,
      definition: string,
      unitSystemId: string,
      unitTypeId: string,
      isDefault: boolean,
      abbreviations: string,
      defaultConversionUnitID: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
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

    createUnitSystems = (id: string, name = '', localizedSystemName = ''): UnitSystemDto => ({
      id,
      systemName: name || `name-${id}`,
      localizedSystemName
    });

    createUnitTypes = (id: string, name = '', localizedTypeName = '', iconName: string = ''): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName
    });

    createUnitOfMeasureAndMetadata = (
      uom: UnitDto[],
      unitSystem: UnitSystemDto[],
      unitType: UnitTypeDto[]
    ): UnitOfMeasureAndMetadata => ({
      uom,
      unitSystem,
      unitType
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('units', unitsReducer, { initialState: initialStateUnits }),
          EffectsModule.forFeature([UnitsEffects])
        ],
        providers: [
          UnitsFacade,
          { provide: TwinePersistConfigService, useValue: { unitURI: 'http://localhost:49791/units' } }
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(UnitsFacade);
    });

    it('loadAllUnitOfMeasureAndMetadata should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllUnitOfMeasureAndMetadata();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadUnitOfMeasureAndMetadata());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('createUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const unit = createUnits('Product-AAA');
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

        const unit = createUnits('Product-AAA');
        const patch = new JsonPatch();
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

    it('clearUpdatedUnit should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.get(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearUpdatedUnit();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedUnit());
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
