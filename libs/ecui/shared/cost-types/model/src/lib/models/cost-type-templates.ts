import { CostCategory } from './cost-category';
import { CostType } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { AdjustmentMethod, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';

export class CostTypeTemplates {
  static templates: CostTypeDto[] = [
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
      displayNameRateTableDatabaseName: 'Rate Table Database',
      displayNameRateTableName: 'Rate Table Name',
      displayNameRateTableColumnName: 'Rate Table Column',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '', // Factor is always AdjustmentMethod.Multiply
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: 'Adjustment Method',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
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
      displayNameRateTableDatabaseName: '',
      displayNameRateTableName: '',
      displayNameRateTableColumnName: '',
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
      displayNameCostAdjustmentMethod: 'Adjustment Method',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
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
      displayNameRateTableDatabaseName: 'Rate Table Database',
      displayNameRateTableName: 'Rate Table Name',
      displayNameRateTableColumnName: 'Rate Table Column',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '', // Factor is always AdjustmentMethod.Multiply
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Cost Adjustment',
      displayNameCostAdjustmentMethod: 'Adjustment Method',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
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
      displayNameRateTableDatabaseName: '',
      displayNameRateTableName: '',
      displayNameRateTableColumnName: '',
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
      displayNameCostAdjustmentMethod: 'Adjustment Method',
      displayNameRateAdjusted: '',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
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
      displayNameRateTableDatabaseName: '',
      displayNameRateTableName: '',
      displayNameRateTableColumnName: '',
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
      displayNameCostAdjustmentMethod: 'Adjustment Method',
      displayNameRateAdjusted: '',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
    },
  ];

  static getTemplates(): CostTypeDto[] {
    return CostTypeTemplates.templates;
  }

  static getTemplates2(): CostTypeDto[] {
    return CostTypeTemplates.templates;
  }

  static matchTemplate(costType: CostType | CostTypeDto): CostTypeDto {
    for (let index = 0; index < CostTypeTemplates.templates.length; ++index) {
      const costTypeTemplate = CostTypeTemplates.templates[index];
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
    CostTypeTemplates.templates.forEach((costTypeTemplate) => {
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

  static copyTemplate(costType: Object, costTypeTemplate: CostTypeDto) {
    const dontCopy: string[] = ['name', 'order', 'id', 'lastModified'];
    Object.keys(costTypeTemplate).forEach((key) => {
      const value = costTypeTemplate[key];
      let copy = true;
      if (dontCopy.includes(key)) {
        copy = false;
      } else {
        const type = typeof value;
        if (!(type === 'number' || type === 'boolean' || type === 'string')) {
          copy = false;
        }
      }

      if (copy) {
        costType[key] = value;
      }
    });
  }
}
