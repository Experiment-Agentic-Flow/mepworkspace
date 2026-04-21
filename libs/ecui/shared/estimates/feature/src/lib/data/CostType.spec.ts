import { CostType } from './CostType';
import { CostTypeFlags, CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";
import { CostType as CostTypeVM } from "@hcworkspace/ecui/shared/cost-types/model";

describe('Cost Type', () => {
    let costType: CostType;

  describe('constructor', () => {    
    it('labor', () => {
      costType = new CostType("1", "2", "3", "4", CostCategory.Labor);
      expect(costType.costCategory).toBe(CostCategory.Labor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
    });
    it('material', () => {
      costType = new CostType("1", "2", "3", "4", CostCategory.Material);
      expect(costType.costCategory).toBe(CostCategory.Material);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.ConversionZeroIsOne | CostTypeFlags.ConversionDoNotRecalc |  CostTypeFlags.QuantityIsNotTotalizable | CostTypeFlags.HasUnit);
    });
    it('equipment', () => {
      costType = new CostType("1", "2", "3", "4", CostCategory.Equipment);
      expect(costType.costCategory).toBe(CostCategory.Equipment);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.HasRate);
    });
    it('subcontractor', () => {
      costType = new CostType("1", "2", "3", "4", CostCategory.Subcontractor);
      expect(costType.costCategory).toBe(CostCategory.Subcontractor);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
    });
    it('other', () => {
      costType = new CostType("1", "2", "3", "4", CostCategory.Other);
      expect(costType.costCategory).toBe(CostCategory.Other);
      expect(costType.costTypeFlags).toBe(CostTypeFlags.None);
    });
  });

    it('default record', () => {
        costType = CostType.defaultRecord();
        expect(costType).toBeTruthy();
        CostType.resetDefaults();
        expect(new CostType('est-id', 'id', 'name', 'code').defaultObjectKeys().length).toBeTruthy();
    });

    it('recalcOnFieldChange',()=>{
        const subject = new CostType('est-id', 'id', 'name', 'code');
        expect(subject.recalcOnFieldChange('code', "", "")).toBeDefined();
    });

    it('toDto',()=>{
        costType = new CostType('est-id', 'id', 'name', 'code');
        const dto = costType.toDto(true);
        costType.displayNameCostAdjustment = "Adjustment";
        costType.conversionFlags = CostTypeFlags.QuantityIsNotTotalizable;
        costType.fromDto(dto,true);
        costType.setFieldValue('code','101');
        expect(costType.getFieldValue('code')).toEqual('101');

        expect(costType.typeDisplayName).toEqual('Cost Type');
    });

    it('hasHours', () => {
        costType = new CostType('est-id', 'id', 'name', 'code');
        [CostCategory.Labor, CostCategory.Equipment, CostCategory.Subcontractor].forEach(type => {
            costType.costCategory = type;
            expect(costType.hasHours).toBeTruthy();
        });
    });
});
