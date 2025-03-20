import { EstimateDataSource, EstimateDataSourceParts } from './EstimateDataSource';
import { Estimate } from './Estimate'
import { CostType } from './CostType';
import { CostItem } from './CostItem';
import { EstimateItem } from './EstimateItem';
import { WbsItem } from './WbsItem';
import { RepositoryById } from "@hcworkspace/ecui/utils-common";
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('EstimateDataSource Coverage', () => {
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
    it('addEstimateItemsToEstimate', () => {
        let estimate = new Estimate(eid);
        estimate.costTypes.add(new CostType(eid, '1', 'Labor', 'Labor'));

        let estimateItem = new EstimateItem(eid, '1');
        estimateItem.costItemsByCode['Labor'] = new CostItem(eid, '1');
        // EI.recalcGrandTotalAndUnitCost has problem w/ it
        //estimateItem.costItemsByCode['Material'] = undefined;

        EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem, new EstimateItem(eid, undefined)]);
        expect(estimateItem.id).toBeDefined();

        estimateItem.costItemsByCode = undefined;
        EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem]);
    })

    it('it should connectWbsParts', () => {
        let estimate = new Estimate(eid);
        let parts = new EstimateDataSourceParts();

        const hier = WbsHierarchy.createSimpleHierarchy("1", 2);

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
    })
})