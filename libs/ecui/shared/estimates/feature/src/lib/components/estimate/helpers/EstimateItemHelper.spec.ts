import { Estimate } from '../../../data/estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../../data/estimate-item';
import { EstimateItemHelper } from './EstimateItemHelper';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';

describe('EstimateItemHelper', () => {
  describe('parseEstimateItems', () => {
    let estimate: Estimate;
    let header: EstimateItem;
    let member1: EstimateItem;
    let member2: EstimateItem;

    beforeEach(() => {
      EstimateItemHelper.endAssembly = EstimateItemHelper.endAssemblyConst;

      const header = { estimateId: estimate.id, id: '1'} as EstimateItemDto;
      header.description = 'Test';
      header.assemblyHeaderId = '1';

      // let item = new TakeoffServiceEstimateItemDto();
      // item.groupId = estimate.id;
      // item.itemId = '2';
      // item.secondaryPayload = JSON.stringify({
      //     id: item.itemId, description: 'M1', assemblyHeaderId: header.itemId, assemblyMemberId: item.itemId, parentItemId: header.itemId
      // });
      // dtos.push(item);
      const item1 = { estimateId: estimate.id, id: '2'} as EstimateItemDto;
      item1.description = 'M1';
      item1.assemblyHeaderId = header.id,
      item1.assemblyMemberId = '2';
      item1.parentItemId = header.id;

      member2 = new EstimateItem(estimate.id, '3');
      member2.description = 'M2';
      member2.assemblyHeaderId = header.id;
      member2.assemblyMemberId = '3';
      member2.parentItemId = header.id;
    });

      const item2 = { estimateId: estimate.id, id: '3'} as EstimateItemDto;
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
      const footer = { estimateId: estimate.id, id: '4'} as EstimateItemDto;
      footer.description = '(End Assembly: Test)';
      footer.assemblyHeaderId = header.id;

      const normal = { estimateId: estimate.id, id: '5'} as EstimateItemDto;
      normal.description = 'Normal';

      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member2, normal], items);

      expect(items.length).toBe(4);
      expect(items[0] instanceof EstimateItemParentHeader).toBeTrue();
      expect(items[0].description).toBe('Test Assembly');
      expect(items[1] instanceof EstimateItemParentFooter).toBeFalse();
      expect(items[1].description).toBe('M2');
      expect(items[2] instanceof EstimateItemParentFooter).toBeTrue();
      expect(items[2].description).toBe('(End Assembly: Test Assembly)');
      expect((items[2] as EstimateItemParentFooter).parentItemId).toBe(items[0].id);
      expect(items[3].description).toBe('Normal');
      expect(items[3] instanceof EstimateItemParentFooter).toBeFalse();
    });

    it('should link generated footer back to the assembly header via parentItemId and estimateItemParentHeader', () => {
      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1], items);

      const generatedFooter = items[items.length - 1] as EstimateItemParentFooter;
      const parsedHeader = items[0] as EstimateItemParentHeader;

      expect(generatedFooter instanceof EstimateItemParentFooter).toBeTrue();
      expect(generatedFooter.parentItemId).toBe(parsedHeader.id);
      expect(generatedFooter.estimateItemParentHeader).toBe(parsedHeader);
      expect(parsedHeader.estimateItemParentFooter).toBe(generatedFooter);
      expect(generatedFooter.assemblyHeaderId).toBe(parsedHeader.assemblyHeaderId);
      expect(generatedFooter.description).toBe(`(${EstimateItemHelper.endAssemblyConst}: ${header.description})`);
    });

    it('should use the endAssembly value in the generated footer description when endAssembly is customized', () => {
      EstimateItemHelper.endAssembly = 'Close Assembly';

      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1], items);

      const generatedFooter = items[items.length - 1];
      expect(generatedFooter instanceof EstimateItemParentFooter).toBeTrue();
      expect(generatedFooter.description).toBe('(Close Assembly: Test Assembly)');
    });

    it('should generate a footer at end of list when assembly has no following normal item or footer', () => {
      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1, member2], items);

      expect(items.length).toBe(4);
      expect(items[0] instanceof EstimateItemParentHeader).toBeTrue();
      expect(items[1].description).toBe('M1');
      expect(items[1] instanceof EstimateItemParentFooter).toBeFalse();
      expect(items[2].description).toBe('M2');
      expect(items[2] instanceof EstimateItemParentFooter).toBeFalse();
      expect(items[3] instanceof EstimateItemParentFooter).toBeTrue();
      expect(items[3].description).toBe('(End Assembly: Test Assembly)');
      expect((items[3] as EstimateItemParentFooter).parentItemId).toBe(items[0].id);
      expect((items[3] as EstimateItemParentFooter).estimateItemParentHeader).toBe(items[0] as EstimateItemParentHeader);
    });
  });
});
