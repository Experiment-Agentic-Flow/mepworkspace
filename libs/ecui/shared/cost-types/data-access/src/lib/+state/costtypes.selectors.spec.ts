import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypesState } from './costtypes-state.interface';
import { costtypesQuery } from './costtypes.selectors';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('Costtypes Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCosttypesId = (it) => it['id'];
  const UPDATEDERROR_MSG = 'No Updated Error';

  let storeState;

  beforeEach(() => {
    const createCosttypes = (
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
    storeState = {
      costtypes: {
        list: [
          createCosttypes(
            'PRODUCT-AAA',
            'PRODUCT-AAA1',
            new Date(),
            '',
            '',
            '',
            0,
            0,
            0,
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            0
          ),
          createCosttypes(
            'PRODUCT-BBB',
            'PRODUCT-BBB1',
            new Date(),
            '',
            '',
            '',
            0,
            0,
            0,
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            0
          ),
          createCosttypes(
            'PRODUCT-CCC',
            'PRODUCT-CCC1',
            new Date(),
            '',
            '',
            '',
            0,
            0,
            0,
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            0
          ),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        created: undefined,
        createdId: undefined,
        duplicatedId: undefined,
        deletedCostTypeId: undefined,
        restoredCostTypeId: undefined,
        updatedError: undefined,
      },
    };
  });

  describe('getAllCostTypes', () => {
    it('getAllCostTypes() should return the list of Costtypes', () => {
      const results = costtypesQuery.getAllCostTypes(storeState);
      const selId = getCosttypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('getLoaded', () => {
    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costtypesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getError', () => {
    it("getError() should return the current 'error' storeState", () => {
      const result = costtypesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdatedError', () => {
    it("getUpdatedError() should return the current 'updatederror' storeState", () => {
      let result = costtypesQuery.getUpdatedError(storeState);
      expect(result).toBeUndefined();
      const costType = new CostTypeDto();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          updatedError: { costType: costType, error: 'error' },
        },
      };

      result = costtypesQuery.getUpdatedError(storeState);
      expect(result.error).toBe('error');
      expect(result.costType).toBe(costType);
    });
  });

  describe('getCreated', () => {
    it("getCreated() should return the current 'created' status", () => {
      let result = costtypesQuery.getCreated(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          created: storeState.costtypes.list[0],
        },
      };
      result = costtypesQuery.getCreated(storeState);
      expect(result.id).toBe('PRODUCT-AAA');
    });
  });

  describe('getDuplicatedCostTypeId', () => {
    it('getDuplicateCostTypeID() should return the current duplicate status', () => {
      let result = costtypesQuery.getDuplicatedCostTypeId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          duplicatedId: storeState.costtypes.list[1].id,
        },
      };
      result = costtypesQuery.getDuplicatedCostTypeId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });

  describe('getCreatedId', () => {
    it("getCreatedId() should return the current 'createdId' storeState", () => {
      let result = costtypesQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          createdId: storeState.costtypes.list[1].id,
        },
      };
      result = costtypesQuery.getCreatedId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });

  describe('getDeletedCostType', () => {
    it("getDeletedCosttype() should return the current 'deletedCosttypeId' storeState", () => {
      let result = costtypesQuery.getDeletedCostType(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          deletedCostTypeId: storeState.costtypes.list[1].id,
        },
      };
      result = costtypesQuery.getDeletedCostType(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });

  describe('getRestoredCostTypeId', () => {
    it("getRestoredCosttype() should return the current 'RestoredCosttypeId' storeState", () => {
      let result = costtypesQuery.getRestoredCostTypeId(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costtypes: {
          ...storeState.costtypes,
          restoredCostTypeId: storeState.costtypes.list[1].id,
        },
      };
      result = costtypesQuery.getRestoredCostTypeId(storeState);
      expect(result).toBe('PRODUCT-BBB');
    });
  });
});
