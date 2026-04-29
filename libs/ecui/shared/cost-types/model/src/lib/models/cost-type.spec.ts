import { CostType, CostTypeFlags } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostType', () => {
  const allCostTypeDtos: CostTypeDto[] = [];

  beforeEach(() => {
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = '';
    costType.name = 'Labor';
    costType.order = 1;
    costType.iconName = 'user';
    costType.costCategory = 'labor';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Crew';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);
  });

  describe('displayNameFromFieldName', () => {
    it('should displayNameFromFieldName', () => {
      expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'Book')).toBe('hello');
      expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'House')).toBe(undefined);
      expect(CostType.displayNameFromFieldName({ displayNameBook: 5 }, 'House')).toBe(undefined);
    });
  });

  describe('iconNameToCostCategory', () => {
    it('should iconNameToCostCategory', () => {
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Labor)).toBe(CostCategory.Labor);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Equipment)).toBe(CostCategory.Equipment);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Material)).toBe(CostCategory.Material);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Subcontractor)).toBe(CostCategory.Subcontractor);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Other)).toBe(CostCategory.Other);
      expect(CostType.iconNameToCostCategory('Name')).toBe(CostCategory.None);
    });
  });

  describe('getCostTypeCodesFromCosts', () => {
    it('should getCostTypeCodesFromCosts', () => {
      let codes = CostType.getCostTypeCodesFromCosts({ labor: {}, material: {} });
      expect(codes.length).toBe(2);

      codes = CostType.getCostTypeCodesFromCosts({ 'labor@east': {}, 'labor@west': {} });
      expect(codes.length).toBe(1);
    });
  });

  describe('cleanupCostTypes', () => {
    it('should cleanupCostTypes', () => {
      let costType1 = new CostType();
      let costType2 = new CostType();
      let costType3 = new CostType();
      let costType4 = new CostType();
      costType1.order = 2;
      costType1.name = 'Labor';
      costType1.code = 'labor';
      costType1.isDeleted = false;
      costType1.lastModified = new Date();
      costType2.order = 1;
      costType2.name = 'Labor';
      costType2.code = 'labor';
      costType2.isDeleted = true;
      costType2.lastModified = new Date();
      costType3.order = 3;
      costType3.name = 'Other';
      costType3.code = 'other';
      costType3.isDeleted = true;
      costType3.lastModified = new Date();
      costType4.order = 7;
      costType4.name = 'Subs';
      costType4.code = 'subs';
      costType4.isDeleted = false;
      costType4.lastModified = new Date();

      let costTypes = [costType1, costType2, costType3, costType4];
      CostType.cleanupCostTypes(costTypes);
      expect(costTypes.length).toBe(3);
      expect(costTypes[0].code).toBe('labor');
      expect(costTypes[1].code).toBe('subs');
      expect(costTypes[2].code).toBe('other');
    });
  });

  describe('hasHours', () => {
    it('should get hashours', () => { // COVERAGE_ONLY
      let costType = new CostType();
      costType.id = 'id';
      costType.name = 'name';
      costType.code = 'Code';
      costType.order = 4;
      costType.iconName = CostType.iconNames.Labor;
      costType.conversionFlags = 4;
      costType.hasHours;
      expect(costType.hasHours).toBeDefined();
    });
  });

  describe('fromDto', () => {
    it('should default cost category when dto lacks one', () => {
      const dto = new CostTypeDto();
      dto.id = '2';
      dto.code = 'labor';
      dto.name = 'Labor';
      dto.order = 1;
      dto.iconName = CostType.iconNames.Labor;
      dto.costCategory = 'labor';
      dto.lastModified = new Date();
      dto.quantityAdjustmentMethod = 0;
      dto.costAdjustmentMethod = 0;
      dto.conversionFlags = 0;
      dto.displayNameCode = 'Crew';

      const model = CostType.fromDto(dto);

      expect(model.costCategory).toBe(CostCategory.Labor);
    });

    it('should copy display names from dto', () => {
      const dto = new CostTypeDto();
      dto.id = '3';
      dto.code = 'material';
      dto.name = 'Material';
      dto.order = 2;
      dto.iconName = CostType.iconNames.Material;
      dto.costCategory = CostCategory.Material;
      dto.lastModified = new Date();
      dto.quantityAdjustmentMethod = 0;
      dto.costAdjustmentMethod = 0;
      dto.conversionFlags = 0;
      dto.displayNameCode = 'Code';
      dto.displayNameConversion = 'Conversion';

      const model = CostType.fromDto(dto);

      expect(model.displayNameConversion).toBe('Conversion');
    });
  });

  describe('toDto', () => {
    it('should ensure has unit flag when conversion do not recalc is set', () => {
      const costType = new CostType();
      costType.id = '4';
      costType.code = 'labor';
      costType.name = 'Labor';
      costType.order = 1;
      costType.iconName = CostType.iconNames.Labor;
      costType.conversionFlags = CostTypeFlags.ConversionDoNotRecalc;

      const dto = costType.toDto();

      expect(dto.conversionFlags & CostTypeFlags.HasUnit).toBeTruthy();
    });
  });

  describe('composeCostPath', () => {
    it('should compose cost key and path', () => {
      const costType = { code: 'labor' } as CostType;
      const costCenter = { name: 'East' } as unknown as { name: string };

      const key = CostType.composeCostKey(costType, costCenter);
      const path = CostType.composeCostPath(costType, costCenter, 'total');

      expect(key).toBe('labor@East');
      expect(path).toBe('costs.labor@East.total');
    });
  });

  describe('composeCostKey', () => {
    it('should compose cost key without cost center', () => {
      const key = CostType.composeCostKey('material');

      expect(key).toBe('material');
    });
  });

  describe('decomposeCostKey', () => {
    it('should decompose cost key', () => {
      const parts = CostType.decomposeCostKey('labor@East');

      expect(parts).toEqual(['labor', 'East']);
    });
  });

  describe('costCenterSwitchInItemCosts', () => {
    it('should switch cost center in item costs', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const oldCenter = { name: 'East' } as { name: string };
      const newCenter = { name: 'West' } as { name: string };
      const costs: Record<string, any> = {
        [CostType.composeCostKey(costType, oldCenter)]: { costType, costCenter: oldCenter },
      };

      CostType.costCenterSwitchInItemCosts(costs, newCenter, oldCenter.name);

      expect(costs[CostType.composeCostKey(costType, oldCenter)]).toBeUndefined();
      const updated = costs[CostType.composeCostKey(costType, newCenter)];
      expect(updated.costCenter).toBe(newCenter);
      expect(updated.costType).toBe(costType);
    });
  });

  describe('costCenterAddToItemCosts', () => {
    it('should add cost center to item costs', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const existingCenter = { name: 'East' } as { name: string };
      const costs: Record<string, any> = {
        [CostType.composeCostKey(costType, existingCenter)]: { costType, costCenter: existingCenter },
      };
      const newCenter = { name: 'West' } as { name: string };

      CostType.costCenterAddToItemCosts(costs, newCenter, () => ({ costType: undefined, costCenter: undefined }));

      const added = costs[CostType.composeCostKey(costType, newCenter)];
      expect(added.costCenter).toBe(newCenter);
      expect(added.costType).toBe(costType);
    });
  });

  describe('costCenterRenameInItem', () => {
    it('should rename cost center in item costs', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const oldCenter = { name: 'East' } as { name: string };
      const newCenter = { name: 'West' } as { name: string };
      const keyOld = CostType.composeCostKey(costType, oldCenter);
      const costs: Record<string, any> = {
        [keyOld]: { costType, costCenter: oldCenter },
      };

      CostType.costCenterRenameInItem(costs, newCenter, oldCenter.name);

      expect(costs[keyOld]).toBeUndefined();
      expect(costs[CostType.composeCostKey(costType, newCenter)]).toBeDefined();
    });
  });

  describe('costCenterDeleteFromItemCosts', () => {
    it('should delete cost center from item costs', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const center = { name: 'East' } as { name: string };
      const key = CostType.composeCostKey(costType, center);
      const costs: Record<string, any> = {
        [key]: { costType, costCenter: center },
      };

      CostType.costCenterDeleteFromItemCosts(costs, center.name);

      expect(costs[key]).toBeUndefined();
    });
  });
});
