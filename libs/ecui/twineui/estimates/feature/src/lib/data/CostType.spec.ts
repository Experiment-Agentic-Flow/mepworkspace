import { CostType } from './CostType';
import { CostTypeFlags, CostCategory } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { CostType as CostTypeVM } from "@hcworkspace/ecui/shared/cost-types/data-access";

describe('Cost Type', () => {
    let costType: CostType;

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

    it('iconNameToCostCategory',()=>{
        expect(CostType.iconNameToCostCategory(CostTypeVM.iconNames.Labor)).toEqual(CostCategory.Labor);
        expect(CostType.iconNameToCostCategory(CostTypeVM.iconNames.Equipment)).toEqual(CostCategory.Equipment);
        expect(CostType.iconNameToCostCategory(CostTypeVM.iconNames.Material)).toEqual(CostCategory.Material);
        expect(CostType.iconNameToCostCategory(CostTypeVM.iconNames.Subcontractor)).toEqual(CostCategory.Subcontractor);
        expect(CostType.iconNameToCostCategory(CostTypeVM.iconNames.Other)).toEqual(CostCategory.Other);
    });

    it('hasHours', () => {
        costType = new CostType('est-id', 'id', 'name', 'code');
        [CostCategory.Labor, CostCategory.Equipment, CostCategory.Subcontractor].forEach(type => {
            costType.costCategory = type;
            expect(costType.hasHours).toBeTruthy();
        });
    });
});
