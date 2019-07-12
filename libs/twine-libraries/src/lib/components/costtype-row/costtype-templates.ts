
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
            id: "2",
            code: "",
            name: "Equipment",
            order: 2,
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
            id: "3",
            code: "",
            name: "Material",
            order: 3,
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
            id: "4",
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
        { 
            id: "5",
            code: "",
            name: "Other",
            order: 5,
            iconName: "",
            lastModified: undefined,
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
            displayNameGrossUnitCost: "Gross Unit Cost",
            displayNameGrossTotal: "Gross Total",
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
        //const dontMatch: string[] = [ "code" , "name" ,  "order", "id", "iconName", "lastModified"];
        //Default 5 CT rows pushed in backend side and most of the fields are created as null value. So while using above condition the CT option not gets displayed in UI.
        const doMatch: string[] = [ "order"];
            
        for (let index = 0; index < CostTypeTemplates.templates.length; ++index) {
            const costTypeTemplate = CostTypeTemplates.templates[index];
            let match = false;
            Object.keys(costTypeTemplate).forEach(key => {
                if ( doMatch.includes(key)) {
                    if (costType[key] == costTypeTemplate[key]) {
                        match = true;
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