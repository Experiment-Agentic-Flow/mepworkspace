import { CostType, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { AdjustmentMethod, CostTypeFlags, CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access';

export type CostTypeTemplate = CostTypeDto;

// these are templates for creating cost types with the correct initial fields
// TODO: get the correct iconName values
// TODO: revisit the names here to be sure they are what we want
// TODO: perhaps these should be store in the DB
// TODO: someday provide users a way to edit these
// TODO: localize
export class CostTypeTemplates {
  // tslint:disable: no-bitwise

  static templates: CostTypeTemplate[] = [
    {
      id: '1',
      code: '',
      name: 'Labor',
      order: 1,
      iconName: 'user',
      costCategory: CostCategory.Labor,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.HasRate,
      displayNameCode: 'Crew',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '2',
      code: '',
      name: 'Material',
      order: 2,
      iconName: 'material_cost',
      costCategory: CostCategory.Material,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.MarkupPercent,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags:
        CostTypeFlags.ConversionZeroIsOne |
        CostTypeFlags.ConversionDoNotRecalc |
        CostTypeFlags.QuantityIsNotTotalizable |
        CostTypeFlags.HasUnit,
      displayNameCode: 'Price Link',
      displayNameConversion: 'Conversion',
      displayNameConversionAdjusted: 'Conversion with Waste',
      displayNameConversionUnit: '',
      displayNameQuantity: 'Quantity',
      displayNameQuantityAdjustment: 'Waste',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Quantity with Waste',
      displayNameUnit: 'Unit',
      displayNameRate: 'Price',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '3',
      code: '',
      name: 'Equipment',
      order: 3,
      iconName: 'equipment_cost',
      costCategory: CostCategory.Equipment,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.HasRate,
      displayNameCode: 'Fleet',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '4',
      code: '',
      name: 'Subcontractor',
      order: 4,
      iconName: 'hard_hat',
      costCategory: CostCategory.Subcontractor,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.None,
      displayNameCode: '',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: '',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: '',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '5',
      code: '',
      name: 'Other',
      order: 5,
      iconName: 'other_cost',
      costCategory: CostCategory.Other,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.IsDefaultCostType,
      displayNameCode: '',
      displayNameConversion: '',
      displayNameConversionAdjusted: '',
      displayNameConversionUnit: '',
      displayNameQuantity: '',
      displayNameQuantityAdjustment: '',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: '',
      displayNameUnit: '',
      displayNameRate: '',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: '',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    }
  ];

/*
  static templates2: CostTypeTemplate[] = [
    {
      id: '',
      code: '',
      name: 'Field Labor',
      order: 1,
      iconName: 'user',
      costCategory: CostCategory.Labor,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.HasRate,
      displayNameCode: 'Crew',
      displayNameConversion: 'Productivity',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameConversionAdjusted: 'Productivity - Adjusted',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Adjusted',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '',
      code: '',
      name: 'Office Labor',
      order: 1,
      iconName: 'user',
      costCategory: CostCategory.Labor,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.HasRate,
      displayNameCode: 'Crew',
      displayNameConversion: 'Productivity',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameConversionAdjusted: 'Productivity - Adjusted',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Adjusted',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '',
      code: '',
      name: 'Material',
      order: 2,
      iconName: 'material_cost',
      costCategory: CostCategory.Material,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags:
        CostTypeFlags.ConversionZeroIsOne |
        CostTypeFlags.ConversionDoNotRecalc |
        CostTypeFlags.QuantityIsNotTotalizable |
        CostTypeFlags.HasUnit,
      displayNameCode: 'Price Link',
      displayNameConversion: 'Conversion',
      displayNameConversionUnit: '',
      displayNameConversionAdjusted: 'Conversion - Adjusted',
      displayNameQuantity: 'Quantity',
      displayNameQuantityAdjustment: 'Waste',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Quantity - Adjusted',
      displayNameUnit: 'Unit',
      displayNameRate: 'Price',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '',
      code: '',
      name: 'Temp Material',
      order: 2,
      iconName: 'material_cost',
      costCategory: CostCategory.Material,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.MarkupPercent,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags:
        CostTypeFlags.ConversionZeroIsOne |
        CostTypeFlags.ConversionDoNotRecalc |
        CostTypeFlags.QuantityIsNotTotalizable |
        CostTypeFlags.HasUnit,
      displayNameCode: 'Price Link',
      displayNameConversion: 'Conversion',
      displayNameConversionUnit: '',
      displayNameConversionAdjusted: 'Conversion - Adjusted',
      displayNameQuantity: 'Quantity',
      displayNameQuantityAdjustment: 'Waste',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Quantity - Adjusted',
      displayNameUnit: 'Unit',
      displayNameRate: 'Price',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '',
      code: '',
      name: 'Equipment',
      order: 3,
      iconName: 'equipment_cost',
      costCategory: CostCategory.Equipment,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.HasRate,
      displayNameCode: 'Fleet',
      displayNameConversion: 'Productivity',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameConversionAdjusted: 'Productivity - Adjusted',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Adjusted',
      displayNameUnit: 'Productivity Unit',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    },
    {
      id: '',
      code: '',
      name: 'Subcontractor',
      order: 4,
      iconName: 'hard_hat',
      costCategory: CostCategory.Subcontractor,
      lastModified: undefined,
      quantityAdjustmentMethod: AdjustmentMethod.Multiply,
      costAdjustmentMethod: AdjustmentMethod.Multiply,
      conversionFlags: CostTypeFlags.None,
      displayNameCode: '',
      displayNameConversion: 'Productivity',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameConversionAdjusted: 'Productivity - Adjusted',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Adjusted',
      displayNameUnit: 'Productivity Unit',
      displayNameRate: '',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: '',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total'
    }
  ];
*/

  static getTemplates(): CostTypeTemplate[] {
    return CostTypeTemplates.templates;
  }

  static getTemplates2(): CostTypeTemplate[] {
    return CostTypeTemplates.templates;
  }

  static matchTemplate(costType: CostType | CostTypeDto): CostTypeTemplate {
    //const dontMatch: string[] = ["code", "name", "order", "id", "iconName", "lastModified", /* for now: */ "conversionFlags" ];

    for (let index = 0; index < CostTypeTemplates.templates.length; ++index) {
      const costTypeTemplate = CostTypeTemplates.templates[index];
      /*
      let match = true;
      Object.keys(costTypeTemplate).forEach(key => {
        if (!dontMatch.includes(key)) {
          // treat undefined and "" as being the same
          let value1 = costType[key] || "";
          let value2 = costTypeTemplate[key] || "";

          if (value1 != value2) {
            match = false;
          }
        }
      });
      */
      const match = costTypeTemplate.iconName === costType.iconName;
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
      costType.id = '' + order;
      costType.order = order++;
      mock.push(costType);
    });

    return mock;
  }

  //Not used anywhere so commented it
  // static getMockCostTypes2(): CostType[] {
  //   const mock: CostType[] = [];
  //   let order = 1;
  //   CostTypeTemplates.templates2.forEach(costTypeTemplate => {
  //     const costType = new CostType();
  //     CostTypeTemplates.copyTemplate(costType, costTypeTemplate);
  //     costType.name = costTypeTemplate.name;
  //     costType.code = costType.name.toIdentifier();
  //     costType.id = "" + order;
  //     costType.order = order++;
  //     mock.push(costType);
  //   });

  //   return mock;
  // }

  static copyTemplate(costType: Object, costTypeTemplate: CostTypeTemplate) {
    const dontCopy: string[] = ['code', 'name', 'order', 'id', 'lastModified'];
    Object.keys(costTypeTemplate).forEach(key => {
      const value = costTypeTemplate[key];
      let copy = true;
      if (dontCopy.includes(key)) copy = false;
      else {
        const type = typeof value;
        if (!(type === 'number' || type === 'boolean' || type === 'string')) copy = false;
      }

      if (copy) costType[key] = value;
    });
  }
}
