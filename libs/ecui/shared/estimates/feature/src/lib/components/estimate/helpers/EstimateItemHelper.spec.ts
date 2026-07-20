import { Estimate } from '../../../data/estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../../data/estimate-item';
import { EstimateItemHelper } from './EstimateItemHelper';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';

describe('EstimateItemHelper', () => {
  describe('parseEstimateItems', () => {
    let estimate: Estimate;
    let header: EstimateItemDto;
    let member1: EstimateItemDto;
    let member2: EstimateItemDto;

    beforeEach(() => {
      EstimateItemHelper.endAssembly = EstimateItemHelper.endAssemblyConst;

      estimate = new Estimate('1', 'test');

      header = { estimateId: estimate.id, id: '1' } as EstimateItemDto;
      header.description = 'Test Assembly';
      header.assemblyHeaderId = '1';

      member1 = { estimateId: estimate.id, id: '2' } as EstimateItemDto;
      member1.description = 'M1';
      member1.assemblyHeaderId = header.id;
      member1.assemblyMemberId = '2';
      member1.parentItemId = header.id;

      member2 = { estimateId: estimate.id, id: '3' } as EstimateItemDto;
      member2.description = 'M2';
      member2.assemblyHeaderId = header.id;
      member2.assemblyMemberId = '3';
      member2.parentItemId = header.id;
    });

    it('should skip existing assembly footer items and generate a new footer when parsing an assembly with an explicit footer dto', () => {
      const existingFooter = { estimateId: estimate.id, id: '4' } as EstimateItemDto;
      existingFooter.description = '(End Assembly: Test Assembly)';
      existingFooter.assemblyHeaderId = header.id;

      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1, existingFooter], items);

      expect(items.length).toBe(3);
      expect(items[0] instanceof EstimateItemParentHeader).toBe(true);
      expect(items[0].description).toBe('Test Assembly');
      expect(items[1] instanceof EstimateItemParentFooter).toBe(false);
      expect(items[1].description).toBe('M1');
      expect(items[2] instanceof EstimateItemParentFooter).toBe(true);
      expect(items[2].description).toBe('(End Assembly: Test Assembly)');
      expect((items[2] as EstimateItemParentFooter).parentItemId).toBe(items[0].id);
    });

    it('should generate an assembly footer before a normal item when parsing a mixed sequence', () => {
      const normal = { estimateId: estimate.id, id: '5' } as EstimateItemDto;
      normal.description = 'Normal';

      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member2, normal], items);

      expect(items.length).toBe(4);
      expect(items[0] instanceof EstimateItemParentHeader).toBe(true);
      expect(items[0].description).toBe('Test Assembly');
      expect(items[1] instanceof EstimateItemParentFooter).toBe(false);
      expect(items[1].description).toBe('M2');
      expect(items[2] instanceof EstimateItemParentFooter).toBe(true);
      expect(items[2].description).toBe('(End Assembly: Test Assembly)');
      expect((items[2] as EstimateItemParentFooter).parentItemId).toBe(items[0].id);
      expect(items[3].description).toBe('Normal');
      expect(items[3] instanceof EstimateItemParentFooter).toBe(false);
    });

    it('should link generated footer back to the assembly header via parentItemId and estimateItemParentHeader', () => {
      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1], items);

      const generatedFooter = items[items.length - 1] as EstimateItemParentFooter;
      const parsedHeader = items[0] as EstimateItemParentHeader;

      expect(generatedFooter instanceof EstimateItemParentFooter).toBe(true);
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
      expect(generatedFooter instanceof EstimateItemParentFooter).toBe(true);
      expect(generatedFooter.description).toBe('(Close Assembly: Test Assembly)');
    });

    it('should generate a footer at end of list when assembly has no following normal item or footer', () => {
      const items: EstimateItem[] = [];
      EstimateItemHelper.parseEstimateItems(estimate, [header, member1, member2], items);

      expect(items.length).toBe(4);
      expect(items[0] instanceof EstimateItemParentHeader).toBe(true);
      expect(items[1].description).toBe('M1');
      expect(items[1] instanceof EstimateItemParentFooter).toBe(false);
      expect(items[2].description).toBe('M2');
      expect(items[2] instanceof EstimateItemParentFooter).toBe(false);
      expect(items[3] instanceof EstimateItemParentFooter).toBe(true);
      expect(items[3].description).toBe('(End Assembly: Test Assembly)');
      expect((items[3] as EstimateItemParentFooter).parentItemId).toBe(items[0].id);
      expect((items[3] as EstimateItemParentFooter).estimateItemParentHeader).toBe(
        items[0] as EstimateItemParentHeader
      );
    });
  });
});
