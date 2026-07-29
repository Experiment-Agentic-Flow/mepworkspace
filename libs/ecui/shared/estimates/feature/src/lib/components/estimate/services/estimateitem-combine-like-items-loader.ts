import { Estimate } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { CostItem } from '../../../data/cost-item';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { CombineLikeItemsInfo } from '@hcworkspace/ecui/ui-common';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

export class EstimateItemCombineLikeItemsLoader {
  static loadCombineLikeItemsInfo(estimate: Estimate, combineLikeItemsInfo: CombineLikeItemsInfo) {
    const prefixTemplate: string = '[2x]';
    const prefixedFieldName = EstimateItem.nameof('description');
    const likeItemCriteriaFieldInfos = [
      new FieldInfo(EstimateItem.nameof('description'), 'Description', DataType.String),
      new FieldInfo(EstimateItem.nameof('takeoffUnit'), 'Unit', DataType.String),
    ];

    const copyIfIdenticalFieldNames: string[] = [];

    const copyIfIdenticalEstimateItemFieldNames: (keyof EstimateItem)[] = [
      EstimateItem.nameof('code'),
      EstimateItem.nameof('keyQuantityType'),
      EstimateItem.nameof('partNumber'),
      EstimateItem.nameof('priceCode'),
      EstimateItem.nameof('imageName'),
      EstimateItem.nameof('formulaId'),
    ];

    const copyIfIdenticalCostItemLaborEquipmentFieldNames: (keyof CostItem)[] = [
      CostItem.nameof('code'), // crew/fleet
      CostItem.nameof('rate'),
      CostItem.nameof('rateAdjusted'),
    ];

    const copyIfIdenticalCostItemMaterialFieldNames: (keyof CostItem)[] = [
      CostItem.nameof('conversion'),
      CostItem.nameof('quantity'),
      CostItem.nameof('unit'),
      CostItem.nameof('quantityAdjusted'),
      CostItem.nameof('rate'),
      CostItem.nameof('rateAdjusted'),
    ];

    // for all cost types
    const copyIfIdenticalCostItemFieldNames: (keyof CostItem)[] = [
      CostItem.nameof('quantityAdjustment'),
      CostItem.nameof('costAdjustment'),
    ];

    copyIfIdenticalEstimateItemFieldNames.forEach((fieldName) => {
      copyIfIdenticalFieldNames.push(fieldName);
    });

    if (estimate) {
      // add all fields for all wbses
      estimate.wbsTypes.forEach((wbsType) => {
        copyIfIdenticalFieldNames.push(EstimateItem.composeWbsItemFieldName(wbsType));
      });

      const laborCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Labor);
      const equipmentCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Equipment);
      const materialCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Material);
      const subcontractorCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Subcontractor);
      let costItemFieldName;

      // add crew to the copy-same fields
      if (laborCostTypes?.length) {
        laborCostTypes.forEach((laborCostType) => {
          copyIfIdenticalCostItemLaborEquipmentFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(laborCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });

          copyIfIdenticalCostItemFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(laborCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });
        });
      }

      if (equipmentCostTypes?.length) {
        equipmentCostTypes.forEach((equipmentCostType) => {
          copyIfIdenticalCostItemLaborEquipmentFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(equipmentCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });

          copyIfIdenticalCostItemFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(equipmentCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });
        });
      }

      if (subcontractorCostTypes?.length) {
        subcontractorCostTypes.forEach((subcontractorCostType) => {
          copyIfIdenticalCostItemFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(subcontractorCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });
        });
      }

      // add material unit to the criteria fields
      if (materialCostTypes?.length) {
        materialCostTypes.forEach((materialCostType) => {
          const fieldInfo = new FieldInfo(
            EstimateItem.composeCostItemFieldName(materialCostType, CostItem.nameof('unit')),
            'unit',
            DataType.String
          );
          likeItemCriteriaFieldInfos.push(fieldInfo);

          copyIfIdenticalCostItemMaterialFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(materialCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });

          copyIfIdenticalCostItemFieldNames.forEach((fieldName) => {
            costItemFieldName = EstimateItem.composeCostItemFieldName(materialCostType, fieldName);
            copyIfIdenticalFieldNames.push(costItemFieldName);
          });
        });
      }
    }

    combineLikeItemsInfo.criteriaFieldInfos = likeItemCriteriaFieldInfos;
    combineLikeItemsInfo.copyIfIdenticalFieldNames = copyIfIdenticalFieldNames;
    combineLikeItemsInfo.prefixTemplate = prefixTemplate;
    combineLikeItemsInfo.prefixedFieldName = prefixedFieldName;
  }
}
