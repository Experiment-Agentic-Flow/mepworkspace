import {
  UnitOfMeasureAndMetadataLoaded,
  UnitOfMeasureAndMetadataError,
  UnitEdited,
  UnitDeleted,
  UnitCreated,
  UnitRestored,
  ClearUnitsError,
  ClearUnits,
  ClearDeletedUnit,
  ClearCreatedUnit,
  ClearRestoredUnit,
} from './units.actions';
import { UnitsState, initialStateUnits } from './units-state.interface';
import { unitsReducer } from './units.reducer';
import { UnitSystemDto } from '../models/dto/unit-system-dto';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitTypeDto } from '../models/dto/unittype';

describe('Units Reducer', () => {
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

    createUnitSystems = (id: string, name = '', localizedSystemName: string): UnitSystemDto => ({
      id,
      systemIndex: 0,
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

  describe('unitsReducer', () => {
    describe('UnitEdited', () => {
      it('should check unit edited', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const action = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const updatedAction = new UnitEdited(selUnit);
        selUnit.code = 'unit 22';
        const result: UnitsState = unitsReducer(loadResult, updatedAction);
        expect(result.unitOfMeasureAndMetadata.uom.length).toBe(2);
        expect(result.unitOfMeasureAndMetadata.uom[1].code).toBe(selUnit.code);
      });
    });

    describe('UnitDeleted', () => {
      it('should check unit deleted', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const action = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const deletedAction = new UnitDeleted(selUnit.id);
        const result: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(result.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();
      });
    });

    describe('UnitCreated', () => {
      it('should check unit created', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const action = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, action);

        const selUnit = createUnits('PRODUCT-zzz');
        const deletedAction = new UnitCreated(selUnit);
        const result: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(result.unitOfMeasureAndMetadata.uom.length).toBe(3);
        expect(result.created).toBe(selUnit);
        expect(result.createdId).toBe(selUnit.id);
      });
    });

    describe('UnitRestored', () => {
      it('should check unit restored', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const action = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const deletedAction = new UnitDeleted(selUnit.id);
        const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(deletedResult.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();

        const restoreAction = new UnitRestored(selUnit);
        const result: UnitsState = unitsReducer(deletedResult, restoreAction);
        expect(result.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeFalsy();
        expect(result.restoredUnitId).toBe(selUnit.id);
      });
    });

    describe('UnitOfMeasureAndMetadataError', () => {
      it('should check unit errors', () => {
        const action = new UnitOfMeasureAndMetadataError({
          id: 'PRODUCT-AAA',
          message: 'Create Unit Error',
          type: 'create',
        });
        const result: UnitsState = unitsReducer(initialStateUnits, action);
        expect(result.unitOfMeasureAndMetadataError).toBeDefined();
        expect(result.unitOfMeasureAndMetadataError.id).toBe('PRODUCT-AAA');
        expect(result.unitOfMeasureAndMetadataError.message).toBe('Create Unit Error');
        expect(result.unitOfMeasureAndMetadataError.type).toBe('create');
      });
    });

    describe('ClearUnits', () => {
      it('should check clear units', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const unitsLoadedAction = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedAction);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const deletedAction = new UnitDeleted(selUnit.id);
        const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(deletedResult.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();

        const action = new ClearUnits();
        const result: UnitsState = unitsReducer(deletedResult, action);
        expect(result.deletedUnitId).toBeUndefined();
        expect(result.unitOfMeasureAndMetadataLoaded).toBeFalsy();
      });
    });

    describe('ClearUnitsError', () => {
      it('should check clear units error', () => {
        const unitsErrorAction = new UnitOfMeasureAndMetadataError({
          id: 'PRODUCT-AAA',
          message: 'Create Unit Error',
          type: 'create',
        });
        const unitsErrorResult: UnitsState = unitsReducer(initialStateUnits, unitsErrorAction);

        const action = new ClearUnitsError();
        const result: UnitsState = unitsReducer(unitsErrorResult, action);
        expect(result.unitOfMeasureAndMetadataError).toBeUndefined();
      });
    });

    describe('ClearDeletedUnit', () => {
      it('should check clear deleted unit', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const unitsLoadedAction = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedAction);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const deletedAction = new UnitDeleted(selUnit.id);
        const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(deletedResult.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();

        const action = new ClearDeletedUnit();
        const result: UnitsState = unitsReducer(deletedResult, action);
        expect(result.deletedUnitId).toBeUndefined();
      });
    });

    describe('ClearCreatedUnit', () => {
      it('should check clear created unit', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const unitsLoadedAction = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedAction);

        const selUnit = createUnits('PRODUCT-zzz');
        const createdAction = new UnitCreated(selUnit);
        const createdResult: UnitsState = unitsReducer(loadResult, createdAction);

        const action = new ClearCreatedUnit();
        const result: UnitsState = unitsReducer(createdResult, action);
        expect(result.created).toBeUndefined();
        expect(result.createdId).toBeUndefined();
      });
    });

    describe('ClearRestoredUnit', () => {
      it('should check clear restored unit', () => {
        const unitss = createUnitOfMeasureAndMetadata(
          [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')],
          createUnitSystems('PRODUCT-zzz', 'system 1'),
          createUnitTypes('PRODUCT-zzz', 'type 1')
        );
        const unitsLoadedaction = new UnitOfMeasureAndMetadataLoaded(unitss);
        const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedaction);
        const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

        const deletedAction = new UnitDeleted(selUnit.id);
        const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
        expect(deletedResult.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();

        const restoreAction = new UnitRestored(selUnit);
        const restoreResult: UnitsState = unitsReducer(deletedResult, restoreAction);

        const action = new ClearRestoredUnit();
        const result: UnitsState = unitsReducer(restoreResult, action);
        expect(result.restoredUnitId).toBeUndefined();
      });
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitsReducer(undefined, action);
      expect(result).toBe(initialStateUnits);
    });
  });
});
