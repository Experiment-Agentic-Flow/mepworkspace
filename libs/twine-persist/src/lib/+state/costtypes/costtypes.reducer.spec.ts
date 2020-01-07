import {
  CosttypesLoaded,
  CostTypeEdited,
  CostTypeCreated,
  CostTypeDuplicated,
  CostTypeDeleted,
  CostTypeHardDeleted,
  CostTypeRestored,
  ClearRestoredCostType,
  ClearDeletedCostType,
  ClearCostTypeEditError,
  ClearCreatedCostType,
  ClearDuplicatedCostType,
  ClearCostType,
  CostTypeEditError
} from './costtypes.actions';
import { CosttypesState, initialCostTypeState, costtypesReducer } from './costtypes.reducer';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { JsonPatch } from '../../CrudService';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('Costtypes Reducer', () => {
  let getCosttypesId = it => it['id'];
  let createCosttypes;

  beforeEach(() => {
    createCosttypes = (
      id: string,
      name = '',
      datemodified: Date,
      code: string,
      iconName: string,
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
      code,
      iconName,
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

  describe('valid Costtypes actions ', () => {
    it('should return set the list of known Costtypes', () => {
      const costtypess = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-zzz')];
      const action = new CosttypesLoaded(costtypess);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);
      const selId: string = getCosttypesId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');

      const loadActionn = new ClearCostType();
      const loadResultt: CosttypesState = costtypesReducer(initialCostTypeState, loadActionn);

      //expect(loadResultt.).toBe(undefined);
    });

    it('should create costtype', () => {
      const costtype = [createCosttypes('PRODUCT-AAA')];
      const action = new CostTypeCreated(costtype);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result.list.length).toBe(1);

      const loadActionn = new ClearCreatedCostType();
      const loadResultt: CosttypesState = costtypesReducer(initialCostTypeState, loadActionn);

      expect(loadResultt.created).toBe(null);
      expect(loadResultt.createdId).toBe(null);
    });

    it('should duplicate costtype', () => {
      const costtype = [createCosttypes('PRODUCT-AAA')];
      const action = new CostTypeDuplicated(costtype);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result.list.length).toBe(1);

      const loadActionn = new ClearDuplicatedCostType();
      const loadResultt: CosttypesState = costtypesReducer(initialCostTypeState, loadActionn);

      expect(loadResultt.duplicatedId).toBe(undefined);
    });

    it('should delete costtype', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const deleteId: string = getCosttypesId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(1);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostTypeDeleted(deleteId);
      const result: CosttypesState = costtypesReducer(loadResult, action);

      expect(result.list.length).toBe(1);

      const loadActionn = new ClearDeletedCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.deletedCostTypeId).toBe(undefined);
    });

    it('should update costtype', () => {
      const costType = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-ZZZ')];
      let index = costType.find(i => i.id === 'PRODUCT-AAA');
      const action = new CostTypeEdited(index);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result).toBeTruthy();

      const loadActionn = new ClearCostTypeEditError();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.updatedError).toBe(null);
    });

    it('should restore costtype', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const restoreId: string = getCosttypesId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(1);
      expect(restoreId).toBe('PRODUCT-AAA');

      const action = new CostTypeRestored(loadResult.list[0]);
      const result: CosttypesState = costtypesReducer(loadResult, action);

      expect(result.list.length).toBe(1);

      const loadActionn = new ClearRestoredCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.restoredCostTypeId).toBe(undefined);
    });

    it('should do harddelete', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const deleteId: string = getCosttypesId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(1);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostTypeHardDeleted(deleteId);
      const result: CosttypesState = costtypesReducer(loadResult, action);

      expect(result.list.length).toBe(0);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costtypesReducer(undefined, action);

      expect(result).toBe(initialCostTypeState);
    });
  });
});
