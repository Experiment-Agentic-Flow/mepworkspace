import { EstimateDataSource } from './estimate-data-source';
import { EstimateDataSourceParts } from './estimate-data-source-parts';
import { Estimate } from './estimate';
import { CostType } from './cost-type';
import { CostItem } from './cost-item';
import { CostItemBase } from './cost-item-base';
import { EstimateItem } from './estimate-item';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateDataSource', () => {
  const eid = 'eid';
  /*
    it('connectCostsDictionary', () => {
        const dict = {
            Labor: new CostItem(eid, '1'),
            Material: undefined
        };

        let estimate = new Estimate(eid);
        estimate.costTypes.add(new CostType(eid, '1', 'Labor', 'Labor'));
        estimate.costTypes.add(new CostType(eid, '2', 'Material', 'Material'));

        let estimateItem = new EstimateItem(eid, '1');
        EstimateDataSource.connectCostsDictionary(estimate, estimateItem, undefined, dict);
        expect(estimateItem.costItemsByCode).toBeDefined();

        // else path
        estimate = new Estimate(eid);
        estimate.costTypes.add(new CostType(eid, '1', 'Labor', 'Labor'));
        estimateItem.costItemsByCode = undefined;
        EstimateDataSource.connectCostsDictionary(estimate, estimateItem, undefined, dict);

        estimate = new Estimate(eid);
        estimate.costTypes.add(new CostType(eid, '1', 'Labor', 'Labor'));
        EstimateDataSource.connectCostsDictionary(estimate, undefined, undefined, dict);
    })
  */
  describe('addEstimateItemsToEstimate', () => {
    it('should connect cost items and clear costs when estimate items have costs', () => {
      let estimate = new Estimate(eid);
      let costType = new CostType(estimate, '1', 'Labor', 'Labor', CostCategory.Labor);

      estimate.costTypes.add(costType);
      let estimateItem = new EstimateItem(estimate, '1');
      let costItemBase = new CostItemBase(estimate, '1');
      costItemBase.conversion = 1;
      costItemBase.rate = 2;
      costItemBase.quantity = 3;
      costItemBase.unitCost = costItemBase.rate;
      costItemBase.costTypeId = costType.id;

      estimateItem.costs = {};
      estimateItem.costs[costType.code] = costItemBase;

      EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem, new EstimateItem(eid, undefined)]);
      expect(estimateItem.id).toBeDefined();

      let costItem = estimateItem.costItemsByCode[costType.code];

      expect(costItem.estimateItem).toBe(estimateItem);
      expect(estimateItem.costs).toBeUndefined();
      expect(costType.costItems.getById(costItem.id)).toBe(costItem);
      Object.keys(CostItem.defaultRecord()).forEach((key) => {
        if (costItemBase[key] != undefined && key !== 'id') {
          expect(costItem[key]).toBe(costItemBase[key]);
        }
      });
    });

    it('should not throw when estimate item costItemsByCode is undefined when adding items', () => {
      let estimate = new Estimate(eid);
      let costType = new CostType(estimate, '1', 'Labor', 'Labor', CostCategory.Labor);
      estimate.costTypes.add(costType);
      let estimateItem = new EstimateItem(estimate, '1');
      estimateItem.costItemsByCode = undefined;

      expect(() => EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem])).not.toThrow();
    });
  });

  describe('copyAttachCostItem', () => {
    it('should create and attach cost item with correct references when copying a cost item base', () => {
      let estimate = new Estimate(eid);
      let costType = new CostType(estimate, '1', 'Labor', 'Labor');
      costType.costCategory = CostCategory.Labor;

      estimate.costTypes.add(costType);
      let estimateItem = new EstimateItem(estimate, '1');
      let costItemBase = new CostItemBase(estimate, '1');
      costItemBase.conversion = 1;
      costItemBase.rate = 2;
      costItemBase.quantity = 3;
      costItemBase.unitCost = costItemBase.rate;
      costItemBase.costTypeId = costType.id;

      let costItem = EstimateDataSource.copyAttachCostItem(estimate, estimateItem, costItemBase, costType);

      expect(costItem.costType).toBe(costType);
      expect(costItem.estimateItem).toBe(estimateItem);
      expect(estimateItem.costItemsByCode[costType.code]).toBe(costItem);
      Object.keys(CostItem.defaultRecord()).forEach((key) => {
        if (costItemBase[key] != undefined && key !== 'id') {
          expect(costItem[key]).toBe(costItemBase[key]);
        }
      });
    });
  });

  describe('connectWbsParts', () => {
    it('should keep hierarchy offline when connecting WBS parts', () => {
      // COVERAGE_ONLY
      let estimate = new Estimate(eid);
      let parts = new EstimateDataSourceParts();

      const hier = WbsHierarchy.createSimpleHierarchy('1', 2);

      // const hier = <any>{
      //     id: '1',
      //     name: 'name1',
      //     code: 'code1',
      //     wbsTypeClient: 0,
      //     parentWbsTypeId: undefined,
      //     isOnline: false,
      //     wbsItems: new RepositoryById<WbsItem>()
      // };
      // const type1 = <any>{
      //     id: '2',
      //     name: 'name2',
      //     code: 'code2',
      //     wbsTypeClient: 1,
      //     wbsHierarchyId: hier.id,
      //     parentWbsTypeId: hier.id,
      //     isOnline: true,
      //     wbsItems: new RepositoryById<WbsItem>()
      // };
      // const type2 = <any>{
      //     id: '3',
      //     name: 'name3',
      //     code: 'code3',
      //     wbsTypeClient: 1,
      //     wbsHierarchyId: hier.id,
      //     parentWbsTypeId: hier.id,
      //     isOnline: false,
      //     wbsItems: new RepositoryById<WbsItem>()
      // };
      // hier.wbsTypes.push(type1, type2);

      hier.isOnline = false;
      parts.wbsHierarchies.push(hier);

      EstimateDataSource.connectWbsParts(estimate, parts);
      expect(hier.isOnline).toBeFalsy();

      // catch ex
      // estimate.estimateItems = undefined;
      // EstimateDataSource.buildMockEstimate(estimate);
      // parts.estimateItems = undefined;
      // EstimateDataSource.connectEstimatePartsMongo(estimate, parts);
    });
  });
});
