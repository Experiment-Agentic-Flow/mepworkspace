import { RecalcOnChanges } from './recalc-on-changes';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { Cost as CostItem } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AdjustmentMethod } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { nameof } from '@hcworkspace/ecui/utils-common';

describe('RecalcOnChanges', () => {
  let costItem: CostItem;
  const testRate = 12345;

  beforeEach(() => {
    costItem = new CostItem();

    // wireup the costitem
    const costType = new CostType();

    // Copied from cost-type-row.component.spec.ts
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
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = 'Productivity Unit';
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

    const costCenter = new CostCenter();

    costCenter.id = '1';
    costCenter.name = 'Central';

    costItem.costCenter = costCenter;
    costItem.costType = costType;
    costItem.rate = testRate;
  });

  describe('recalcCostItem', () => {
    it('should return change updates for supported field changes', () => {
      // COVERAGE_ONLY
      // Test coverage for now
      // TODO: Right test

      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('rate'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversion'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('quantityAdjustment'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionInverted'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionByUnit'), 10)).toBeDefined();

      costItem.quantityAdjustment = 1;
      costItem.conversion = 1;
      costItem.costType.conversionFlags = 1;
      costItem.conversionByUnitIsInverted = true;
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('rate'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('quantityAdjustment'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversion'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionInverted'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionByUnit'), 10)).toBeDefined();

      costItem.conversion = 0;
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('rate'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('quantityAdjustment'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversion'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionInverted'), 10)).toBeDefined();
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('conversionByUnit'), 10)).toBeDefined();

      costItem.costType.conversionFlags = 2;
      costItem.quantityAdjustment = 1;
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();

      costItem.conversion = 1;
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();

      costItem.rate = 0;
      expect(RecalcOnChanges.recalcCostItem(costItem, nameof('unitCost'), 10)).toBeDefined();
    });
  });

  describe('calculateAdjustedFromBase', () => {
    it('should return base multiplied by adjustment when method is Multiply', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.Multiply)).toBe(10);
    });

    it('should return base value unchanged when method is Multiply and adjustment is zero', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 0, AdjustmentMethod.Multiply)).toBe(5);
    });

    it('should return base plus percentage markup when method is MarkupPercent', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.MarkupPercent)).toBe(7.5);
    });

    it('should return base plus fixed amount when method is MarkupAmount', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.MarkupAmount)).toBe(7);
    });

    it('should return base minus percentage discount when method is DiscountPercent', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.DiscountPercent)).toBe(2.5);
    });

    it('should return base minus fixed amount when method is DiscountAmount', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.DiscountAmount)).toBe(3);
    });

    it('should return base grossed up by margin when method is MarginPercent', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.MarginPercent)).toBe(10);
    });

    it('should return base value unchanged when method is MarginPercent and adjustment is 100 or more', () => {
      expect(RecalcOnChanges.calculateAdjustedFromBase(5, 110, AdjustmentMethod.MarginPercent)).toBe(5);
    });
  });

  describe('calculateBaseFromAdjusted', () => {
    it('should return adjusted divided by factor when method is Multiply', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 2, AdjustmentMethod.Multiply)).toBe(2.5);
    });

    it('should return adjusted divided by markup factor when method is MarkupPercent', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(6, 200, AdjustmentMethod.MarkupPercent)).toBe(2);
    });

    it('should return adjusted value unchanged when method is MarkupPercent and adjustment is -100', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, -100, AdjustmentMethod.MarkupPercent)).toBe(5);
    });

    it('should return adjusted minus fixed amount when method is MarkupAmount', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(10, 4, AdjustmentMethod.MarkupAmount)).toBe(6);
    });

    it('should return adjusted divided by discount factor when method is DiscountPercent', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 50, AdjustmentMethod.DiscountPercent)).toBe(10);
    });

    it('should return adjusted value unchanged when method is DiscountPercent and adjustment is 100', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 100, AdjustmentMethod.DiscountPercent)).toBe(5);
    });

    it('should return adjusted plus fixed amount when method is DiscountAmount', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 3, AdjustmentMethod.DiscountAmount)).toBe(8);
    });

    it('should return adjusted multiplied by margin factor when method is MarginPercent', () => {
      expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 50, AdjustmentMethod.MarginPercent)).toBe(2.5);
    });
  });

  describe('conversionFieldChange', () => {
    it('should return inverted conversion value when fieldName is conversionInverted', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversionInverted'), 4)).toEqual({
        fieldName: 'conversion',
        value: 0.25,
        changedUiFields: Object({}),
      });
    });

    it('should return zero conversion when fieldName is conversionInverted and value is undefined', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversionInverted'), undefined)).toEqual({
        fieldName: 'conversion',
        value: 0,
        changedUiFields: Object({}),
      });
    });

    it('should return direct conversion value when fieldName is conversionByUnit and item is not inverted', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversionByUnit'), 1)).toEqual({
        fieldName: 'conversion',
        value: 1,
        changedUiFields: Object({}),
      });
    });

    it('should return inverted conversion value when fieldName is conversionByUnit and item is inverted', () => {
      const item = new CostItem();
      item.conversionByUnitIsInverted = true;
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversionByUnit'), 4)).toEqual({
        fieldName: 'conversion',
        value: 0.25,
        changedUiFields: Object({}),
      });
    });

    it('should return zero conversion when fieldName is conversionByUnit, item is inverted, and value is undefined', () => {
      const item = new CostItem();
      item.conversionByUnitIsInverted = true;
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversionByUnit'), undefined)).toEqual({
        fieldName: 'conversion',
        value: 0,
        changedUiFields: Object({}),
      });
    });

    it('should return conversion value unchanged when fieldName is conversion', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('conversion'), 1)).toEqual({
        fieldName: 'conversion',
        value: 1,
        changedUiFields: Object({}),
      });
    });

    it('should return flags update and changedUiFields with conversionByUnit when fieldName is conversionUnit', () => {
      const item = new CostItem();
      const result = RecalcOnChanges.conversionFieldChange(item, nameof('conversionUnit'), 1);
      expect(result).toEqual({ fieldName: 'flags', value: 0, changedUiFields: Object({ conversionByUnit: 0 }) });
      expect(item.flags).toBe(0);
    });

    it('should return unitCost with changedUiFields containing conversionByUnit when fieldName is unitCost', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('unitCost'), 1)).toEqual({
        fieldName: 'unitCost',
        value: 1,
        changedUiFields: Object({ conversionByUnit: 0 }),
      });
    });

    it('should return undefined when fieldName is not a recognized conversion field', () => {
      const item = new CostItem();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('code'), undefined)).toBeUndefined();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('code'), true)).toBeUndefined();
      expect(RecalcOnChanges.conversionFieldChange(item, nameof('code'), '')).toBeUndefined();
    });
  });

  describe('fixFractionalErrors', () => {
    it('should return value unchanged when decimal precision is within tolerance', () => {
      expect(RecalcOnChanges.fixFractionalErrors(2.99999)).toBe(2.99999);
      expect(RecalcOnChanges.fixFractionalErrors(2.12345678901234)).toBe(2.12345678901234);
      expect(RecalcOnChanges.fixFractionalErrors(2.49999999998432)).toBe(2.49999999998432);
      expect(RecalcOnChanges.fixFractionalErrors(2.9999988)).toBe(2.9999988);
    });

    it('should round to nearest integer when value has excessive trailing nines', () => {
      expect(RecalcOnChanges.fixFractionalErrors(2.9999999)).toBe(3);
    });

    it('should return exact integer when value is already a whole number', () => {
      expect(RecalcOnChanges.fixFractionalErrors(223.0)).toBe(223);
    });
  });
});
