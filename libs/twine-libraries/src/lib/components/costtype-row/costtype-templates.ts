
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { AdjustmentMethod } from "apps/twineui/src/app/viewModel/cost";

// these are templates for creating cost types with the correct initial fields
// TODO: get the correct iconName values
// TODO: revisit the names here to be sure they are what we want
// TODO: perhaps these should be store in the DB
// TODO: someday provide users a way to edit these
// TODO: localize
export class CostTypeTemplates {
    static templates: CostType[] = [
        { 
            id: "",
            code: "",
            name: "Labor",
            order: 1,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Crew",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "Rate",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Rate - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Material",
            order: 2,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.markupPercent,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Price Link",
            displayNameConversion: "Conversion",
            displayNameConversionAdjusted: "Conversion - Adjusted",
            displayNameQuantity: "Quantity",
            displayNameQuantityAdjustment: "Waste",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Quantity - Adjusted",
            displayNameUnit: "Unit",
            displayNameRate: "Price",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Price - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Equipment",
            order: 3,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Fleet",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "Rate",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Rate - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Subcontractor",
            order: 4,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Other",
            order: 5,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "",
            displayNameConversion: "",
            displayNameConversionAdjusted: "",
            displayNameQuantity: "",
            displayNameQuantityAdjustment: "",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "",
            displayNameUnit: "",
            displayNameRate: "",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },

    ];


    static templates2: CostType[] = [
        { 
            id: "",
            code: "",
            name: "Field Labor",
            order: 1,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Crew",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "Rate",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Rate - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Office Labor",
            order: 1,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Crew",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "Rate",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Rate - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Material",
            order: 2,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.markupPercent,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Price Link",
            displayNameConversion: "Conversion",
            displayNameConversionAdjusted: "Conversion - Adjusted",
            displayNameQuantity: "Quantity",
            displayNameQuantityAdjustment: "Waste",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Quantity - Adjusted",
            displayNameUnit: "Unit",
            displayNameRate: "Price",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Price - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Temp Material",
            order: 2,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.markupPercent,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Price Link",
            displayNameConversion: "Conversion",
            displayNameConversionAdjusted: "Conversion - Adjusted",
            displayNameQuantity: "Quantity",
            displayNameQuantityAdjustment: "Waste",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Quantity - Adjusted",
            displayNameUnit: "Unit",
            displayNameRate: "Price",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Price - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Equipment",
            order: 3,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Fleet",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "Rate",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "Rate - Adjusted",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Subcontractor",
            order: 4,
            iconName: "",
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "",
            displayNameConversion: "Productivity",
            displayNameConversionAdjusted: "Productivity - Adjusted",
            displayNameQuantity: "Hours",
            displayNameQuantityAdjustment: "Factor",
            displayNameQuantityAdjustmentMethod: "",
            displayNameQuantityAdjusted: "Hours - Adjusted",
            displayNameUnit: "Productivity Unit",
            displayNameRate: "",
            displayNameCostAdjustment: "Adjustment",
            displayNameCostAdjustmentMethod: "",
            displayNameRateAdjusted: "",
            displayNameUnitCost: "Unit Cost",
            displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
            displayNameTotal: "Total",
            displayNameTotalAdjusted: "Totals - Adjusted",
            displayNameGrossUnitcost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
    ];

    static getTemplates(): CostType[] {
        return CostTypeTemplates.templates;
    }

    static getMockCostTypes(): CostType[] {
        const mock: CostType[] = [];
        let order = 1;
        CostTypeTemplates.templates.forEach(costTypeTemplate => {
            const costType = new CostType();
            CostTypeTemplates.copyTemplate(costType, costTypeTemplate);
            costType.name = costTypeTemplate.name;
            costType.code = costType.name.toIdentifier();
            costType.id = `${order}${order}${order}`;
            costType.order = order++;
            mock.push(costType);
        });

        return mock;
    }

    static getMockCostTypes2(): CostType[] {
        const mock: CostType[] = [];
        let order = 1;
        CostTypeTemplates.templates2.forEach(costTypeTemplate => {
            const costType = new CostType();
            CostTypeTemplates.copyTemplate(costType, costTypeTemplate);
            costType.name = costTypeTemplate.name;
            costType.code = costType.name.toIdentifier();
            costType.id = `${order}${order}${order}`;
            costType.order = order++;
            mock.push(costType);
        });

        return mock;
    }


    static copyTemplate (costType :CostType, costTypeTemplate: CostType) {
        const dontCopy: string[] = [ "code" , "name" ,  "order", "id"];
        Object.keys(costTypeTemplate).forEach(key => {
            if (dontCopy.indexOf(key) < 0)
                costType[key] = costTypeTemplate[key];

        });
    }
}