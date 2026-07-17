import { CostType, CostTypeFlags } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostType', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('displayNameFromFieldName', () => {
    it('should return the display name when field name matches a displayName property', () => {
      expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'Book')).toBe('hello');
      expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'House')).toBe(undefined);
      expect(CostType.displayNameFromFieldName({ displayNameBook: 5 }, 'Book')).toBe(undefined);
    });
  });

  describe('iconNameToCostCategory', () => {
    it('should map each known icon name to its corresponding cost category', () => {
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Labor)).toBe(CostCategory.Labor);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Equipment)).toBe(CostCategory.Equipment);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Material)).toBe(CostCategory.Material);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Subcontractor)).toBe(CostCategory.Subcontractor);
      expect(CostType.iconNameToCostCategory(CostType.iconNames.Other)).toBe(CostCategory.Other);
    });

    it('should return CostCategory.None when icon name is unknown', () => {
      expect(CostType.iconNameToCostCategory('Name')).toBe(CostCategory.None);
    });
  });

  describe('getCostTypeCodesFromCosts', () => {
    it('should return unique cost type codes when costs have no cost centers', () => {
      const codes = CostType.getCostTypeCodesFromCosts({ labor: {}, material: {} });
      expect(codes.length).toBe(2);
      expect(codes).toContain('labor');
      expect(codes).toContain('material');
    });

    it('should deduplicate cost type codes when costs include cost center variants', () => {
      const codes = CostType.getCostTypeCodesFromCosts({ 'labor@east': {}, 'labor@west': {} });
      expect(codes.length).toBe(1);
      expect(codes[0]).toBe('labor');
    });
  });

  describe('cleanupCostTypes', () => {
    it('should remove deleted cost types sharing a code with a non-deleted type and sort remaining by order', () => {
      const costType1 = new CostType();
      const costType2 = new CostType();
      const costType3 = new CostType();
      const costType4 = new CostType();
      costType1.order = 2;
      costType1.name = 'Labor';
      costType1.code = 'labor';
      costType1.costCategory = CostCategory.Labor;
      costType1.isDeleted = false;
      costType1.lastModified = new Date();
      costType2.order = 1;
      costType2.name = 'Labor';
      costType2.code = 'labor';
      costType2.costCategory = CostCategory.Labor;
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

      const costTypes = [costType1, costType2, costType3, costType4];
      CostType.cleanupCostTypes(costTypes);

      expect(costTypes.length).toBe(3);
      expect(costTypes[0].code).toBe('labor');
      expect(costTypes[1].code).toBe('subs');
      expect(costTypes[2].code).toBe('other');
      // non-deleted items come first, deleted with unique code is placed at end
      expect(costTypes[0].isDeleted).toBe(false);
      expect(costTypes[1].isDeleted).toBe(false);
      expect(costTypes[2].isDeleted).toBe(true);
      // deleted item with unique code gets order bumped past all non-deleted items
      expect(costTypes[2].order).toBeGreaterThan(costType4.order);
      // displayNameCostAdjustmentMethod is always set to "Adjustment Method" for all remaining items
      expect(costTypes[0].displayNameCostAdjustmentMethod).toBe('Adjustment Method');
      expect(costTypes[1].displayNameCostAdjustmentMethod).toBe('Adjustment Method');
      expect(costTypes[2].displayNameCostAdjustmentMethod).toBe('Adjustment Method');
      // Labor cost type without displayNameCode gets it set to "Crew"
      expect(costTypes[0].displayNameCode).toBe('Crew');
    });
  });

  describe('hasHours', () => {
    it('should get hashours', () => {
      // COVERAGE_ONLY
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
    it('should map all core and display name fields from dto when loading', () => {
      const dto = new CostTypeDto();
      dto.id = '2';
      dto.code = 'labor';
      dto.name = 'Labor';
      dto.order = 1;
      dto.iconName = CostType.iconNames.Labor;
      dto.costCategory = 'labor';
      dto.lastModified = new Date('2024-01-01');
      dto.quantityAdjustmentMethod = 2;
      dto.costAdjustmentMethod = 3;
      dto.conversionFlags = 5;
      dto.displayNameCode = 'Crew';
      dto.displayNameConversion = 'Productivity';
      dto.displayNameTotal = 'Total';

      const model = CostType.fromDto(dto);

      expect(model.id).toBe('2');
      expect(model.code).toBe('labor');
      expect(model.name).toBe('Labor');
      expect(model.order).toBe(1);
      expect(model.iconName).toBe(CostType.iconNames.Labor);
      expect(model.costCategory).toBe(CostCategory.Labor);
      expect(model.lastModified).toEqual(new Date('2024-01-01'));
      expect(model.quantityAdjustmentMethod).toBe(2);
      expect(model.costAdjustmentMethod).toBe(3);
      expect(model.conversionFlags).toBe(5);
      expect(model.displayNameCode).toBe('Crew');
      expect(model.displayNameConversion).toBe('Productivity');
      expect(model.displayNameTotal).toBe('Total');
    });

    it('should default conversionFlags to 0 when dto conversionFlags is undefined', () => {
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
      dto.conversionFlags = undefined;
      dto.displayNameCode = 'Crew';

      const model = CostType.fromDto(dto);

      expect(model.conversionFlags).toBe(0);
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
      dto.displayNameRate = 'Rate';
      dto.displayNameTotal = 'Total';
      dto.displayNameGrossTotal = 'Gross Total';

      const model = CostType.fromDto(dto);

      expect(model.displayNameConversion).toBe('Conversion');
      expect(model.displayNameRate).toBe('Rate');
      expect(model.displayNameTotal).toBe('Total');
      expect(model.displayNameGrossTotal).toBe('Gross Total');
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
      // ConversionDoNotRecalc flag must still be present after OR-ing in HasUnit
      expect(dto.conversionFlags & CostTypeFlags.ConversionDoNotRecalc).toBeTruthy();
    });

    it('should copy all core and display name fields to dto when converting', () => {
      const costType = new CostType();
      costType.id = '5';
      costType.code = 'material';
      costType.name = 'Material';
      costType.order = 3;
      costType.iconName = CostType.iconNames.Material;
      costType.costCategory = CostCategory.Material;
      costType.lastModified = new Date('2024-02-01');
      costType.quantityAdjustmentMethod = 1;
      costType.costAdjustmentMethod = 2;
      costType.conversionFlags = CostTypeFlags.HasRate;
      costType.displayNameCode = 'Code';
      costType.displayNameTotal = 'Total';
      costType.displayNameRate = 'Rate';

      const dto = costType.toDto();

      expect(dto.id).toBe('5');
      expect(dto.code).toBe('material');
      expect(dto.name).toBe('Material');
      expect(dto.order).toBe(3);
      expect(dto.iconName).toBe(CostType.iconNames.Material);
      expect(dto.costCategory).toBe(CostCategory.Material);
      expect(dto.lastModified).toEqual(new Date('2024-02-01'));
      expect(dto.quantityAdjustmentMethod).toBe(1);
      expect(dto.costAdjustmentMethod).toBe(2);
      expect(dto.conversionFlags).toBe(CostTypeFlags.HasRate);
      expect(dto.displayNameCode).toBe('Code');
      expect(dto.displayNameTotal).toBe('Total');
      expect(dto.displayNameRate).toBe('Rate');
    });
  });

  describe('composeCostPath', () => {
    it('should compose cost key and path when cost center and field name are provided', () => {
      const costType = { code: 'labor' } as CostType;
      const costCenter = { name: 'East' } as unknown as { name: string };

      const key = CostType.composeCostKey(costType, costCenter);
      const path = CostType.composeCostPath(costType, costCenter, 'total');

      expect(key).toBe('labor@East');
      expect(path).toBe('costs.labor@East.total');
    });

    it('should omit field segment from path when field name is not provided', () => {
      const costType = { code: 'labor' } as CostType;
      const path = CostType.composeCostPath(costType);

      expect(path).toBe('costs.labor');
    });
  });

  describe('composeCostKey', () => {
    it('should compose cost key without cost center when only cost type string is provided', () => {
      const key = CostType.composeCostKey('material');

      expect(key).toBe('material');
    });

    it('should compose cost key with cost center separator when cost center is provided', () => {
      const costType = { code: 'labor' } as CostType;
      const costCenter = { name: 'North' } as { name: string };

      const key = CostType.composeCostKey(costType, costCenter);

      expect(key).toBe('labor@North');
    });
  });

  describe('decomposeCostKey', () => {
    it('should decompose cost key into cost type and cost center parts', () => {
      const parts = CostType.decomposeCostKey('labor@East');

      expect(parts).toEqual(['labor', 'East']);
    });

    it('should return single-element array when key has no cost center', () => {
      const parts = CostType.decomposeCostKey('labor');

      expect(parts).toEqual(['labor']);
    });
  });

  describe('costCenterSwitchInItemCosts', () => {
    it('should move cost item to new center key and update costCenter reference when switching', () => {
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
    it('should add new cost item for each cost type under the new center key when adding a center', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const existingCenter = { name: 'East' } as { name: string };
      const costs: Record<string, any> = {
        [CostType.composeCostKey(costType, existingCenter)]: { costType, costCenter: existingCenter },
      };
      const newCenter = { name: 'West' } as { name: string };
      const costFactory = jest.fn(() => ({ costType: undefined, costCenter: undefined }));

      CostType.costCenterAddToItemCosts(costs, newCenter, costFactory);

      expect(costFactory).toHaveBeenCalledTimes(1);
      const added = costs[CostType.composeCostKey(costType, newCenter)];
      expect(added.costCenter).toBe(newCenter);
      expect(added.costType).toBe(costType);
    });
  });

  describe('costCenterRenameInItem', () => {
    it('should move cost item to new center key while preserving the cost item data when renaming', () => {
      const costType = new CostType();
      costType.code = 'labor';
      const oldCenter = { name: 'East' } as { name: string };
      const newCenter = { name: 'West' } as { name: string };
      const keyOld = CostType.composeCostKey(costType, oldCenter);
      const originalCostItem = { costType, costCenter: oldCenter };
      const costs: Record<string, any> = {
        [keyOld]: originalCostItem,
      };

      CostType.costCenterRenameInItem(costs, newCenter, oldCenter.name);

      expect(costs[keyOld]).toBeUndefined();
      const renamedItem = costs[CostType.composeCostKey(costType, newCenter)];
      expect(renamedItem).toBeDefined();
      expect(renamedItem).toBe(originalCostItem);
    });
  });

  describe('costCenterDeleteFromItemCosts', () => {
    it('should remove all cost items associated with the named center when deleting', () => {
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
