import {
  // UnitsLoaded,
  UnitEdited,
  UnitDeleted,
  UnitCreated,
  UnitRestored,
  // UnitsError,
  ClearUnitsError,
  ClearUnits,
  ClearDeletedUnit,
  ClearCreatedUnit,
  ClearRestoredUnit,
  // UnitSystemsLoaded,
  // UnitTypesLoaded,
  ClearUnitTypes,
  ClearUnitSystems,
  UnitOfMeasureAndMetadataLoaded,
  UnitOfMeasureAndMetadataError
} from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { UnitDto } from '../../units/models/dto/unit-dto';
import { UnitSystemDto } from '../../units/models/dto/unitsystem';
import { UnitTypeDto } from '../../units/models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../../units/models/dto/unitOfMeasureAndMetadata';

describe('Units Reducer', () => {
  const getUnitsId = it => it['id'];
  const getUnitSystemsId = it => it['id'];
  const getUnitTypesId = it => it['id'];
  let createUnits;
  let createUnitSystems;
  let createUnitTypes;
  let createUnitOfMeasureAndMetadata;

  beforeEach(() => {
    createUnits = (
      id: string,
      unit = '',
      name: string,
      unitSystemId: string,
      unitTypeId: string,
      abbreviations: string,
      isDefault: boolean,
      definition: string,
      defaultConversionUnitID: string,
      isDeleted: boolean,
      isBaseUnit: boolean
    ): UnitDto => ({
      id,
      unit,
      name,
      abbreviations,
      unitSystemId,
      unitTypeId,
      isDefault,
      definition,
      defaultConversionUnitID,
      isDeleted,
      isBaseUnit
    });

    createUnitSystems = (id: string, name = '', localizedSystemName: string): UnitSystemDto => ({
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

  describe('valid Units actions ', () => {
    // it('should return set the list of known Units', () => {
    //   const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
    //   const action = new UnitsLoaded(unitss);
    //   const result: UnitsState = unitsReducer(initialStateUnits, action);
    //   const selId: string = getUnitsId(result.unitsList[1]);

    //   expect(result.unitsLoaded).toBe(true);
    //   expect(result.unitsList.length).toBe(2);
    //   expect(selId).toBe('PRODUCT-zzz');
    // });

    it('should check unit edited', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
      const action = new UnitOfMeasureAndMetadataLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
      const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

      const updatedAction = new UnitEdited(selUnit);
      selUnit.unit = 'unit 22';
      const result: UnitsState = unitsReducer(loadResult, updatedAction);
      expect(result.unitOfMeasureAndMetadata.uom.length).toBe(2);
      expect(result.unitOfMeasureAndMetadata.uom[1].unit).toBe(selUnit.unit);
    });

    it('should check unit deleted', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
      const action = new UnitOfMeasureAndMetadataLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
      const selUnit = loadResult.unitOfMeasureAndMetadata.uom[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const result: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(result.unitOfMeasureAndMetadata.uom[1].isDeleted).toBeTruthy();
    });

    it('should check unit created', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
      const action = new UnitOfMeasureAndMetadataLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);

      const selUnit = createUnits('PRODUCT-zzz');
      const deletedAction = new UnitCreated(selUnit);
      const result: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(result.unitOfMeasureAndMetadata.uom.length).toBe(3);
      expect(result.created).toBe(selUnit);
      expect(result.createdId).toBe(selUnit.id);
    });

    it('should check unit restored', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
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

    it('should check unit errors', () => {
      const action = new UnitOfMeasureAndMetadataError({ id: 'PRODUCT-AAA', message: 'Create Unit Error', type: 'create' });
      const result: UnitsState = unitsReducer(initialStateUnits, action);
      expect(result.unitOfMeasureAndMetadataError).toBeDefined();
      expect(result.unitOfMeasureAndMetadataError.id).toBe('PRODUCT-AAA');
      expect(result.unitOfMeasureAndMetadataError.message).toBe('Create Unit Error');
      expect(result.unitOfMeasureAndMetadataError.type).toBe('create');
    });

    it('should check clear units', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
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

    it('should check clear units error', () => {
      const unitsErrorAction = new UnitOfMeasureAndMetadataError({ id: 'PRODUCT-AAA', message: 'Create Unit Error', type: 'create' });
      const unitsErrorResult: UnitsState = unitsReducer(initialStateUnits, unitsErrorAction);

      const action = new ClearUnitsError();
      const result: UnitsState = unitsReducer(unitsErrorResult, action);
      expect(result.unitOfMeasureAndMetadataError).toBeUndefined();
    });

    it('should check clear deleted unit', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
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

    it('should check clear created unit', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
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

    it('should check clear restored unit', () => {
      const unitss = createUnitOfMeasureAndMetadata([createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-BBB', 'unit 2')], createUnitSystems('PRODUCT-zzz', 'system 1'), createUnitTypes('PRODUCT-zzz', 'type 1'));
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

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = unitsReducer(undefined, action);
      expect(result).toBe(initialStateUnits);
    });
  });

  // describe('valid UnitSystems actions ', () => {
  //   it('should return set the list of known UnitSystems', () => {
  //     const unitSystems = [createUnitSystems('PRODUCT-AAA'), createUnitSystems('PRODUCT-zzz')];
  //     const action = new UnitSystemsLoaded(unitSystems);
  //     const result: UnitsState = unitsReducer(initialStateUnits, action);
  //     const selId: string = getUnitSystemsId(result.unitSystemsList[1]);

  //     expect(result.unitSystemsLoaded).toBe(true);
  //     expect(result.unitSystemsList.length).toBe(2);
  //     expect(selId).toBe('PRODUCT-zzz');
  //   });

  //   it('should clear and back to initial state', () => {
  //     const unitSystems = [createUnitSystems('PRODUCT-AAA'), createUnitSystems('PRODUCT-zzz')];
  //     const loadAction = new UnitSystemsLoaded(unitSystems);
  //     const loadResult: UnitsState = unitsReducer(initialStateUnits, loadAction);

  //     const action = new ClearUnitSystems();
  //     const result: UnitsState = unitsReducer(loadResult, action);
  //     expect(result).toBe(initialStateUnits);
  //   });
  // });

  // describe('unknown action', () => {
  //   it('should return the previous state', () => {
  //     const action = {} as any;
  //     const result = unitsReducer(undefined, action);

  //     expect(result).toBe(initialStateUnits);
  //   });
  // });

  // describe('valid UnitTypes actions ', () => {
  //   it('should return set the list of known UnitTypes', () => {
  //     const unittypess = [createUnitTypes('PRODUCT-AAA'), createUnitTypes('PRODUCT-zzz')];
  //     const action = new UnitTypesLoaded(unittypess);
  //     const result: UnitsState = unitsReducer(initialStateUnits, action);
  //     const selId: string = getUnitTypesId(result.unitTypesList[1]);

  //     expect(result.unitTypesLoaded).toBe(true);
  //     expect(result.unitTypesList.length).toBe(2);
  //     expect(selId).toBe('PRODUCT-zzz');
  //   });

  //   it('should clear and back to initial state', () => {
  //     const unittypess = [createUnitTypes('PRODUCT-AAA'), createUnitTypes('PRODUCT-zzz')];
  //     const loadAction = new UnitTypesLoaded(unittypess);
  //     const loadResult: UnitsState = unitsReducer(initialStateUnits, loadAction);

  //     const action = new ClearUnitTypes();
  //     const result: UnitsState = unitsReducer(loadResult, action);
  //     expect(result).toBe(initialStateUnits);
  //   });
  // });

  // describe('unknown action', () => {
  //   it('should return the previous state', () => {
  //     const action = {} as any;
  //     const result = unitsReducer(undefined, action);

  //     expect(result).toBe(initialStateUnits);
  //   });
  // });
});
