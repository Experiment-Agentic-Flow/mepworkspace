import { Item } from './item';
import { ItemDto } from '../dto/costlibraries/item';
import { CostDto } from '../dto/costlibraries/cost';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostCenter as CostCenterVM } from './costcenter';
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';

describe('Item', () => {
  describe('fromDto', () => {
    it('should map dto fields and costs', () => {
      const costType = { id: 'ct-1', code: 'LAB' } as unknown as CostTypeVM;
      const costCenter = { id: 'cc-1' } as unknown as CostCenterVM;
      const systemCostTypes = [costType];
      const costCenters = [costCenter];

      const costDto = new CostDto();
      costDto.costTypeId = 'ct-1';
      costDto.costCenterId = 'cc-1';
      costDto.unitCost = 10;

      const dto = new ItemDto();
      dto.id = 'item-1';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM';
      dto.description = 'Test item';
      dto.costs = { LAB: costDto };

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      expect(item.id).toBe('item-1');
      expect(item.libraryId).toBe('lib-1');
      expect(item.code).toBe('ITEM');
      expect(item.costItemsByCode['LAB'].costType?.id).toBe('ct-1');
      expect(item.costItemsByCode['LAB'].costCenter?.id).toBe('cc-1');
    });
  });

  describe('assignWbsItemByWbsTypeCode', () => {
    it('should assign and clear wbs items', () => {
      const item = new Item();
      item.wbsItemsByCode = {};
      const wbs = { id: 'w1' } as unknown as WbsItem;

      item.assignWbsItemByWbsTypeCode('TYPE', wbs);
      expect(item.getWbsItemByWbsTypeCode('TYPE')).toBe(wbs);
      expect(item.hasWbsItemByWbsTypeCode('TYPE')).toBe(true);

      item.assignWbsItemByWbsTypeCode('TYPE', undefined as unknown as WbsItem);
      expect(item.getWbsItemByWbsTypeCode('TYPE')).toBeUndefined();
      expect(item.hasWbsItemByWbsTypeCode('TYPE')).toBe(false);
    });
  });
});
