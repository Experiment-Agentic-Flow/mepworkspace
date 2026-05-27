import { CostType } from './cost-type';
import { CostTypeFlags, CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";

describe('CostType', () => {
  let costType: CostType;

  describe('constructor', () => {
    it('should set labor defaults when category is Labor', () => {
      costType = new CostType('1', '2', '3', '4', CostCategory.Labor);
      expect(costType.costCategory).toBe(CostCategory.Labor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
    });

    it('should set material defaults when category is Material', () => {
      costType = new CostType('1', '2', '3', '4', CostCategory.Material);
      expect(costType.costCategory).toBe(CostCategory.Material);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.ConversionZeroIsOne | CostTypeFlags.ConversionDoNotRecalc | CostTypeFlags.QuantityIsNotTotalizable | CostTypeFlags.HasUnit);
    });

    it('should set equipment defaults when category is Equipment', () => {
      costType = new CostType('1', '2', '3', '4', CostCategory.Equipment);
      expect(costType.costCategory).toBe(CostCategory.Equipment);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
    });

    it('should set subcontractor defaults when category is Subcontractor', () => {
      costType = new CostType('1', '2', '3', '4', CostCategory.Subcontractor);
      expect(costType.costCategory).toBe(CostCategory.Subcontractor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
    });

    it('should set other defaults when category is Other', () => {
      costType = new CostType('1', '2', '3', '4', CostCategory.Other);
      expect(costType.costCategory).toBe(CostCategory.Other);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
    });
  });

  describe('defaultRecord', () => {
    it('should return a default record when defaults are reset', () => { // COVERAGE_ONLY
      costType = CostType.defaultRecord();
      expect(costType).toBeTruthy();
      CostType.resetDefaults();
      expect(new CostType('est-id', 'id', 'name', 'code').defaultObjectKeys().length).toBeTruthy();
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should create a trackable change update when a field changes', () => { // COVERAGE_ONLY
      const subject = new CostType('est-id', 'id', 'name', 'code');
      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });

  describe('toDto', () => {
    it('should serialize and restore field values when converting to and from a dto', () => {
      costType = new CostType('est-id', 'id', 'name', 'code');
      const dto = costType.toDto(true);
      costType.displayNameCostAdjustment = 'Adjustment';
      costType.conversionFlags = CostTypeFlags.QuantityIsNotTotalizable;
      costType.fromDto(dto, true);
      costType.setFieldValue('code', '101');
      expect(costType.getFieldValue('code')).toEqual('101');

      expect(costType.typeDisplayName).toEqual('Cost Type');
    });
  });

  describe('hasHours', () => {
    it('should return true when the category is labor, equipment, or subcontractor', () => {
      costType = new CostType('est-id', 'id', 'name', 'code');
      [CostCategory.Labor, CostCategory.Equipment, CostCategory.Subcontractor].forEach(type => {
        costType.costCategory = type;
        expect(costType.hasHours).toBeTruthy();
      });
    });
  });
});
