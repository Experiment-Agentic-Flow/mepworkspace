import { UnitsLoaded, UnitEdited, UnitDeleted, UnitCreated, UnitRestored, UnitsError, ClearUnitsError, ClearUnits, ClearDeletedUnit, ClearCreatedUnit, ClearRestoredUnit } from './units.actions';
import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';
import { select } from '@ngrx/store';

describe('Units Reducer', () => {
  const getUnitsId = it => it['id'];
  let createUnits;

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
  });

  describe('valid Units actions ', () => {
    it('should return set the list of known Units', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const action = new UnitsLoaded(unitss);
      const result: UnitsState = unitsReducer(initialStateUnits, action);
      const selId: string = getUnitsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });

    it('should check unit edited', () => {
      const unitss = [createUnits('PRODUCT-AAA', 'unit 1'), createUnits('PRODUCT-zzz', 'unit 2')];
      const action = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
      const selUnit = loadResult.list[1];

      const updatedAction = new UnitEdited(selUnit);
      selUnit.unit = 'unit 22'
      const result: UnitsState = unitsReducer(loadResult, updatedAction);
      expect(result.list.length).toBe(2);
      expect(result.list[1].unit).toBe(selUnit.unit);
    });

    it('should check unit deleted', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const action = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
      const selUnit = loadResult.list[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const result: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(result.list[1].isDeleted).toBeTruthy();
    });

    it('should check unit created', () => {
      const unitss = [createUnits('PRODUCT-AAA')];
      const action = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);

      const selUnit = createUnits('PRODUCT-zzz');
      const deletedAction = new UnitCreated(selUnit);
      const result: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(result.list.length).toBe(2);
      expect(result.created).toBe(selUnit);
      expect(result.createdId).toBe(selUnit.id);
    });

    it('should check unit restored', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const action = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, action);
      const selUnit = loadResult.list[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(deletedResult.list[1].isDeleted).toBeTruthy();

      const restoreAction = new UnitRestored(selUnit);
      const result: UnitsState = unitsReducer(deletedResult, restoreAction);
      expect(result.list[1].isDeleted).toBeFalsy();
      expect(result.restoredUnitId).toBe(selUnit.id);
    });

    it('should check unit errors', () => {
      const action = new UnitsError({ id: 'PRODUCT-AAA', message: 'Create Unit Error', type: 'create' });
      const result: UnitsState = unitsReducer(initialStateUnits, action);
      expect(result.error).toBeDefined();
      expect(result.error.id).toBe('PRODUCT-AAA');
      expect(result.error.message).toBe('Create Unit Error');
      expect(result.error.type).toBe('create');
    });

    it('should check clear units', () => {
       const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const unitsLoadedAction = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedAction);
      const selUnit = loadResult.list[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(deletedResult.list[1].isDeleted).toBeTruthy();

      const action = new ClearUnits();
      const result: UnitsState = unitsReducer(deletedResult, action);
      expect(result.list.length).toBe(0);
      expect(result.deletedUnitId).toBeUndefined();
      expect(result.loaded).toBeFalsy();
    });

    it('should check clear units error', () => {
      const unitsErrorAction = new UnitsError({ id: 'PRODUCT-AAA', message: 'Create Unit Error', type: 'create' });
      const unitsErrorResult: UnitsState = unitsReducer(initialStateUnits, unitsErrorAction);

      const action = new ClearUnitsError();
      const result:UnitsState= unitsReducer(unitsErrorResult, action);
      expect(result.error).toBeUndefined();
    });

    it('should check clear deleted unit', () => {
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const unitsLoadedAction = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedAction);
      const selUnit = loadResult.list[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(deletedResult.list[1].isDeleted).toBeTruthy();

      const action = new ClearDeletedUnit();
      const result: UnitsState = unitsReducer(deletedResult, action);
      expect(result.deletedUnitId).toBeUndefined();
    });

    it('should check clear created unit', () => {
      const unitss = [createUnits('PRODUCT-AAA')];
      const unitsLoadedAction = new UnitsLoaded(unitss);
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
      const unitss = [createUnits('PRODUCT-AAA'), createUnits('PRODUCT-zzz')];
      const unitsLoadedaction = new UnitsLoaded(unitss);
      const loadResult: UnitsState = unitsReducer(initialStateUnits, unitsLoadedaction);
      const selUnit = loadResult.list[1];

      const deletedAction = new UnitDeleted(selUnit.id);
      const deletedResult: UnitsState = unitsReducer(loadResult, deletedAction);
      expect(deletedResult.list[1].isDeleted).toBeTruthy();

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
});
