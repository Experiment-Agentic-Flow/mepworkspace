import { CostType, CosttypesState } from './costtypes.reducer';
import { costtypesQuery } from './costtypes.selectors';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('Costtypes Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCosttypesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCosttypes = (
      id: string,
      name = '',
      datemodified: Date,
      isNewCostCategory: boolean,
      code: string,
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
      displayNameGrossTotal: string
    ): CostType => ({
      id,
      name: name || `name-${id}`,
      lastModified: datemodified,
      isNewCostCategory,
      code,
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
      displayNameUnitCostAdjusted
    });
    storeState = {
      costtypes: {
        list: [
          createCosttypes(
            'PRODUCT-AAA',
            'PRODUCT-AAA1',
            new Date(),
            true,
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
            ''
          ),
          createCosttypes(
            'PRODUCT-BBB',
            'PRODUCT-BBB1',
            new Date(),
            true,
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
            ''
          ),
          createCosttypes(
            'PRODUCT-CCC',
            'PRODUCT-CCC1',
            new Date(),
            true,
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
            ''
          )
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  xdescribe('Costtypes Selectors', () => {
    it('getAllCosttypes() should return the list of Costtypes', () => {
      const results = costtypesQuery.getAllCosttypes(storeState);
      const selId = getCosttypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCosttypes() should return the selected Entity', () => {
      const result = costtypesQuery.getSelectedCosttypes(storeState);
      const selId = getCosttypesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costtypesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = costtypesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
