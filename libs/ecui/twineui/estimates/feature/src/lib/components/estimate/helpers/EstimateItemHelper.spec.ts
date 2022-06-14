import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from '@hcworkspace/ecui/estimates/data-access';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { EstimateItemHelper } from './EstimateItemHelper';

describe(EstimateItemHelper.name, () => {
    it('parseEstimateItems', () => {
        const estimate = new Estimate('1', 'test');
        const items: EstimateItem[] = [];
         // const dtos: TakeoffServiceEstimateItemDto[] = [];
         const dtos: EstimateItem[] = [];

        // const header = new TakeoffServiceEstimateItemDto();
        // header.groupId = estimate.id;
        // header.itemId = '1';
        // header.secondaryPayload = JSON.stringify({
        //     id: header.itemId, description: 'Test', assemblyHeaderId: header.itemId
        // });
        // dtos.push(header);

        const header = new EstimateItem(estimate.id,'1');
        header.description =  'Test';
        header.assemblyHeaderId = '1';   
        dtos.push(header);

        // let item = new TakeoffServiceEstimateItemDto();
        // item.groupId = estimate.id;
        // item.itemId = '2';
        // item.secondaryPayload = JSON.stringify({
        //     id: item.itemId, description: 'M1', assemblyHeaderId: header.itemId, assemblyMemberId: item.itemId, parentItemId: header.itemId
        // });
        // dtos.push(item);
        let item = new EstimateItem(estimate.id,'2'); 
        item.description = 'M1';
        item.assemblyHeaderId=  header.id, 
        item.assemblyMemberId='2';
        item.parentItemId=header.id;        
        dtos.push(item);

        // item = new TakeoffServiceEstimateItemDto();
        // item.groupId = estimate.id;
        // item.itemId = '3';
        // item.secondaryPayload = JSON.stringify({
        //     id: item.itemId, description: 'M2', assemblyHeaderId: header.itemId, assemblyMemberId: item.itemId, parentItemId: header.itemId
        // });
        // dtos.push(item);

        item = new EstimateItem(estimate.id,'3');
         item. description= 'M2';
         item.assemblyHeaderId=header.id;
         item.assemblyMemberId= '3';
         item.parentItemId=  header.id;
         dtos.push(item);

        // const footer = new TakeoffServiceEstimateItemDto();
        // footer.groupId = estimate.id;
        // footer.itemId = '4';
        // footer.secondaryPayload = JSON.stringify({
        //     id: footer.itemId, description: '(End Assembly: Test)', assemblyHeaderId: header.itemId
        // });
        // dtos.push(footer);
        const footer = new EstimateItem(estimate.id,'43');
        footer.description='(End Assembly: Test)';
        footer.assemblyHeaderId= header.id;
        dtos.push(footer);

        
        EstimateItemHelper.endAssembly = EstimateItemHelper.endAssemblyConst;
        expect(EstimateItemHelper.parseEstimateItems(estimate, dtos, items)).toBe(0);
        expect(items.length).toBe(dtos.length);
    });
});