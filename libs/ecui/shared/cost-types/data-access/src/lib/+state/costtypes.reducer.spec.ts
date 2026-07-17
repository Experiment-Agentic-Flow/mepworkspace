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
  CostTypeEditError,
} from './costtypes.actions';
import { initialCostTypeState, costtypesReducer } from './costtypes.reducer';
import { CosttypesState } from './costtypes-state.interface';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { HttpErrorResponse } from '@angular/common/http';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('costtypesReducer', () => {
  const getCosttypesId = (it) => it['id'];
  let createCosttypes;

  beforeEach(() => {
    createCosttypes = (
      id: string,
      name = '',
      datemodified: Date,
      code: string,
      iconName: string,
      costCategory: string,
      order: number,
      quantityAdjustmentMethod: number,
      costAdjustmentMethod: number,
      displayNameCode: string,
      displayNameRateTableDatabaseName: string,
      displayNameRateTableName: string,
      displayNameRateTableColumnName: string,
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
      code,
      iconName,
      costCategory,
      order,
      quantityAdjustmentMethod,
      costAdjustmentMethod,
      displayNameCode,
      displayNameRateTableDatabaseName,
      displayNameRateTableName,
      displayNameRateTableColumnName,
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
      conversionFlags,
    });
  });

  describe('CosttypesLoaded', () => {
    it('should return set the list of known Costtypes', () => {
      const costtypess = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-zzz')];
      const action = new CosttypesLoaded(costtypess);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);

      const loadActionn = new ClearCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt).toEqual(initialCostTypeState);
    });
  });

  describe('CostTypeCreated', () => {
    it('should create costtype', () => {
      const costtype = createCosttypes('PRODUCT-AAA');
      const action = new CostTypeCreated(costtype);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result.list.length).toBe(1);
      expect(result.created.id).toBe(costtype.id);
      expect(result.createdId).toBe(costtype.id);

      const loadActionn = new ClearCreatedCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.created).toBeUndefined();
      expect(loadResultt.createdId).toBeUndefined();
    });
  });

  describe('CostTypeDuplicated', () => {
    it('should duplicate costtype', () => {
      const costtype = createCosttypes('PRODUCT-AAA');
      const action = new CostTypeDuplicated(costtype);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);

      expect(result.list.length).toBe(1);
      expect(result.duplicatedId).toBe(costtype.id);

      const loadActionn = new ClearDuplicatedCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.duplicatedId).toBe(undefined);
    });
  });

  describe('CostTypeDeleted', () => {
    it('should delete costtype', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const deleteId: string = getCosttypesId(loadResult.list[0]);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostTypeDeleted(deleteId);
      const result: CosttypesState = costtypesReducer(loadResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeTruthy();

      const loadActionn = new ClearDeletedCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.deletedCostTypeId).toBeUndefined();
    });
  });

  describe('CostTypeEdited', () => {
    it('should update costtype', () => {
      const costTypes: CostTypeDto[] = [createCosttypes('PRODUCT-AAA', 'PRODUCT-AAA'), createCosttypes('PRODUCT-ZZZ')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const costType = costTypes[0];
      costType.name = 'PRODUCT-AA';
      const action = new CostTypeEdited(costType);
      const result: CosttypesState = costtypesReducer(loadResult, action);
      expect(result.list[0].name).toBe('PRODUCT-AA');

      const costTypeEditErrorAction = new CostTypeEditError({
        id: costType.id,
        error: { error: 'Updated Error' } as HttpErrorResponse,
      });
      const costTypeEditErrorResult: CosttypesState = costtypesReducer(result, costTypeEditErrorAction);
      expect(costTypeEditErrorResult.updatedError).toEqual({ costType: costType, error: 'Updated Error' });

      const loadActionn = new ClearCostTypeEditError();
      const loadResultt: CosttypesState = costtypesReducer(costTypeEditErrorResult, loadActionn);
      expect(loadResultt.updatedError).toBeUndefined();
    });
  });

  describe('CostTypeRestored', () => {
    it('should restore costtype', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);

      const deleteAction = new CostTypeDeleted('PRODUCT-AAA');
      const deleteResult: CosttypesState = costtypesReducer(loadResult, deleteAction);
      expect(deleteResult.list[0].isDeleted).toBeTruthy();

      const restoreId: string = getCosttypesId(loadResult.list[0]);
      expect(restoreId).toBe('PRODUCT-AAA');
      const action = new CostTypeRestored(loadResult.list[0]);
      const result: CosttypesState = costtypesReducer(deleteResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeFalsy();

      const loadActionn = new ClearRestoredCostType();
      const loadResultt: CosttypesState = costtypesReducer(result, loadActionn);

      expect(loadResultt.restoredCostTypeId).toBe(undefined);
    });
  });

  describe('CostTypeHardDeleted', () => {
    it('should do harddelete', () => {
      const costTypes = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-BBB')];
      const loadAction = new CosttypesLoaded(costTypes);
      const loadResult: CosttypesState = costtypesReducer(initialCostTypeState, loadAction);
      const deleteId: string = getCosttypesId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(2);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostTypeHardDeleted(deleteId);
      const result: CosttypesState = costtypesReducer(loadResult, action);

      expect(result.list.length).toBe(1);

      const actionn = new CostTypeHardDeleted(deleteId);
      const resultt: CosttypesState = costtypesReducer(result, actionn);

      expect(resultt.list.length).toBe(1);
    });
  });

  describe('general', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costtypesReducer(undefined, action);

      expect(result).toBe(initialCostTypeState);
    });
  });
});
