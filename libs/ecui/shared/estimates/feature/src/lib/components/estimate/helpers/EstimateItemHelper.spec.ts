import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { EstimateItemHelper } from './EstimateItemHelper';

describe(EstimateItemHelper.name, () => {
    it('parseEstimateItems', () => {
        const estimate = new Estimate('1', 'test');
        const items: EstimateItem[] = [];

        // const header = new TakeoffServiceEstimateItemDto();
        // header.groupId = estimate.id;
        // header.itemId = '1';
        // header.secondaryPayload = JSON.stringify({
        //     id: header.itemId, description: 'Test', assemblyHeaderId: header.itemId
        // });
        // dtos.push(header);

        const header = new EstimateItem(estimate.id,'1');
        header.description = 'Test';
        header.assemblyHeaderId = '1';
        
        // let item = new TakeoffServiceEstimateItemDto();
        // item.groupId = estimate.id;
        // item.itemId = '2';
        // item.secondaryPayload = JSON.stringify({
        //     id: item.itemId, description: 'M1', assemblyHeaderId: header.itemId, assemblyMemberId: item.itemId, parentItemId: header.itemId
        // });
        // dtos.push(item);
        const item1 = new EstimateItem(estimate.id,'2'); 
        item1.description = 'M1';
        item1.assemblyHeaderId = header.id, 
        item1.assemblyMemberId = '2';
        item1.parentItemId = header.id;

        // item = new TakeoffServiceEstimateItemDto();
        // item.groupId = estimate.id;
        // item.itemId = '3';
        // item.secondaryPayload = JSON.stringify({
        //     id: item.itemId, description: 'M2', assemblyHeaderId: header.itemId, assemblyMemberId: item.itemId, parentItemId: header.itemId
        // });
        // dtos.push(item);

        const item2 = new EstimateItem(estimate.id,'3');
        item2. description = 'M2';
        item2.assemblyHeaderId = header.id;
        item2.assemblyMemberId = '3';
        item2.parentItemId = header.id;

        // const footer = new TakeoffServiceEstimateItemDto();
        // footer.groupId = estimate.id;
        // footer.itemId = '4';
        // footer.secondaryPayload = JSON.stringify({
        //     id: footer.itemId, description: '(End Assembly: Test)', assemblyHeaderId: header.itemId
        // });
        // dtos.push(footer);
        const footer = new EstimateItem(estimate.id,'4');
        footer.description = '(End Assembly: Test)';
        footer.assemblyHeaderId = header.id;

        const normal = new EstimateItem(estimate.id, '5');
        normal.description = 'Normal';

        EstimateItemHelper.endAssembly = EstimateItemHelper.endAssemblyConst;
        EstimateItemHelper.parseEstimateItems(estimate, [header, item1, footer], items);
        expect(items.length).toBe(2);

        items.clear();
        EstimateItemHelper.parseEstimateItems(estimate, [header, item2, normal], items);
        expect(items.length).toBe(3);
    });
});