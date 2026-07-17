import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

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
  ClearUpdatedUnit,
} from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { RouterTestingModule } from '@angular/router/testing';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitSystemDto } from '../models/dto/unit-system-dto';
import { UnitTypeDto } from '../models/dto/unittype';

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
      isBaseUnit,
    });

    createUnitSystems = (id: string, name = '', localizedSystemName = '', systemIndex = 0): UnitSystemDto => ({
      id,
      systemIndex: systemIndex,
      systemName: name || `name-${id}`,
      localizedSystemName,
    });

    createUnitTypes = (
      id: string,
      name = '',
      localizedTypeName = '',
      iconName: string = '',
      dimensionLength: number,
      dimensionTime: number,
      dimensionWeight: number,
      dimensionMoney: number
    ): UnitTypeDto => ({
      id,
      typeName: name || `name-${id}`,
      localizedTypeName,
      iconName,
      dimensionLength,
      dimensionTime,
      dimensionWeight,
      dimensionMoney,
    });

    createUnitOfMeasureAndMetadata = (
      uom: UnitDto[],
      unitSystem: UnitSystemDto[],
      unitType: UnitTypeDto[]
    ): UnitOfMeasureAndMetadata => ({
      uom,
      unitSystem,
      unitType,
    });
  });

  beforeEach(() => {
    @NgModule({
      imports: [
        StoreModule.forFeature('units', unitsReducer, { initialState: initialStateUnits }),
        EffectsModule.forFeature([UnitsEffects]),
      ],
      providers: [UnitsFacade, { provide: UnitConfig, useValue: { unitURI: 'http://service/units' } }],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(UnitsFacade);
  });

  describe('loadAllUnitOfMeasureAndMetadata', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.loadAllUnitOfMeasureAndMetadata();
      expect(dispatchSpy).toHaveBeenCalledWith(new LoadUnitOfMeasureAndMetadata());
    });
  });

  describe('createUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const unit = createUnits('Product-AAA');
      facade.createUnit(unit);
      expect(dispatchSpy).toHaveBeenCalledWith(new CreateUnit(unit));
    });
  });

  describe('editUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const unit = createUnits('Product-AAA');
      const patch = new JsonPatch();
      facade.editUnit(unit, patch);
      expect(dispatchSpy).toHaveBeenCalledWith(new UnitEdit(unit, patch));
    });
  });

  describe('deleteUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.deleteUnit('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new DeleteUnit('2'));
    });
  });

  describe('clearCreatedUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearCreatedUnit();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedUnit());
    });
  });

  describe('clearUpdatedUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearUpdatedUnit();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearUpdatedUnit());
    });
  });

  describe('restoreUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.restoreUnit('2');
      expect(dispatchSpy).toHaveBeenCalledWith(new RestoreUnit('2'));
    });
  });

  describe('clearUnits', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearUnits();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnits());
    });
  });

  describe('clearUnitsError', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearUnitsError();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearUnitsError());
    });
  });

  describe('clearDeletedUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearDeletedUnit();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedUnit());
    });
  });

  describe('clearRestoredUnit', () => {
    it('should dispatch appropriate action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      facade.clearRestoredUnit();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearRestoredUnit());
    });
  });
});
