import { CostType } from '../../../data/cost-type';
import { Estimate } from '../../../data/estimate';
import { EstimateItemCombineLikeItemsLoader } from './estimateitem-combine-like-items-loader';
import { CombineLikeItemsInfo } from '@hcworkspace/ecui/ui-common';
import { EstimateItem } from '../../../data/estimate-item';
import { WbsHierarchy, WbsType } from '../../../data/wbs-hierarchy-type-item';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateItemCombineLikeItemsLoader', () => {
  describe('loadCombineLikeItemsInfo', () => {
    it('should return results when loading combine like items info', () => {
      const estimate = new Estimate('1', 'test est');
      const costTypeMaterial = new CostType(estimate, 'mat', 'Material', 'Material');
      const costTypeLabor = new CostType(estimate, 'lab', 'Labor', 'Labor');
      const costTypeEquipment = new CostType(estimate, 'eq', 'Equipment', 'Equipment');
      const combineLikeItemsInfo = new CombineLikeItemsInfo();
      const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      wbsType.wbsHierarchy = wbsHierarchy;
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsType);

      costTypeMaterial.costCategory = CostCategory.Material;
      estimate.costTypes.add(costTypeMaterial);

      costTypeLabor.costCategory = CostCategory.Labor;
      estimate.costTypes.add(costTypeLabor);

      costTypeEquipment.costCategory = CostCategory.Equipment;
      estimate.costTypes.add(costTypeEquipment);

      EstimateItemCombineLikeItemsLoader.loadCombineLikeItemsInfo(estimate, combineLikeItemsInfo);

      expect(combineLikeItemsInfo.criteriaFieldInfos.find((fi) => fi.fieldName === EstimateItem.nameof('description'))).toBeTruthy();
      expect(combineLikeItemsInfo.criteriaFieldInfos.find((fi) => fi.fieldName === EstimateItem.nameof('takeoffUnit'))).toBeTruthy();
      expect(combineLikeItemsInfo.criteriaFieldInfos.find((fi) => fi.fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.unit')).toBeTruthy();

      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('wbsItemsByCode') + '.UniFormat#1')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Labor.code')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Labor.rate')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Labor.rateAdjusted')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Equipment.code')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Equipment.rate')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Equipment.rateAdjusted')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.rate')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.rateAdjusted')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.quantity')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.quantityAdjusted')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.conversion')).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('code'))).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('keyQuantityType'))).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('partNumber'))).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('priceCode'))).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('imageName'))).toBeTruthy();
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.find((fieldName) => fieldName === EstimateItem.nameof('formulaId'))).toBeTruthy();

      expect(combineLikeItemsInfo.prefixedFieldName).toBe(EstimateItem.nameof('description'));
      expect(combineLikeItemsInfo.prefixTemplate).toBe('[2x]');
    });
  });
});
