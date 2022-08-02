import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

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
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { RouterTestingModule } from '@angular/router/testing';
import { UnitSystemDto } from '@hcworkspace/ecui/units/data-access';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';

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
      //unit = '',
      code = ' ',
      name: string,
      //abbreviations: string,
      unitSystemId: string,
      unitTypeId: string,
      isDefault: boolean,
      definition: string,
      //defaultConversionUnitID: string,
      defaultConversionUnitCode: string,
      dimensionLength: number,
      dimensionTime: number,
      dimensionWeight: number,
      dimensionMoney: number,
      convertMultiply: number,
      convertDivide: number,
      unitSystemIndex: number,
      aliasCodes: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
      id,
      //unit,
      code,
      name,
      //abbreviations,
      unitSystemId,
      unitTypeId,
      definition,
      isDefault,
      //defaultConversionUnitID,
      defaultConversionUnitCode,
      dimensionLength,
      dimensionTime,
      dimensionWeight,
      dimensionMoney,
      convertMultiply,
      convertDivide, 
      unitSystemIndex,    
      aliasCodes, 
      isDeleted,
      isBaseUnit
    });

    createUnitSystems = (id: string, name = '', localizedSystemName = '', systemIndex = 0): UnitSystemDto => ({
      id,
      systemIndex: systemIndex,
      systemName: name || `name-${id}`,
      localizedSystemName
    });

    createUnitTypes = (id: string, name = '', localizedTypeName = '', iconName: string = '', dimensionLength: number, dimensionTime: number, dimensionWeight: number, dimensionMoney: number): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName,
      dimensionLength, dimensionTime, dimensionWeight, dimensionMoney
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
        providers: [UnitsFacade, { provide: UnitConfig, useValue: { unitURI: 'http://service/units' } }]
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
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(UnitsFacade);
    });

    it('loadAllUnitOfMeasureAndMetadata should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
        const storeStub = TestBed.inject(Store);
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
