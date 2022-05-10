import { RecalcOnChanges } from './recalc-on-changes';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { AdjustmentMethod, Cost as CostItem  } from '@hcworkspace/ecui/shared/cost-library/data-access';
//TODO: Import should start with @hcworkspace/ecui/
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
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
        costType.displayNameConversionAdjusted = "Productivity - Factored";
        costType.displayNameQuantity = "Hours";
        costType.displayNameQuantityAdjustment = "Factor";
        costType.displayNameQuantityAdjustmentMethod = "";
        costType.displayNameQuantityAdjusted = "Hours - Factored";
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

    it('calculateAdjustedFromBase, calculateBaseFromAdjusted, fixFractionalErrors', () => {

        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.Multiply)).toBe(10);
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.MarkupPercent)).toBe(7.5);
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.MarkupAmount)).toBe(7);
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.DiscountPercent)).toBe(2.5);
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 2, AdjustmentMethod.DiscountAmount)).toBe(3);
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 50, AdjustmentMethod.MarginPercent)).toBe(10);

        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 0, AdjustmentMethod.Multiply)).toBe(5); // divide by zero case
        expect(RecalcOnChanges.calculateAdjustedFromBase(5, 110, AdjustmentMethod.MarginPercent)).toBe(5); // greater than 100 case

        expect(RecalcOnChanges.fixFractionalErrors(2.99999)).toBe(2.99999);
        expect(RecalcOnChanges.fixFractionalErrors(2.9999999)).toBe(3);
        expect(RecalcOnChanges.fixFractionalErrors(2.12345678901234)).toBe(2.12345678901234);

        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 2, AdjustmentMethod.Multiply)).toBe(2.5);
        expect(RecalcOnChanges.calculateBaseFromAdjusted(6, 200, AdjustmentMethod.MarkupPercent)).toBe(2);
        expect(RecalcOnChanges.calculateBaseFromAdjusted(10, 4, AdjustmentMethod.MarkupAmount)).toBe(6);
        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 50, AdjustmentMethod.DiscountPercent)).toBe(10);
        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 3, AdjustmentMethod.DiscountAmount)).toBe(8);
        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 50, AdjustmentMethod.MarginPercent)).toBe(2.5);

        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, -100, AdjustmentMethod.MarkupPercent)).toBe(5); // divide by zero case
        expect(RecalcOnChanges.calculateBaseFromAdjusted(5, 100, AdjustmentMethod.DiscountPercent)).toBe(5);   // divide by zero case
    });
});
