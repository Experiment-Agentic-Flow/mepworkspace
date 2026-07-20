import { CostType } from '../../../data/cost-type';
import { Estimate } from '../../../data/estimate';
import { EstimateItemCombineLikeItemsLoader } from './estimateitem-combine-like-items-loader';
import { CombineLikeItemsInfo } from '@hcworkspace/ecui/ui-common';
import { EstimateItem } from '../../../data/estimate-item';
import { WbsHierarchy, WbsType } from '../../../data/wbs-hierarchy-type-item';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateItemCombineLikeItemsLoader', () => {
  describe('loadCombineLikeItemsInfo', () => {
    it('should populate criteriaFieldInfos copyIfIdenticalFieldNames prefixedFieldName and prefixTemplate when estimate has material labor and equipment cost types with one wbs type', () => {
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

      // criteriaFieldInfos: description, takeoffUnit, Material.unit
      expect(combineLikeItemsInfo.criteriaFieldInfos.length).toBe(3);

      const descriptionField = combineLikeItemsInfo.criteriaFieldInfos.find(
        (fi) => fi.fieldName === EstimateItem.nameof('description')
      );
      expect(descriptionField).toBeTruthy();
      expect(descriptionField!.fieldDisplayName).toBe('Description');

      const takeoffUnitField = combineLikeItemsInfo.criteriaFieldInfos.find(
        (fi) => fi.fieldName === EstimateItem.nameof('takeoffUnit')
      );
      expect(takeoffUnitField).toBeTruthy();
      expect(takeoffUnitField!.fieldDisplayName).toBe('Unit');

      const materialUnitField = combineLikeItemsInfo.criteriaFieldInfos.find(
        (fi) => fi.fieldName === EstimateItem.nameof('costItemsByCode') + '.Material.unit'
      );
      expect(materialUnitField).toBeTruthy();
      expect(materialUnitField!.fieldDisplayName).toBe('unit');

      // copyIfIdenticalFieldNames: 6 base + 1 wbs + 5 labor + 5 equipment + 8 material = 25
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames.length).toBe(25);

      // wbs type field
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('wbsItemsByCode') + '.UniFormat#1'
      );

      // base estimate item fields
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('code'));
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('keyQuantityType'));
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('partNumber'));
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('priceCode'));
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('imageName'));
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(EstimateItem.nameof('formulaId'));

      // labor cost type fields
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Labor.code'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Labor.rate'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Labor.rateAdjusted'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Labor.quantityAdjustment'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Labor.costAdjustment'
      );

      // equipment cost type fields
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Equipment.code'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Equipment.rate'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Equipment.rateAdjusted'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Equipment.quantityAdjustment'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Equipment.costAdjustment'
      );

      // material cost type fields
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.rate'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.rateAdjusted'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.quantity'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.quantityAdjusted'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.conversion'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.unit'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.quantityAdjustment'
      );
      expect(combineLikeItemsInfo.copyIfIdenticalFieldNames).toContain(
        EstimateItem.nameof('costItemsByCode') + '.Material.costAdjustment'
      );

      expect(combineLikeItemsInfo.prefixedFieldName).toBe(EstimateItem.nameof('description'));
      expect(combineLikeItemsInfo.prefixTemplate).toBe('[2x]');
    });
  });
});
