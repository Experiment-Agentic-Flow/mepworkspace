import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { CostItem } from '../../../data/CostItem';
import { DataType, FieldInfo} from '@hcworkspace/ecui/utils-common-model';
import { CombineLikeItemsInfo } from '@hcworkspace/ecui/ui-common';
import { CostCategory,  } from "@hcworkspace/ecui/shared/cost-library/data-access";

export class EstimateItemCombineLikeItems {
  static loadCombineLikeItemsInfo(estimate: Estimate, combineLikeItemsInfo: CombineLikeItemsInfo) {
    const prefixTemplate: string = "[2x]";
    const prefixedFieldName = EstimateItem.nameof("description");
    const likeItemCriteriaFieldInfos = [
      new FieldInfo(EstimateItem.nameof("description"), "Description", DataType.String),
      new FieldInfo(EstimateItem.nameof("takeoffUnit"), "Unit", DataType.String),
    ];

    const copyIfIdenticalFieldNames: string[] = [
      EstimateItem.nameof("code"),
      EstimateItem.nameof("keyQuantityType"),
      EstimateItem.nameof("partNumber"),
      EstimateItem.nameof("priceCode"),
      EstimateItem.nameof("imageName"),
      EstimateItem.nameof("formulaId"),
    ];

    if (estimate) {
      // add all fields for all wbses
      estimate.wbsTypes.forEach((wbsType) => {
        copyIfIdenticalFieldNames.push(EstimateItem.composeWbsItemFieldName(wbsType));
      });

      const laborCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Labor);
      const equipmentCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Equipment);
      const materialCostTypes = estimate.costTypes.filter((ct) => ct.costCategory === CostCategory.Material);

      // add crew to the copy-same fields
      if (laborCostTypes?.length) {
        laborCostTypes.forEach((laborCostType) => {
          const fieldName = EstimateItem.composeCostItemFieldName(laborCostType, CostItem.nameof("code")); // crew
          copyIfIdenticalFieldNames.push(fieldName);
        });
      }

      // add fleet to the copy-same fields
      if (equipmentCostTypes?.length) {
        equipmentCostTypes.forEach((equipmentCostType) => {
          const fieldName = EstimateItem.composeCostItemFieldName(equipmentCostType, CostItem.nameof("code")); // fleet
          copyIfIdenticalFieldNames.push(fieldName);
        });
      }

      // add material unit to the criteria fields
      if (materialCostTypes?.length) {
        materialCostTypes.forEach((materialCostType) => {
          const fieldInfo = new FieldInfo(EstimateItem.composeCostItemFieldName(materialCostType, CostItem.nameof("unit")), "unit", DataType.String);
          likeItemCriteriaFieldInfos.push(fieldInfo);
        });
      }
    }

    //this.viewState.combineLikeItemsInfo = new CombineLikeItemsInfo(this.combineLikeItemIsEnabled, combineLikeItemFieldInfos, copyIfIdenticalFieldNames, combinedTotalPrefixTemplate, EstimateItem.nameof("description"));
    combineLikeItemsInfo.criteriaFieldInfos = likeItemCriteriaFieldInfos;
    combineLikeItemsInfo.copyIfIdenticalFieldNames = copyIfIdenticalFieldNames;
    combineLikeItemsInfo.prefixTemplate = prefixTemplate;
    combineLikeItemsInfo.prefixedFieldName = prefixedFieldName;
  }
}