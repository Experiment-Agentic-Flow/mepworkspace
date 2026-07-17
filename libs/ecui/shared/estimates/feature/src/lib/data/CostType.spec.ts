import { CostType } from './cost-type';
import { CostTypeFlags, CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostType', () => {
  let costType: CostType;

  describe('constructor', () => {
    it('should set labor defaults when category is Labor', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode', CostCategory.Labor);
      expect(costType.costCategory).toBe(CostCategory.Labor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
      expect(costType.id).toBe('id-2');
      expect(costType.name).toBe('myName');
      expect(costType.code).toBe('myCode');
      expect(costType.hasRate).toBe(true);
      expect(costType.hasHours).toBe(true);
      expect(costType.isLaborCostType).toBe(true);
      expect(costType.isMaterialCostType).toBe(false);
    });

    it('should set material defaults when category is Material', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode', CostCategory.Material);
      expect(costType.costCategory).toBe(CostCategory.Material);
      expect(costType.costTypeFlags).toBe(
        CostTypeFlags.ConversionZeroIsOne |
          CostTypeFlags.ConversionDoNotRecalc |
          CostTypeFlags.QuantityIsNotTotalizable |
          CostTypeFlags.HasUnit
      );
      expect(costType.hasRate).toBe(false);
      expect(costType.hasHours).toBe(false);
      expect(costType.isMaterialCostType).toBe(true);
      expect(costType.quantityIsNotTotalizable).toBe(true);
    });

    it('should set equipment defaults when category is Equipment', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode', CostCategory.Equipment);
      expect(costType.costCategory).toBe(CostCategory.Equipment);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
      expect(costType.hasRate).toBe(true);
      expect(costType.hasHours).toBe(true);
      expect(costType.isEquipmentCostType).toBe(true);
    });

    it('should set subcontractor defaults when category is Subcontractor', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode', CostCategory.Subcontractor);
      expect(costType.costCategory).toBe(CostCategory.Subcontractor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
      expect(costType.hasRate).toBe(false);
      expect(costType.hasHours).toBe(true);
      expect(costType.isSubcontractorCostType).toBe(true);
    });

    it('should set other defaults when category is Other', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode', CostCategory.Other);
      expect(costType.costCategory).toBe(CostCategory.Other);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
      expect(costType.hasRate).toBe(false);
      expect(costType.hasHours).toBe(false);
      expect(costType.isOtherCostType).toBe(true);
    });

    it('should default to Labor category when no category is provided', () => {
      costType = new CostType('est-1', 'id-2', 'myName', 'myCode');
      expect(costType.costCategory).toBe(CostCategory.Labor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
    });
  });

  describe('defaultRecord', () => {
    it('should return a default record when defaults are reset', () => {
      // COVERAGE_ONLY
      costType = CostType.defaultRecord();
      expect(costType).toBeTruthy();
      CostType.resetDefaults();
      expect(new CostType('est-id', 'id', 'name', 'code').defaultObjectKeys().length).toBeTruthy();
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should create a trackable change update when a field changes', () => {
      // COVERAGE_ONLY
      const subject = new CostType('est-id', 'id', 'name', 'code');
      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });

  describe('toDto', () => {
    it('should serialize and restore field values when converting to and from a dto', () => {
      costType = new CostType('est-id', 'ct-id', 'myName', 'myCode');
      const dto = costType.toDto(true);
      expect(dto['id']).toBe('ct-id');
      expect(dto['name']).toBe('myName');
      expect(dto['code']).toBe('myCode');

      costType.displayNameCostAdjustment = 'Adjustment';
      costType.conversionFlags = CostTypeFlags.QuantityIsNotTotalizable;
      costType.fromDto(dto, true);

      expect(costType.name).toBe('myName');
      expect(costType.code).toBe('myCode');
      expect(costType.id).toBe('ct-id');
      expect(costType.conversionFlags).toBe(CostTypeFlags.HasRate);

      costType.setFieldValue('code', '101');
      expect(costType.getFieldValue('code')).toEqual('101');

      expect(costType.typeDisplayName).toEqual('Cost Type');
    });
  });

  describe('isDefaultType', () => {
    it('should set and clear the IsDefaultCostType flag when toggling isDefaultType', () => {
      costType = new CostType('est-id', 'id', 'name', 'code');
      expect(costType.isDefaultType).toBe(false);
      costType.isDefaultType = true;
      expect(costType.isDefaultType).toBe(true);
      expect(costType.costTypeFlags & CostTypeFlags.IsDefaultCostType).toBeTruthy();
      costType.isDefaultType = false;
      expect(costType.isDefaultType).toBe(false);
      expect(costType.costTypeFlags & CostTypeFlags.IsDefaultCostType).toBe(0);
    });
  });

  describe('hasHours', () => {
    it('should return true when the category is labor, equipment, or subcontractor', () => {
      costType = new CostType('est-id', 'id', 'name', 'code');
      [CostCategory.Labor, CostCategory.Equipment, CostCategory.Subcontractor].forEach((type) => {
        costType.costCategory = type;
        expect(costType.hasHours).toBe(true);
      });
    });

    it('should return false when the category is material or other', () => {
      costType = new CostType('est-id', 'id', 'name', 'code');
      [CostCategory.Material, CostCategory.Other].forEach((type) => {
        costType.costCategory = type;
        expect(costType.hasHours).toBe(false);
      });
    });
  });
});
