
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostTypeDto } from "apps/twineui/src/app/dto/costtype";
import { AdjustmentMethod } from "apps/twineui/src/app/viewModel/cost";
import { CosttypeRowComponent } from "./costtype-row.component";

export type CostTypeTemplate = CostTypeDto;


// these are templates for creating cost types with the correct initial fields
// TODO: get the correct iconName values
// TODO: revisit the names here to be sure they are what we want
// TODO: perhaps these should be store in the DB
// TODO: someday provide users a way to edit these
// TODO: localize
export class CostTypeTemplates {
    static templates: CostTypeTemplate[] = [
        { 
            id: "1",
            code: "",
            name: "Labor",
            order: 1,
            iconName: "",
            lastModified: undefined,
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Labor Crew",
            displayNameConversion: "Labor Productivity",
            displayNameConversionAdjusted: "Labor Productivity - Adjusted",
            displayNameQuantity: "Labor Hours",
            displayNameQuantityAdjustment: "Labor Factor",
            displayNameQuantityAdjustmentMethod: "Labor",
            displayNameQuantityAdjusted: "Labor Hours - Adjusted",
            displayNameUnit: "Labor Productivity Unit",
            displayNameRate: "Labor Rate",
            displayNameCostAdjustment: "Labor Adjustment",
            displayNameCostAdjustmentMethod: "Labor",
            displayNameRateAdjusted: "Labor Rate - Adjusted",
            displayNameUnitCost: "Labor Unit Cost",
            displayNameUnitCostAdjusted: "Labor Unit Cost - Adjusted",
            displayNameTotal: "Labor Total",
            displayNameTotalAdjusted: "Labor Totals - Adjusted",
            displayNameGrossUnitCost: "Labor Gross Unit Cost",
            displayNameGrossTotal: "Labor Gross Total",
        },
        { 
            id: "2",
            code: "",
            name: "Equipment",
            order: 2,
            iconName: "",
            lastModified: undefined,
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Equipment Fleet",
            displayNameConversion: "Equipment Productivity",
            displayNameConversionAdjusted: "Equipment Productivity - Adjusted",
            displayNameQuantity: "Equipment Hours",
            displayNameQuantityAdjustment: "Equipment Factor",
            displayNameQuantityAdjustmentMethod: "Equipment",
            displayNameQuantityAdjusted: "Equipment Hours - Adjusted",
            displayNameUnit: "Equipment Productivity Unit",
            displayNameRate: "Equipment Rate",
            displayNameCostAdjustment: "Equipment Adjustment",
            displayNameCostAdjustmentMethod: "Equipment",
            displayNameRateAdjusted: "Equipment Rate - Adjusted",
            displayNameUnitCost: "Equipment Unit Cost",
            displayNameUnitCostAdjusted: "Equipment Unit Cost - Adjusted",
            displayNameTotal: "Equipment Total",
            displayNameTotalAdjusted: "Equipment Totals - Adjusted",
            displayNameGrossUnitCost: "Equipment Gross Unit Cost",
            displayNameGrossTotal: "Equipment Gross Total",
        },
        { 
            id: "3",
            code: "",
            name: "Material",
            order: 3,
            iconName: "",
            lastModified: undefined,
            quantityAdjustmentMethod: AdjustmentMethod.markupPercent,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Material Price Link",
            displayNameConversion: "Material Conversion",
            displayNameConversionAdjusted: "Material Conversion - Adjusted",
            displayNameQuantity: "Material Quantity",
            displayNameQuantityAdjustment: "Material Waste",
            displayNameQuantityAdjustmentMethod: "Material",
            displayNameQuantityAdjusted: "Material Quantity - Adjusted",
            displayNameUnit: "Material Unit",
            displayNameRate: "Material Price",
            displayNameCostAdjustment: "Material Adjustment",
            displayNameCostAdjustmentMethod: "Material",
            displayNameRateAdjusted: "Material Price - Adjusted",
            displayNameUnitCost: "Material Unit Cost",
            displayNameUnitCostAdjusted: "Material Unit Cost - Adjusted",
            displayNameTotal: "Material Total",
            displayNameTotalAdjusted: "Material Totals - Adjusted",
            displayNameGrossUnitCost: "Material Gross Unit Cost",
            displayNameGrossTotal: "Material Gross Total",
        },
        { 
            id: "4",
            code: "",
            name: "Subcontractor",
            order: 4,
            iconName: "",
            lastModified: undefined,
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Subcontractor",
            displayNameConversion: "Subcontractor Productivity",
            displayNameConversionAdjusted: "Subcontractor Productivity - Adjusted",
            displayNameQuantity: "Subcontractor Hours",
            displayNameQuantityAdjustment: "Subcontractor Factor",
            displayNameQuantityAdjustmentMethod: "Subcontractor",
            displayNameQuantityAdjusted: "Subcontractor Hours - Adjusted",
            displayNameUnit: "Subcontractor Productivity Unit",
            displayNameRate: "Subcontractor",
            displayNameCostAdjustment: "Subcontractor Adjustment",
            displayNameCostAdjustmentMethod: "Subcontractor",
            displayNameRateAdjusted: "Subcontractor",
            displayNameUnitCost: "Subcontractor Unit Cost",
            displayNameUnitCostAdjusted: "Subcontractor Unit Cost - Adjusted",
            displayNameTotal: "Subcontractor Total",
            displayNameTotalAdjusted: "Subcontractor Totals - Adjusted",
            displayNameGrossUnitCost: "Subcontractor Gross Unit Cost",
            displayNameGrossTotal: "Subcontractor Gross Total",
        },
        { 
            id: "5",
            code: "",
            name: "Other",
            order: 5,
            iconName: "",
            lastModified: undefined,
            quantityAdjustmentMethod: AdjustmentMethod.multiply,
            costAdjustmentMethod: AdjustmentMethod.multiply,
            displayNameCode: "Other",
            displayNameConversion: "Other",
            displayNameConversionAdjusted: "Other",
            displayNameQuantity: "Other",
            displayNameQuantityAdjustment: "Other",
            displayNameQuantityAdjustmentMethod: "Other",
            displayNameQuantityAdjusted: "Other",
            displayNameUnit: "Other",
            displayNameRate: "Other",
            displayNameCostAdjustment: "Other Adjustment",
            displayNameCostAdjustmentMethod: "Other",
            displayNameRateAdjusted: "Other",
            displayNameUnitCost: "Other Unit Cost",
            displayNameUnitCostAdjusted: "Other Unit Cost - Adjusted",
            displayNameTotal: "Other Total",
            displayNameTotalAdjusted: "Other Totals - Adjusted",
            displayNameGrossUnitCost: "Other Gross Unit Cost",
            displayNameGrossTotal: "Other Gross Total",
        },

    ];


