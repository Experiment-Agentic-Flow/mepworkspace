import { CosttypesLoaded } from './costtypes.actions';
import { CosttypesState, initialCostTypeState, costtypesReducer } from './costtypes.reducer';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('Costtypes Reducer', () => {
  const getCosttypesId = it => it['id'];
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

  xdescribe('valid Costtypes actions ', () => {
    it('should return set the list of known Costtypes', () => {
      const costtypess = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-zzz')];
      const action = new CosttypesLoaded(costtypess);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);
      const selId: string = getCosttypesId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  xdescribe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costtypesReducer(initialCostTypeState, action);

      expect(result).toBe(initialCostTypeState);
    });
  });
});
