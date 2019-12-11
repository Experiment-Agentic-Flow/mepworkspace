import { CosttypesState } from './costtypes.reducer';
import { costtypesQuery } from './costtypes.selectors';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';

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
    storeState = {
      costtypes: {
        list: [
          createCosttypes(
            'PRODUCT-AAA',
            'PRODUCT-AAA1',
            new Date(),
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
            0
          ),
          createCosttypes(
            'PRODUCT-BBB',
            'PRODUCT-BBB1',
            new Date(),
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
            0
          ),
          createCosttypes(
            'PRODUCT-CCC',
            'PRODUCT-CCC1',
            new Date(),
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
            0
          )
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  xdescribe('Costtypes Selectors', () => {
    it('getAllCostTypes() should return the list of Costtypes', () => {
      const results = costtypesQuery.getAllCostTypes(storeState);
      const selId = getCosttypesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCostTypes() should return the selected Entity', () => {
      const result = costtypesQuery.getSelectedCostTypes(storeState);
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