    static templates2: CostTypeTemplate[] = [
        { 
            id: "",
            code: "",
            name: "Field Labor",
            order: 1,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Office Labor",
            order: 1,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Material",
            order: 2,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Temp Material",
            order: 2,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Equipment",
            order: 3,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
        { 
            id: "",
            code: "",
            name: "Subcontractor",
            order: 4,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
        },
    ];

    static getTemplates(): CostTypeTemplate[] {
        return CostTypeTemplates.templates;
    }

    static getTemplates2(): CostTypeTemplate[] {
        return CostTypeTemplates.templates;
    }

    static matchTemplate(costType: CostType | CostTypeDto): CostTypeTemplate {
        const dontMatch: string[] = [ "code" , "name" ,  "order", "id", "iconName", "lastModified"];
            
        for (let index = 0; index < CostTypeTemplates.templates.length; ++index) {
            const costTypeTemplate = CostTypeTemplates.templates[index];
            let match = true;
            Object.keys(costTypeTemplate).forEach(key => {
                if (! dontMatch.includes(key)) {
                    if (costType[key] != costTypeTemplate[key]) {
                        match = false;
                    }
                }
            });
            
            if (match) {
                return costTypeTemplate;
            }
        }

        return undefined;
    } 

    static getMockCostTypes(): CostType[] {
        const mock: CostType[] = [];
        let order = 1;
        CostTypeTemplates.templates.forEach(costTypeTemplate => {
            const costType = new CostType();
            CostTypeTemplates.copyTemplate(costType, costTypeTemplate);
            costType.name = costTypeTemplate.name;
            costType.code = costType.name.toIdentifier();
            costType.id = "~" + `${order}${order}${order}`; // dummy id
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
            costType.id = "~" + `${order}${order}${order}`; // dummy id
            costType.order = order++;
            mock.push(costType);
        });

        return mock;
    }

    static copyTemplate (costType: Object, costTypeTemplate: CostTypeTemplate) {
        const dontCopy: string[] = [ "code" , "name" , "id", "iconName", "lastModified"];
        Object.keys(costTypeTemplate).forEach(key => {
            const value = costTypeTemplate[key];
            let copy = true;
            if (dontCopy.includes(key))
                copy = false;
            else {
                const type = typeof value;
                if ( ! (type === "number" || type === "boolean" || type === "string"))
                    copy = false;
            }
            
            if (copy)
                costType[key] = value;
        });
    }
}