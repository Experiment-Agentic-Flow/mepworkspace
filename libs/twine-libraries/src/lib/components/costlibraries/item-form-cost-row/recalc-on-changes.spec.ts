import { RecalcOnChanges } from './recalc-on-changes';
import { Cost as CostItem } from '../../..//models/viewmodel/cost';
import { CostType } from '../../..//models/viewmodel/costtype';
import { CostCenter } from '../../..//models/viewmodel/costcenter';
import { nameof } from "../../../utils/nameof";

describe('RecalcOnChanges', () => {
    let costItem: CostItem;
    let testRate = 12345;

    beforeEach(() => {
        costItem = new CostItem();

        // wireup the costitem
        const costType = new CostType();

        // Copied from cost-type-row.component.spec.ts
        costType.id = '1';
        costType.code = "";
        costType.name = "Labor";
        costType.order = 1;
        costType.iconName = "user";
        costType.costCategory = "labor";
        costType.lastModified = undefined;
        costType.quantityAdjustmentMethod = 1;
        costType.costAdjustmentMethod = 1;
        costType.conversionFlags = 0;
        costType.displayNameCode = "Crew";
        costType.displayNameConversion = "Productivity";
        costType.displayNameConversionAdjusted = "Productivity - Adjusted";
        costType.displayNameQuantity = "Hours";
        costType.displayNameQuantityAdjustment = "Factor";
        costType.displayNameQuantityAdjustmentMethod = "";
        costType.displayNameQuantityAdjusted = "Hours - Adjusted";
        costType.displayNameUnit = "Productivity Unit";
        costType.displayNameRate = "Rate";
        costType.displayNameCostAdjustment = "Adjustment";
        costType.displayNameCostAdjustmentMethod = "";
        costType.displayNameRateAdjusted = "Rate - Adjusted";
        costType.displayNameUnitCost = "Unit Cost";
        costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted";
        costType.displayNameTotal = "Total";
        costType.displayNameTotalAdjusted = "Total - Adjusted";
        costType.displayNameGrossUnitCost = "Gross Unit Cost";
        costType.displayNameGrossTotal = "Gross Total";

        const costCenter = new CostCenter();

        costCenter.id = "1";
        costCenter.name = "Central";
    
        costItem.costCenter = costCenter;
        costItem.costType = costType;
        costItem.rate = testRate;
    });

    it('recalcCostItem', () => {
        // Test coverage for now
        // TODO: Right test
        expect(RecalcOnChanges.recalcCostItem(costItem, nameof<CostItem>("rate"), 10)).toBeDefined();
        expect(RecalcOnChanges.recalcCostItem(costItem, nameof<CostItem>("conversion"), 10)).toBeDefined();
        expect(RecalcOnChanges.recalcCostItem(costItem, nameof<CostItem>("unitCost"), 10)).toBeDefined();
        expect(RecalcOnChanges.recalcCostItem(costItem, nameof<CostItem>("quantityAdjustment"), 10)).toBeDefined();
    });
});